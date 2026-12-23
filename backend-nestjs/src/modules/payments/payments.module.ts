import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { NotificationType, PaymentGateway, PaymentStatus, SubscriptionStatus } from '@prisma/client';
import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { randomUUID } from 'crypto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { PermissionName } from '../../common/enums/permission.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { PrismaService } from '../../database/prisma/prisma.service';

export class CheckoutDto {
  @ApiProperty() @IsUUID() planId!: string;
  @ApiProperty({ enum: PaymentGateway }) @IsEnum(PaymentGateway) gateway!: PaymentGateway;
  @ApiPropertyOptional() @IsOptional() @IsString() couponCode?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() gatewayTxnId?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() simulateSuccess?: boolean;
}

export class ValidateCouponDto {
  @ApiProperty() @IsString() code!: string;
  @ApiProperty() @IsNumber() @Min(0) amountBdt!: number;
}

export class VerifyPaymentDto {
  @ApiProperty({ enum: PaymentStatus }) @IsEnum(PaymentStatus) status!: PaymentStatus;
}

export class CreateCouponDto {
  @ApiProperty() @IsString() code!: string;
  @ApiProperty() @IsNumber() @Min(1) discountPercent!: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() maxDiscountBdt?: number;
}

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  listPlans() {
    return this.prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: { orderIndex: 'asc' },
    });
  }

  async validateCoupon(code: string, amountBdt: number) {
    const coupon = await this.prisma.coupon.findUnique({ where: { code: code.trim().toUpperCase() } });
    if (!coupon || !coupon.isActive) throw new NotFoundException('Invalid or expired coupon code');
    if (coupon.validUntil && coupon.validUntil < new Date()) {
      throw new BadRequestException('Coupon has expired');
    }
    let discount = (amountBdt * coupon.discountPercent) / 100;
    if (coupon.maxDiscountBdt) discount = Math.min(discount, coupon.maxDiscountBdt);
    return {
      code: coupon.code,
      discountPercent: coupon.discountPercent,
      discountBdt: Number(discount.toFixed(2)),
      netAmountBdt: Math.max(0, Number((amountBdt - discount).toFixed(2))),
    };
  }

  async checkout(userId: string, dto: CheckoutDto) {
    const plan = await this.prisma.subscriptionPlan.findUnique({ where: { id: dto.planId } });
    if (!plan) throw new NotFoundException('Subscription plan not found');

    let discountBdt = 0;
    let couponId: string | null = null;
    if (dto.couponCode) {
      const coupon = await this.prisma.coupon.findUnique({ where: { code: dto.couponCode.trim().toUpperCase() } });
      if (coupon && coupon.isActive) {
        couponId = coupon.id;
        discountBdt = (plan.priceBdt * coupon.discountPercent) / 100;
        if (coupon.maxDiscountBdt) discountBdt = Math.min(discountBdt, coupon.maxDiscountBdt);
      }
    }

    const netAmountBdt = Math.max(0, Number((plan.priceBdt - discountBdt).toFixed(2)));
    const isPaid = dto.simulateSuccess === true || netAmountBdt === 0;
    const invoiceNumber = `INV-LMQ-${new Date().getFullYear()}-${randomUUID().slice(0, 6).toUpperCase()}`;

    return this.prisma.runInTransaction(async (tx) => {
      const startsAt = new Date();
      const expiresAt = new Date(startsAt.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);
      const sub = await tx.userSubscription.create({
        data: {
          userId,
          planId: plan.id,
          status: isPaid ? SubscriptionStatus.ACTIVE : SubscriptionStatus.PENDING,
          startsAt,
          expiresAt,
        },
      });

      const txn = await tx.paymentTransaction.create({
        data: {
          invoiceNumber,
          userId,
          planId: plan.id,
          couponId,
          subscriptionId: sub.id,
          gateway: dto.gateway,
          amountBdt: plan.priceBdt,
          discountBdt: Number(discountBdt.toFixed(2)),
          netAmountBdt,
          status: isPaid ? PaymentStatus.PAID : PaymentStatus.PENDING,
          gatewayTxnId: dto.gatewayTxnId ?? (isPaid ? `${dto.gateway}-${randomUUID().slice(0, 8).toUpperCase()}` : null),
          paidAt: isPaid ? new Date() : null,
        },
        include: { plan: true, subscription: true },
      });

      if (couponId && isPaid) {
        await tx.coupon.update({ where: { id: couponId }, data: { usedCount: { increment: 1 } } });
      }

      if (isPaid) {
        await tx.notification.create({
          data: {
            userId,
            title: `${plan.nameEn} Activated`,
            message: `Payment ${invoiceNumber} (৳${netAmountBdt}) confirmed via ${dto.gateway}.`,
            type: NotificationType.SUBSCRIPTION,
          },
        });
      }

      return txn;
    });
  }

  mySubscriptions(userId: string) {
    return this.prisma.userSubscription.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { plan: true },
    });
  }

  myTransactions(userId: string) {
    return this.prisma.paymentTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { plan: { select: { nameEn: true, nameBn: true, code: true } } },
    });
  }

  allTransactions() {
    return this.prisma.paymentTransaction.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, studentCode: true } },
        plan: { select: { nameEn: true, code: true } },
      },
    });
  }

  async verifyPayment(id: string, status: PaymentStatus, verifierId: string) {
    return this.prisma.runInTransaction(async (tx) => {
      const txn = await tx.paymentTransaction.update({
        where: { id },
        data: {
          status,
          verifiedById: verifierId,
          verifiedAt: new Date(),
          ...(status === PaymentStatus.PAID ? { paidAt: new Date() } : {}),
        },
      });
      if (txn.subscriptionId) {
        await tx.userSubscription.update({
          where: { id: txn.subscriptionId },
          data: { status: status === PaymentStatus.PAID ? SubscriptionStatus.ACTIVE : SubscriptionStatus.CANCELLED },
        });
      }
      return txn;
    });
  }

  listCoupons() {
    return this.prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  }

  createCoupon(dto: CreateCouponDto) {
    return this.prisma.coupon.create({
      data: {
        code: dto.code.trim().toUpperCase(),
        discountPercent: dto.discountPercent,
        maxDiscountBdt: dto.maxDiscountBdt,
      },
    });
  }
}

@ApiTags('Payments & Subscriptions')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly service: PaymentsService) {}

  @Public()
  @Get('plans')
  @ResponseMessage('Subscription plans retrieved')
  plans() {
    return this.service.listPlans();
  }

  @ApiBearerAuth('JWT-auth')
  @Post('validate-coupon')
  @ResponseMessage('Coupon validated')
  validateCoupon(@Body() dto: ValidateCouponDto) {
    return this.service.validateCoupon(dto.code, dto.amountBdt);
  }

  @ApiBearerAuth('JWT-auth')
  @Post('checkout')
  @ResponseMessage('Checkout processed')
  checkout(@CurrentUser() user: AuthenticatedUser, @Body() dto: CheckoutDto) {
    return this.service.checkout(user.id, dto);
  }

  @ApiBearerAuth('JWT-auth')
  @Get('my/subscriptions')
  @ResponseMessage('Subscriptions retrieved')
  mySubs(@CurrentUser() user: AuthenticatedUser) {
    return this.service.mySubscriptions(user.id);
  }

  @ApiBearerAuth('JWT-auth')
  @Get('my/transactions')
  @ResponseMessage('Transactions retrieved')
  myTxns(@CurrentUser() user: AuthenticatedUser) {
    return this.service.myTransactions(user.id);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.PAYMENTS_MANAGE)
  @Get('transactions')
  @ResponseMessage('All payment transactions retrieved')
  allTxns() {
    return this.service.allTransactions();
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.PAYMENTS_MANAGE)
  @Patch('transactions/:id/verify')
  @ResponseMessage('Payment verification updated')
  verify(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: VerifyPaymentDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.service.verifyPayment(id, dto.status, user.id);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.PAYMENTS_MANAGE)
  @Get('coupons')
  @ResponseMessage('Coupons retrieved')
  listCoupons() {
    return this.service.listCoupons();
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.PAYMENTS_MANAGE)
  @Post('coupons')
  @ResponseMessage('Coupon created')
  createCoupon(@Body() dto: CreateCouponDto) {
    return this.service.createCoupon(dto);
  }
}

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}

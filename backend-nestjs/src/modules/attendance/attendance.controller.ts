import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AttendanceStatus } from '@prisma/client';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { PermissionName } from '../../common/enums/permission.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { AttendanceService } from './attendance.service';
import { VerifyAttendanceDto } from './dto/attendance.dto';

@ApiTags('Attendance')
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly service: AttendanceService) {}

  @ApiBearerAuth('JWT-auth')
  @Get('me')
  @ResponseMessage('Attendance dashboard retrieved')
  myAttendance(@CurrentUser() user: AuthenticatedUser) {
    return this.service.getMyAttendance(user.id);
  }

  @Public()
  @Get('verify/:code')
  @ResponseMessage('Attendance card verified')
  verifyCard(@Param('code') code: string) {
    return this.service.verifyByCode(code);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.ATTENDANCE_MANAGE)
  @Get()
  @ResponseMessage('All attendance records retrieved')
  listAll(
    @Query('examId') examId?: string,
    @Query('status') status?: AttendanceStatus,
    @Query('search') search?: string,
  ) {
    return this.service.listAll({ examId, status, search });
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.ATTENDANCE_MANAGE)
  @Patch(':id/verify')
  @ResponseMessage('Attendance record updated')
  verifyRecord(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: VerifyAttendanceDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.service.verifyRecord(id, dto, user.id);
  }
}

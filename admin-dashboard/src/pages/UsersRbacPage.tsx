import { useEffect, useState } from 'react';
import { ShieldCheck, Users } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

interface UserRow {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  roles: string[];
  createdAt: string;
}

interface RoleRow {
  id: string;
  name: string;
  description?: string;
  isSystem: boolean;
  permissions: { id: string; name: string; resource: string; action: string }[];
}

interface PermissionRow {
  id: string;
  name: string;
  resource: string;
  action: string;
}

export function UsersRbacPage() {
  const [tab, setTab] = useState<'users' | 'roles'>('users');
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [permissions, setPermissions] = useState<PermissionRow[]>([]);
  const [editingUser, setEditingUser] = useState<UserRow | null>(null);
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [editingRole, setEditingRole] = useState<RoleRow | null>(null);
  const [selectedPermIds, setSelectedPermIds] = useState<string[]>([]);
  const [notice, setNotice] = useState('');

  const load = () => {
    apiRequest<UserRow[]>('/users?limit=50').then((r) => setUsers(r.data)).catch(() => {});
    apiRequest<RoleRow[]>('/roles?limit=50').then((r) => setRoles(r.data)).catch(() => {});
    apiRequest<PermissionRow[]>('/permissions?limit=100').then((r) => setPermissions(r.data)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const toggleUserActive = async (u: UserRow) => {
    await apiRequest(`/users/${u.id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive: !u.isActive }) });
    setNotice(`Updated status for ${u.email}`);
    load();
  };

  const openRoleAssign = (u: UserRow) => {
    setEditingUser(u);
    const ids = roles.filter((r) => u.roles.includes(r.name)).map((r) => r.id);
    setSelectedRoleIds(ids);
  };

  const saveUserRoles = async () => {
    if (!editingUser) return;
    await apiRequest(`/users/${editingUser.id}/roles`, {
      method: 'PUT',
      body: JSON.stringify({ roleIds: selectedRoleIds }),
    });
    setEditingUser(null);
    setNotice('✅ User roles updated.');
    load();
  };

  const openPermEditor = (r: RoleRow) => {
    setEditingRole(r);
    setSelectedPermIds((r.permissions ?? []).map((p) => p.id));
  };

  const saveRolePerms = async () => {
    if (!editingRole) return;
    await apiRequest(`/roles/${editingRole.id}/permissions`, {
      method: 'PUT',
      body: JSON.stringify({ permissionIds: selectedPermIds }),
    });
    setEditingRole(null);
    setNotice('✅ Role permissions matrix saved.');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Users & RBAC Management</h1>
        <p className="text-sm text-slate-500">Manage platform accounts, role assignments & granular permission matrices.</p>
      </div>

      {notice && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-300">
          {notice}
        </div>
      )}

      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
        <button onClick={() => setTab('users')} className={`flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-semibold ${tab === 'users' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-500'}`}>
          <Users className="h-4 w-4" /> Users ({users.length})
        </button>
        <button onClick={() => setTab('roles')} className={`flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-semibold ${tab === 'roles' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-500'}`}>
          <ShieldCheck className="h-4 w-4" /> RBAC Roles & Permissions ({roles.length})
        </button>
      </div>

      {tab === 'users' ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Roles</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900 dark:text-white">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {u.roles.map((r) => <Badge key={r} tone={r === 'SUPER_ADMIN' ? 'purple' : r === 'STUDENT' ? 'teal' : 'blue'}>{r}</Badge>)}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone={u.isActive ? 'emerald' : 'rose'}>{u.isActive ? 'Active' : 'Suspended'}</Badge>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openRoleAssign(u)} className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
                        Manage Roles
                      </button>
                      <button onClick={() => toggleUserActive(u)} className={`rounded-lg px-3 py-1 text-xs font-semibold ${u.isActive ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
                        {u.isActive ? 'Suspend' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {roles.map((role) => (
            <div key={role.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{role.name}</h3>
                    {role.isSystem && <Badge tone="purple">SYSTEM</Badge>}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{role.description}</p>
                </div>
                <button onClick={() => openPermEditor(role)} className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-teal-600">
                  Edit Matrix
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {(role.permissions ?? []).slice(0, 8).map((p) => (
                  <Badge key={p.id} tone="slate">{p.name}</Badge>
                ))}
                {(role.permissions ?? []).length > 8 && (
                  <Badge tone="teal">+{(role.permissions ?? []).length - 8} more</Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!editingUser} onClose={() => setEditingUser(null)} title={`Assign Roles: ${editingUser?.name ?? ''}`}>
        <div className="space-y-3">
          {roles.map((r) => (
            <label key={r.id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
              <input
                type="checkbox"
                checked={selectedRoleIds.includes(r.id)}
                onChange={(e) =>
                  setSelectedRoleIds((prev) =>
                    e.target.checked ? [...prev, r.id] : prev.filter((id) => id !== r.id),
                  )
                }
              />
              <div>
                <p className="text-sm font-bold">{r.name}</p>
                <p className="text-xs text-slate-500">{r.description}</p>
              </div>
            </label>
          ))}
          <button onClick={saveUserRoles} className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-bold text-white">Save Roles</button>
        </div>
      </Modal>

      <Modal open={!!editingRole} onClose={() => setEditingRole(null)} title={`Permission Matrix: ${editingRole?.name ?? ''}`} maxWidth="max-w-3xl">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {permissions.map((p) => (
            <label key={p.id} className="flex items-center gap-2 rounded-xl border border-slate-200 p-2.5 text-xs dark:border-slate-700">
              <input
                type="checkbox"
                checked={selectedPermIds.includes(p.id)}
                onChange={(e) =>
                  setSelectedPermIds((prev) =>
                    e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id),
                  )
                }
              />
              <span className="font-semibold">{p.name}</span>
            </label>
          ))}
        </div>
        <button onClick={saveRolePerms} className="mt-4 w-full rounded-xl bg-teal-600 py-2.5 text-sm font-bold text-white">Save Permissions</button>
      </Modal>
    </div>
  );
}

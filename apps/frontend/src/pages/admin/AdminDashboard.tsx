import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { Users, Car, TrendingUp, MapPin, Plus, X, Loader2, ToggleLeft, ToggleRight, Pencil, CheckCircle2, AlertCircle, ChevronRight, Trash2 } from 'lucide-react';
import api from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import AdminHeader from '../../components/layout/AdminHeader';

const ROLES = ['receptionist', 'technician', 'manager', 'super_admin'];
const ROLE_COLORS: Record<string, string> = {
  super_admin: 'bg-red-100 text-red-700',
  manager: 'bg-purple-100 text-purple-700',
  receptionist: 'bg-blue-100 text-blue-700',
  technician: 'bg-green-100 text-green-700',
};

// ── Onboard Modal ──────────────────────────────────────────────
function OnboardModal({ locations, onClose }: { locations: any[]; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', role: 'receptionist', locationId: '', designation: '', employeeId: '', shiftStart: '09:00', shiftEnd: '18:00' });
  const [done, setDone] = useState<any>(null);

  const onboardMutation = useMutation({
    mutationFn: async (data: any) => { const { data: res } = await api.post('/admin/employees', data); return res; },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-employees'] });
      setDone(res);
    },
  });

  const handle = (f: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, [f]: e.target.value }));

  if (done) {
    return (
      <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
        <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md p-8 text-center">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4"><CheckCircle2 size={32} /></div>
          <h3 className="text-xl font-bold mb-2">Employee Onboarded!</h3>
          <p className="text-muted-foreground text-sm mb-4">Welcome email sent to <strong>{done.email}</strong> with login credentials.</p>
          <div className="bg-muted rounded-xl p-4 text-left text-sm mb-5 space-y-1">
            <div><span className="text-muted-foreground">Name:</span> <span className="font-medium">{done.fullName}</span></div>
            <div><span className="text-muted-foreground">Role:</span> <span className="font-medium capitalize">{done.role}</span></div>
            <div><span className="text-muted-foreground">Employee ID:</span> <span className="font-mono">{done.employeeId}</span></div>
            <div><span className="text-muted-foreground">Temp Password:</span> <span className="font-mono bg-background px-2 py-0.5 rounded">{done.tempPassword}</span></div>
          </div>
          <button onClick={onClose} className="w-full py-2.5 bg-primary text-primary-foreground rounded-lg font-bold cursor-pointer hover:bg-primary/90">Done</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg my-4">
        <div className="flex justify-between items-center p-6 border-b border-border">
          <h3 className="text-xl font-bold">Onboard New Employee</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground cursor-pointer"><X size={22} /></button>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">Full Name *</label>
              <input value={form.fullName} onChange={handle('fullName')} placeholder="Jane Smith" className="w-full p-2.5 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email *</label>
              <input type="email" value={form.email} onChange={handle('email')} placeholder="jane@company.com" className="w-full p-2.5 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <input value={form.phone} onChange={handle('phone')} placeholder="+1 (555) 000-0000" className="w-full p-2.5 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Role *</label>
              <select value={form.role} onChange={handle('role')} className="w-full p-2.5 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none">
                {ROLES.map((r) => <option key={r} value={r}>{r.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Workshop Location</label>
              <select value={form.locationId} onChange={handle('locationId')} className="w-full p-2.5 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none">
                <option value="">— Select location —</option>
                {locations.map((l: any) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Designation</label>
              <input value={form.designation} onChange={handle('designation')} placeholder="Senior Technician" className="w-full p-2.5 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Employee ID</label>
              <input value={form.employeeId} onChange={handle('employeeId')} placeholder="EMP-001 (auto if blank)" className="w-full p-2.5 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Shift Start</label>
              <input type="time" value={form.shiftStart} onChange={handle('shiftStart')} className="w-full p-2.5 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Shift End</label>
              <input type="time" value={form.shiftEnd} onChange={handle('shiftEnd')} className="w-full p-2.5 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            </div>
          </div>
          {onboardMutation.isError && (
            <div className="mt-4 flex items-center gap-2 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
              <AlertCircle size={16} /> {(onboardMutation.error as any)?.response?.data?.message || 'Failed to onboard.'}
            </div>
          )}
          <div className="flex gap-3 mt-6">
            <button onClick={onClose} className="flex-1 py-2.5 border border-border rounded-lg text-sm font-medium hover:bg-muted cursor-pointer">Cancel</button>
            <button
              disabled={onboardMutation.isPending || !form.fullName || !form.email}
              onClick={() => onboardMutation.mutate(form)}
              className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:bg-primary/90 disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2">
              {onboardMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              Onboard Employee
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Edit Employee Modal ────────────────────────────────────────
function EditModal({ employee, locations, onClose }: { employee: any; locations: any[]; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ 
    role: employee.role, 
    designation: employee.designation || '', 
    locationId: employee.location_id || '', 
    isActive: employee.is_active,
    password: '' 
  });
  const handle = (f: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, [f]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value }));

  const updateMutation = useMutation({
    mutationFn: async () => { 
      const payload: any = { ...form, locationId: form.locationId || null };
      if (!payload.password) delete payload.password; // Don't send empty password
      const { data } = await api.patch(`/admin/employees/${employee.id}`, payload); 
      return data; 
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-employees'] }); onClose(); },
  });

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-lg font-bold">Edit — {employee.full_name}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground cursor-pointer"><X size={20} /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Role</label>
            <select value={form.role} onChange={handle('role')} className="w-full p-2.5 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none">
              {ROLES.map((r) => <option key={r} value={r}>{r.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Designation</label>
            <input value={form.designation} onChange={handle('designation')} className="w-full p-2.5 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Location</label>
            <select value={form.locationId} onChange={handle('locationId')} className="w-full p-2.5 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none">
              <option value="">— Unassigned —</option>
              {locations.map((l: any) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-primary">Reset Password (leave blank to keep current)</label>
            <input 
              type="password" 
              value={form.password} 
              onChange={handle('password')} 
              placeholder="Enter new password"
              className="w-full p-2.5 bg-background border border-primary/30 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none placeholder:text-muted-foreground/50" 
            />
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.isActive} onChange={handle('isActive')} className="w-4 h-4 accent-primary" />
            <span className="text-sm font-medium">Account Active</span>
          </label>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 border border-border rounded-lg text-sm cursor-pointer hover:bg-muted">Cancel</button>
          <button onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending}
            className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-bold cursor-pointer hover:bg-primary/90 disabled:opacity-60 flex items-center justify-center gap-2">
            {updateMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : null} Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Labour Rate Tiers ──────────────────────────────────────────
function LabourRatesCard() {
  const qc = useQueryClient();
  const { data: tiers, isLoading } = useQuery({
    queryKey: ['labour-rates'],
    queryFn: async () => { const { data } = await api.get('/labour-rates'); return data; },
  });
  const [form, setForm] = useState({ label: '', rate: '' });

  const createMutation = useMutation({
    mutationFn: async () => api.post('/labour-rates', { label: form.label, rate: parseFloat(form.rate) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['labour-rates'] }); setForm({ label: '', rate: '' }); },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => api.patch(`/labour-rates/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['labour-rates'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => api.delete(`/labour-rates/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['labour-rates'] }),
  });

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-border">
        <h2 className="font-bold text-lg">Labour Rate Tiers</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Default labour charges applied to service bills — managers can still edit the amount per job.</p>
      </div>
      {isLoading ? (
        <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" size={24} /></div>
      ) : (
        <div className="p-6 space-y-3">
          {tiers?.map((t: any) => (
            <div key={t.id} className="flex flex-wrap items-center gap-3 p-3 bg-muted/30 rounded-xl border border-border">
              <input
                defaultValue={t.label}
                onBlur={(e) => { if (e.target.value !== t.label) updateMutation.mutate({ id: t.id, data: { label: e.target.value } }); }}
                className="flex-1 min-w-[140px] p-2 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none"
              />
              <div className="relative w-32">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
                <input
                  type="number" defaultValue={t.rate}
                  onBlur={(e) => { if (parseFloat(e.target.value) !== parseFloat(t.rate)) updateMutation.mutate({ id: t.id, data: { rate: parseFloat(e.target.value) } }); }}
                  className="w-full pl-6 p-2 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>
              <button
                onClick={() => updateMutation.mutate({ id: t.id, data: { isDefault: true } })}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${t.is_default ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary'}`}
              >
                {t.is_default ? 'Default' : 'Set Default'}
              </button>
              <button onClick={() => { if (confirm('Delete this labour rate tier?')) deleteMutation.mutate(t.id); }} className="p-2 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer">
                <Trash2 size={15} />
              </button>
            </div>
          ))}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <input value={form.label} onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))} placeholder="e.g. 1 Hour" className="flex-1 min-w-[140px] p-2.5 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            <input value={form.rate} onChange={(e) => setForm((p) => ({ ...p, rate: e.target.value }))} type="number" min="0" placeholder="₹ Rate" className="w-32 p-2.5 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            <button
              onClick={() => { if (form.label && form.rate) createMutation.mutate(); }}
              disabled={createMutation.isPending || !form.label || !form.rate}
              className="px-4 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:bg-primary/90 cursor-pointer disabled:opacity-50 flex items-center gap-2"
            >
              <Plus size={16} /> Add Tier
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Admin Dashboard ────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [showOnboard, setShowOnboard] = useState(false);
  const [editEmployee, setEditEmployee] = useState<any>(null);
  const [roleFilter, setRoleFilter] = useState('');

  const { data: stats } = useQuery({ queryKey: ['admin-stats'], queryFn: async () => { const { data } = await api.get('/admin/stats'); return data; } });
  const { data: employees, isLoading: empLoading } = useQuery({ queryKey: ['admin-employees'], queryFn: async () => { const { data } = await api.get('/admin/employees'); return data; } });
  const { data: locations } = useQuery({ queryKey: ['admin-locations'], queryFn: async () => { const { data } = await api.get('/admin/locations'); return data; } });

  const filtered = employees?.filter((e: any) => !roleFilter || e.role === roleFilter) || [];

  if (!user || user.role !== 'super_admin') {
    navigate('/login');
    return null;
  }

  const STAT_CARDS = [
    { icon: <Car size={22} />, label: 'Total Bookings', value: stats?.totalBookings ?? '—', color: 'text-blue-500 bg-blue-50', path: '/admin/bookings' },
    { icon: <TrendingUp size={22} />, label: 'Active Jobs', value: stats?.activeOrders ?? '—', color: 'text-orange-500 bg-orange-50', path: '/admin/orders' },
    { icon: <TrendingUp size={22} />, label: 'Revenue (Completed)', value: stats ? `₹${(stats.totalRevenue || 0).toFixed(0)}` : '—', color: 'text-green-500 bg-green-50', path: '/admin/orders' },
    { icon: <Users size={22} />, label: 'Customers', value: stats?.totalCustomers ?? '—', color: 'text-violet-500 bg-violet-50', path: '/admin/customers' },
    { icon: <MapPin size={22} />, label: 'Locations', value: stats?.activeLocations ?? '—', color: 'text-primary bg-primary/10', path: '/admin/locations' },
  ];

  return (
    <div className="min-h-screen bg-muted/20">
      <AdminHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Page Title */}
        <div>
          <h1 className="text-2xl font-black tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground text-sm">Manage your workshop, employees and operations.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {STAT_CARDS.map((s) => (
            <Link key={s.label} to={s.path} className="group bg-card border border-border rounded-xl p-4 hover:border-primary/50 hover:shadow-lg transition-all">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform ${s.color}`}>{s.icon}</div>
              <div className="text-2xl font-black">{s.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5 flex items-center justify-between">
                {s.label}
                <ChevronRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </Link>
          ))}
        </div>

        {/* Employee Management */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <h2 className="font-bold text-lg">Staff Management</h2>
            <div className="flex items-center gap-3">
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}
                className="p-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="">All Roles</option>
                {ROLES.map((r) => <option key={r} value={r}>{r.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
              </select>
              <button onClick={() => setShowOnboard(true)}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:bg-primary/90 cursor-pointer">
                <Plus size={16} /> Add Employee
              </button>
            </div>
          </div>

          {empLoading ? (
            <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={28} /></div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <Users size={36} className="mx-auto mb-3 opacity-30" />
              <p>No employees found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wide">
                    <th className="text-left px-5 py-3 font-semibold">Employee</th>
                    <th className="text-left px-5 py-3 font-semibold">Role</th>
                    <th className="text-left px-5 py-3 font-semibold hidden md:table-cell">Location</th>
                    <th className="text-left px-5 py-3 font-semibold hidden lg:table-cell">Shift</th>
                    <th className="text-left px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((emp: any) => (
                    <tr key={emp.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-primary/10 text-primary rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0">
                            {(emp.full_name || emp.email).slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold">{emp.full_name}</div>
                            <div className="text-xs text-muted-foreground">{emp.email}</div>
                            {emp.employee_id && <div className="text-xs text-muted-foreground font-mono">{emp.employee_id}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold capitalize ${ROLE_COLORS[emp.role] || 'bg-gray-100 text-gray-700'}`}>
                          {emp.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-muted-foreground hidden md:table-cell">{emp.location_name || '—'}</td>
                      <td className="px-5 py-3.5 text-muted-foreground text-xs hidden lg:table-cell">
                        {emp.shift_start && emp.shift_end ? `${emp.shift_start} – ${emp.shift_end}` : '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${emp.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {emp.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button onClick={() => setEditEmployee(emp)} className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer">
                          <Pencil size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Labour Rate Tiers */}
        <LabourRatesCard />
      </div>

      {showOnboard && locations && <OnboardModal locations={locations} onClose={() => setShowOnboard(false)} />}
      {editEmployee && locations && <EditModal employee={editEmployee} locations={locations} onClose={() => setEditEmployee(null)} />}
    </div>
  );
}

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Users, Search, Loader2, Mail, Phone, Calendar, Car, Star, ExternalLink, Pencil, Trash2, ArrowLeft, X, AlertCircle } from 'lucide-react';
import api from '../../lib/api';
import AdminHeader from '../../components/layout/AdminHeader';

// ── Edit Loyalty Points Modal ────────────────────────────────────
function LoyaltyPointsModal({ customer, onClose }: { customer: any; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [points, setPoints] = useState(String(customer.loyalty_points ?? 0));

  const updateMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.patch(`/admin/employees/${customer.id}`, { loyaltyPoints: parseInt(points, 10) });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
      onClose();
    },
  });

  const parsed = parseInt(points, 10);
  const isValid = points.trim() !== '' && Number.isInteger(parsed) && parsed >= 0;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-lg font-bold">Edit Loyalty Points</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground cursor-pointer"><X size={20} /></button>
        </div>
        <p className="text-sm text-muted-foreground mb-4">{customer.full_name}</p>
        <label className="block text-sm font-medium mb-1.5">Loyalty Points</label>
        <input
          type="number"
          min={0}
          step={1}
          value={points}
          onChange={(e) => setPoints(e.target.value)}
          autoFocus
          className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm"
        />
        {!isValid && (
          <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12} /> Enter a whole number of 0 or more.</p>
        )}
        {updateMutation.isError && (
          <p className="text-red-500 text-sm mt-2">{(updateMutation.error as any)?.response?.data?.message || 'Failed to update points.'}</p>
        )}
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 border border-border rounded-lg text-sm font-medium hover:bg-muted cursor-pointer">Cancel</button>
          <button
            disabled={!isValid || updateMutation.isPending}
            onClick={() => updateMutation.mutate()}
            className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:bg-primary/90 disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
          >
            {updateMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : null}
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminCustomers() {
  const [search, setSearch] = useState('');
  const [editingLoyalty, setEditingLoyalty] = useState<any>(null);
  const queryClient = useQueryClient();

  const { data: customers, isLoading } = useQuery({
    queryKey: ['admin-customers'],
    queryFn: async () => { const { data } = await api.get('/admin/customers'); return data; }
  });

  const filtered = customers?.filter((c: any) => 
    c.full_name?.toLowerCase().includes(search.toLowerCase()) || 
    c.email?.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <div className="min-h-screen bg-muted/20">
      <AdminHeader />
      <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
        <div className="flex items-center gap-4">
          <Link to="/admin" className="p-2 hover:bg-muted rounded-xl transition-colors cursor-pointer text-muted-foreground hover:text-foreground">
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-3xl font-black tracking-tight">Customer Database</h1>
            <p className="text-muted-foreground mt-1">Total registered users: <span className="text-primary font-bold">{customers?.length || 0}</span></p>
          </div>
        </div>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..." 
            className="w-full pl-12 pr-4 py-3 bg-card border border-border rounded-2xl focus:ring-2 focus:ring-primary focus:outline-none transition-all shadow-sm"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" size={40} /></div>
      ) : (
        <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-muted/50 text-muted-foreground font-semibold uppercase text-[10px] tracking-widest">
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Contact Info</th>
                  <th className="px-6 py-4">Loyalty</th>
                  <th className="px-6 py-4">Activity</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((c: any) => (
                  <tr key={c.id} className="hover:bg-muted/30 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center font-bold text-lg shadow-inner">
                          {c.full_name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-base leading-tight">{c.full_name}</p>
                          <p className="text-[10px] font-mono text-muted-foreground mt-1">UID: {String(c.id).slice(0,8)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-muted-foreground"><Mail size={12} /> {c.email}</div>
                        <div className="flex items-center gap-2 text-muted-foreground"><Phone size={12} /> {c.phone || 'N/A'}</div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-yellow-50 text-yellow-700 border border-yellow-100 rounded-full w-fit font-bold text-xs">
                        <Star size={12} className="fill-yellow-500 text-yellow-500" /> {c.loyalty_points} Pts
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex gap-4">
                        <div className="text-center">
                          <p className="text-lg font-black leading-tight">{c.total_bookings}</p>
                          <p className="text-[10px] uppercase font-bold text-muted-foreground">Bookings</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-black leading-tight">{c.total_vehicles}</p>
                          <p className="text-[10px] uppercase font-bold text-muted-foreground">Vehicles</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-muted-foreground text-xs">
                      {new Date(c.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => setEditingLoyalty(c)}
                          className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-all cursor-pointer"
                        >
                          <Pencil size={16} />
                        </button>
                        <button 
                          onClick={() => {
                            if (confirm(`Are you sure you want to ${c.is_active ? 'deactivate' : 'activate'} this customer?`)) {
                              api.patch(`/admin/employees/${c.id}`, { isActive: !c.is_active }).then(() => queryClient.invalidateQueries({ queryKey: ['admin-customers'] }));
                            }
                          }}
                          className={`p-2 hover:bg-muted rounded-lg transition-all cursor-pointer ${c.is_active ? 'text-red-500 hover:text-red-600' : 'text-green-500 hover:text-green-600'}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editingLoyalty && <LoyaltyPointsModal customer={editingLoyalty} onClose={() => setEditingLoyalty(null)} />}
      </div>
    </div>
  );
}

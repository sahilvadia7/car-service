import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Users, Search, Loader2, Mail, Phone, Calendar, Car, Star, ExternalLink, Pencil, Trash2, ArrowLeft } from 'lucide-react';
import api from '../../lib/api';

export default function AdminCustomers() {
  const [search, setSearch] = useState('');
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
                          onClick={() => {
                            const newPts = prompt('Enter new loyalty points:', c.loyalty_points);
                            if (newPts !== null) {
                              api.patch(`/admin/employees/${c.id}`, { loyaltyPoints: parseInt(newPts) }).then(() => queryClient.invalidateQueries({ queryKey: ['admin-customers'] }));
                            }
                          }}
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
    </div>
  );
}

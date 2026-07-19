import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Calendar, Search, Loader2, Clock, MapPin, CheckCircle, X, Trash2, Filter, ChevronRight, AlertCircle, ArrowLeft } from 'lucide-react';
import api from '../../lib/api';
import AdminHeader from '../../components/layout/AdminHeader';

export default function AdminBookings() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('all');

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['admin-bookings'],
    queryFn: async () => { const { data } = await api.get('/admin/bookings'); return data; }
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number, status: string }) => {
      return api.patch(`/bookings/${id}/status`, { status });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-bookings'] })
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => { return api.delete(`/bookings/${id}`); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-bookings'] })
  });

  const filtered = bookings?.filter((b: any) => filter === 'all' || b.status === filter) || [];

  return (
    <div className="min-h-screen bg-muted/20">
      <AdminHeader />
      <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-10">
        <div className="flex items-center gap-4">
          <Link to="/admin" className="p-2 hover:bg-muted rounded-xl transition-colors cursor-pointer text-muted-foreground hover:text-foreground">
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-4xl font-black tracking-tight">System Bookings</h1>
            <p className="text-muted-foreground mt-1">Master queue for all appointments across all locations.</p>
          </div>
        </div>
        <div className="flex bg-muted p-1 rounded-xl w-full md:w-fit border border-border">
          {['all', 'confirmed', 'checked_in', 'cancelled'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all capitalize cursor-pointer ${filter === s ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {s.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" size={40} /></div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((b: any) => (
            <div key={b.id} className="bg-card border border-border rounded-2xl p-5 hover:border-primary/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 relative group">
              <div className="flex items-center gap-5">
                <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-bold text-sm ${b.status === 'confirmed' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                  <span>{new Date(b.preferred_date).getDate()}</span>
                  <span className="text-[10px] uppercase">{new Date(b.preferred_date).toLocaleString('default', { month: 'short' })}</span>
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight">{b.customer_name || 'Guest User'}</h3>
                  <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock size={12} /> {b.preferred_time_slot.slice(0,5)}</span>
                    <span className="flex items-center gap-1"><MapPin size={12} /> {b.location_name}</span>
                    <span className="font-mono bg-muted px-1.5 py-0.5 rounded text-[10px]">{b.license_plate}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                 <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${
                  b.status === 'confirmed' ? 'bg-green-50 text-green-700 border-green-200' :
                  b.status === 'checked_in' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                  'bg-red-50 text-red-700 border-red-200'
                }`}>
                  {b.status}
                </span>

                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  {b.status === 'confirmed' && (
                    <button
                      onClick={() => updateStatusMutation.mutate({ id: b.id, status: 'cancelled' })}
                      className="p-2.5 text-orange-600 hover:bg-orange-50 rounded-xl transition-all cursor-pointer"
                      title="Cancel Booking"
                    >
                      <X size={18} />
                    </button>
                  )}
                  <button
                    onClick={() => { if(confirm('Delete this booking permanently?')) deleteMutation.mutate(b.id); }}
                    className="p-2.5 text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                    title="Delete Permanently"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}

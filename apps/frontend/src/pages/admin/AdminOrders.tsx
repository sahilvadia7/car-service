import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Settings, Search, Loader2, Wrench, User, MapPin, CheckCircle, TrendingUp, Filter, ArrowRight, DollarSign, Trash2, ArrowLeft } from 'lucide-react';
import api from '../../lib/api';

const STAGE_COLORS: Record<string, string> = {
  pending: 'bg-yellow-400', in_progress: 'bg-blue-500', inspection: 'bg-purple-500',
  awaiting_parts: 'bg-orange-400', quality_check: 'bg-cyan-500', ready: 'bg-emerald-500', completed: 'bg-green-600',
};

export default function AdminOrders() {
  const [filter, setFilter] = useState('active'); // 'active' or 'completed'
  const queryClient = useQueryClient();

  const { data: orders, isLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: async () => { const { data } = await api.get('/admin/orders'); return data; }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => { return api.delete(`/orders/${id}`); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
  });

  const filtered = orders?.filter((o: any) => {
    if (filter === 'active') return !['completed', 'cancelled'].includes(o.status);
    if (filter === 'completed') return o.status === 'completed';
    return true;
  }) || [];

  const totalRevenue = orders?.filter((o: any) => o.status === 'completed')
    .reduce((acc: number, curr: any) => acc + (parseFloat(curr.services_total || 0) + parseFloat(curr.parts_total || 0)), 0) || 0;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-10">
        <div className="flex items-center gap-4">
          <Link to="/admin" className="p-2 hover:bg-muted rounded-xl transition-colors cursor-pointer text-muted-foreground hover:text-foreground">
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-4xl font-black tracking-tight">Workshop Orders</h1>
            <p className="text-muted-foreground mt-1">Live throughput and historical service records.</p>
          </div>
        </div>
        <div className="flex bg-muted p-1 rounded-xl w-full md:w-fit border border-border">
          <button
            onClick={() => setFilter('active')}
            className={`px-6 py-2.5 text-sm font-bold rounded-lg transition-all cursor-pointer ${filter === 'active' ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Active Jobs
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-6 py-2.5 text-sm font-bold rounded-lg transition-all cursor-pointer ${filter === 'completed' ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Revenue & Completed
          </button>
        </div>
      </div>

      {filter === 'completed' && (
        <div className="bg-primary/5 border border-primary/20 rounded-3xl p-8 mb-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
              <TrendingUp size={32} />
            </div>
            <div>
              <p className="text-sm font-bold text-primary uppercase tracking-widest">Total Settled Revenue</p>
              <h2 className="text-5xl font-black tracking-tight mt-1">${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h2>
            </div>
          </div>
          <div className="bg-card border border-border rounded-2xl px-6 py-4 text-center shadow-sm">
            <p className="text-xs font-bold text-muted-foreground uppercase">Orders Settled</p>
            <p className="text-2xl font-black">{orders?.filter((o: any) => o.status === 'completed').length || 0}</p>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" size={40} /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((o: any) => (
            <div key={o.id} className="bg-card border border-border rounded-2xl p-6 hover:border-primary/40 hover:shadow-lg transition-all flex flex-col relative overflow-hidden group">
              <div className={`absolute top-0 left-0 w-full h-1.5 ${STAGE_COLORS[o.status] || 'bg-muted'}`} />
              
              <div className="flex justify-between items-start mb-5">
                <div>
                  <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">{o.car_make || 'N/A'} {o.car_model || 'N/A'}</h3>
                  <p className="text-[10px] font-mono text-muted-foreground uppercase mt-1">{o.license_plate} · Order #{o.id}</p>
                </div>
                <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md border bg-muted`}>
                  {o.status.replace('_', ' ')}
                </span>
              </div>

              <div className="space-y-3 mb-6 flex-1">
                <div className="flex items-center gap-3 text-xs">
                  <User size={14} className="text-muted-foreground" />
                  <span className="font-medium">{o.customer_name}</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <MapPin size={14} className="text-muted-foreground" />
                  <span className="text-muted-foreground">{o.location_name}</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <Wrench size={14} className="text-muted-foreground" />
                  <span className="text-muted-foreground">Tech: <strong>{o.technician_name || 'Unassigned'}</strong></span>
                </div>
              </div>

              <div className="mt-auto pt-5 border-t border-border flex justify-between items-center">
                <div className="flex items-center gap-1 font-black text-primary">
                  <DollarSign size={14} />
                  {(parseFloat(o.services_total || 0) + parseFloat(o.parts_total || 0)).toFixed(2)}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { if(confirm('Delete this order?')) deleteMutation.mutate(o.id); }} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer opacity-0 group-hover:opacity-100">
                    <Trash2 size={16} />
                  </button>
                  <button className="text-xs font-bold text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors cursor-pointer">
                    Full Details <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

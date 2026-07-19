import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Settings, Search, Loader2, Wrench, User, MapPin, CheckCircle, TrendingUp, Filter, ArrowRight, IndianRupee, Trash2, ArrowLeft, X, Phone, FileText, Car } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../../lib/api';
import AdminHeader from '../../components/layout/AdminHeader';

const REVENUE_COLORS = { services: '#3b82f6', parts: '#d97706', labour: '#7c3aed' };

const STAGE_COLORS: Record<string, string> = {
  pending: 'bg-yellow-400', in_progress: 'bg-blue-500', inspection: 'bg-purple-500',
  awaiting_parts: 'bg-orange-400', quality_check: 'bg-cyan-500', ready: 'bg-emerald-500', completed: 'bg-green-600',
};

function fmt(val: any) {
  return `₹${parseFloat(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// ── Order Detail Modal ──────────────────────────────────────────
function OrderDetailModal({ orderId, onClose }: { orderId: number; onClose: () => void }) {
  const { data: order, isLoading } = useQuery({
    queryKey: ['admin-order-detail', orderId],
    queryFn: async () => { const { data } = await api.get(`/admin/orders/${orderId}`); return data; },
  });

  const servicesTotal = order?.services?.reduce((s: number, x: any) => s + parseFloat(x.final_price || 0), 0) || 0;
  const partsTotal = order?.parts?.reduce((s: number, x: any) => s + parseFloat(x.final_price || 0), 0) || 0;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl my-4 overflow-hidden">
        <div className="flex justify-between items-center px-6 py-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl"><FileText size={20} className="text-primary" /></div>
            <div>
              <h3 className="font-bold text-lg">Job #{orderId}</h3>
              {order && <p className="text-muted-foreground text-xs capitalize">{order.status?.replace('_', ' ')} · {order.location_name}</p>}
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl text-muted-foreground hover:text-foreground cursor-pointer transition-colors"><X size={20} /></button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-primary" size={32} /></div>
        ) : !order ? (
          <div className="py-16 text-center text-muted-foreground">Job not found.</div>
        ) : (
          <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-muted/40 border border-border rounded-xl p-4">
                <div className="text-xs font-bold uppercase text-muted-foreground mb-2">Customer</div>
                <p className="font-semibold flex items-center gap-2"><User size={14} className="text-muted-foreground" /> {order.customer_name || 'N/A'}</p>
                {order.customer_email && <p className="text-sm text-muted-foreground mt-1">{order.customer_email}</p>}
                {order.customer_phone && <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1"><Phone size={12} /> {order.customer_phone}</p>}
              </div>
              <div className="bg-muted/40 border border-border rounded-xl p-4">
                <div className="text-xs font-bold uppercase text-muted-foreground mb-2">Vehicle</div>
                <p className="font-semibold">{order.car_make} {order.car_model} {order.car_year}</p>
                <p className="text-sm text-muted-foreground mt-1">Plate: {order.license_plate || 'N/A'}</p>
                {order.technician_name && <p className="text-sm text-muted-foreground mt-1">Technician: {order.technician_name}</p>}
              </div>
            </div>

            {order.services?.length > 0 && (
              <div>
                <h4 className="text-sm font-bold mb-2">Services</h4>
                <div className="border border-border rounded-xl divide-y divide-border overflow-hidden">
                  {order.services.map((s: any) => (
                    <div key={s.id} className="flex justify-between items-center px-4 py-2.5 text-sm">
                      <span>{s.service_name}</span>
                      <span className="font-semibold">{fmt(s.final_price)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {order.parts?.length > 0 && (
              <div>
                <h4 className="text-sm font-bold mb-2">Parts</h4>
                <div className="border border-border rounded-xl divide-y divide-border overflow-hidden">
                  {order.parts.map((p: any) => (
                    <div key={p.id} className="flex justify-between items-center px-4 py-2.5 text-sm">
                      <span>{p.part_name} <span className="text-muted-foreground">× {p.quantity}</span></span>
                      <span className="font-semibold">{fmt(p.final_price)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {order.notes && (
              <div>
                <h4 className="text-sm font-bold mb-2">Notes</h4>
                <p className="text-sm text-muted-foreground bg-muted/40 border border-border rounded-xl p-4">{order.notes}</p>
              </div>
            )}

            {parseFloat(order.labour_charge || 0) > 0 && (
              <div className="flex justify-between items-center px-4 py-2.5 text-sm border border-border rounded-xl">
                <span>Labour Charges</span>
                <span className="font-semibold">{fmt(order.labour_charge)}</span>
              </div>
            )}

            <div className="flex justify-end">
              <div className="bg-primary/5 border border-primary/20 rounded-xl px-5 py-3 flex items-center gap-3">
                <span className="text-sm font-semibold text-muted-foreground">Total</span>
                <span className="text-xl font-black text-primary">{fmt(servicesTotal + partsTotal + parseFloat(order.labour_charge || 0))}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminOrders() {
  const [filter, setFilter] = useState('active'); // 'active' or 'completed'
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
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

  const completedOrders = orders?.filter((o: any) => o.status === 'completed') || [];
  const servicesRevenue = completedOrders.reduce((acc: number, o: any) => acc + parseFloat(o.services_total || 0), 0);
  const partsRevenue = completedOrders.reduce((acc: number, o: any) => acc + parseFloat(o.parts_total || 0), 0);
  const labourRevenue = completedOrders.reduce((acc: number, o: any) => acc + parseFloat(o.labour_charge || 0), 0);
  const totalRevenue = servicesRevenue + partsRevenue + labourRevenue;

  const revenueByCar = completedOrders
    .map((o: any) => ({
      name: [o.car_make, o.car_model].filter(Boolean).join(' ') || `Job #${o.id}`,
      plate: o.license_plate || '—',
      services: parseFloat(o.services_total || 0),
      parts: parseFloat(o.parts_total || 0),
      labour: parseFloat(o.labour_charge || 0),
      total: parseFloat(o.services_total || 0) + parseFloat(o.parts_total || 0) + parseFloat(o.labour_charge || 0),
      customer: o.customer_name || 'N/A',
      completedAt: o.completed_at,
    }))
    .sort((a: any, b: any) => b.total - a.total);

  const chartData = revenueByCar.slice(0, 8).map((r: any) => ({ ...r, label: `${r.name}${r.plate !== '—' ? ` (${r.plate})` : ''}` }));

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
        <>
          <div className="bg-primary/5 border border-primary/20 rounded-3xl p-8 mb-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
                <TrendingUp size={32} />
              </div>
              <div>
                <p className="text-sm font-bold text-primary uppercase tracking-widest">Total Settled Revenue</p>
                <h2 className="text-5xl font-black tracking-tight mt-1">{fmt(totalRevenue)}</h2>
              </div>
            </div>
            <div className="bg-card border border-border rounded-2xl px-6 py-4 text-center shadow-sm">
              <p className="text-xs font-bold text-muted-foreground uppercase">Jobs Settled</p>
              <p className="text-2xl font-black">{completedOrders.length}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            <div className="bg-card border border-border rounded-2xl p-5 flex items-center gap-3">
              <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: REVENUE_COLORS.services }} />
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase">Services Revenue</p>
                <p className="text-xl font-black">{fmt(servicesRevenue)}</p>
              </div>
            </div>
            <div className="bg-card border border-border rounded-2xl p-5 flex items-center gap-3">
              <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: REVENUE_COLORS.parts }} />
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase">Parts Revenue</p>
                <p className="text-xl font-black">{fmt(partsRevenue)}</p>
              </div>
            </div>
            <div className="bg-card border border-border rounded-2xl p-5 flex items-center gap-3">
              <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: REVENUE_COLORS.labour }} />
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase">Labour Revenue</p>
                <p className="text-xl font-black">{fmt(labourRevenue)}</p>
              </div>
            </div>
          </div>

          {chartData.length > 0 && (
            <div className="bg-card border border-border rounded-2xl p-6 mb-10">
              <h3 className="font-bold text-base mb-1">Revenue by Vehicle</h3>
              <p className="text-xs text-muted-foreground mb-4">Top {chartData.length} settled jobs by total bill, split by services / parts / labour.</p>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={70} stroke="var(--muted-foreground)" />
                  <YAxis tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" tickFormatter={(v) => `₹${v}`} />
                  <Tooltip
                    formatter={(value: any, key: any) => [fmt(value), key.charAt(0).toUpperCase() + key.slice(1)]}
                    contentStyle={{ borderRadius: 12, border: '1px solid var(--border)', fontSize: 12 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="services" stackId="a" fill={REVENUE_COLORS.services} name="Services" />
                  <Bar dataKey="parts" stackId="a" fill={REVENUE_COLORS.parts} name="Parts" />
                  <Bar dataKey="labour" stackId="a" fill={REVENUE_COLORS.labour} name="Labour" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="bg-card border border-border rounded-2xl overflow-hidden mb-10">
            <div className="px-6 py-4 border-b border-border">
              <h3 className="font-bold text-base">Revenue Detail by Car</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wide">
                    <th className="text-left px-5 py-3 font-semibold">Vehicle</th>
                    <th className="text-left px-5 py-3 font-semibold hidden sm:table-cell">Customer</th>
                    <th className="text-right px-5 py-3 font-semibold">Services</th>
                    <th className="text-right px-5 py-3 font-semibold">Parts</th>
                    <th className="text-right px-5 py-3 font-semibold">Labour</th>
                    <th className="text-right px-5 py-3 font-semibold">Total</th>
                    <th className="text-right px-5 py-3 font-semibold hidden md:table-cell">Completed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {revenueByCar.length === 0 ? (
                    <tr><td colSpan={7} className="py-12 text-center text-muted-foreground">No settled jobs yet.</td></tr>
                  ) : (
                    revenueByCar.map((r: any, i: number) => (
                      <tr key={i} className="hover:bg-muted/30 transition-colors">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <Car size={14} className="text-muted-foreground flex-shrink-0" />
                            <div>
                              <div className="font-semibold">{r.name}</div>
                              <div className="text-xs text-muted-foreground font-mono">{r.plate}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-muted-foreground hidden sm:table-cell">{r.customer}</td>
                        <td className="px-5 py-3 text-right">{fmt(r.services)}</td>
                        <td className="px-5 py-3 text-right">{fmt(r.parts)}</td>
                        <td className="px-5 py-3 text-right">{fmt(r.labour)}</td>
                        <td className="px-5 py-3 text-right font-bold text-primary">{fmt(r.total)}</td>
                        <td className="px-5 py-3 text-right text-muted-foreground hidden md:table-cell">
                          {r.completedAt ? new Date(r.completedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" size={40} /></div>
      ) : filter === 'completed' ? null : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((o: any) => (
            <div key={o.id} className="bg-card border border-border rounded-2xl p-6 hover:border-primary/40 hover:shadow-lg transition-all flex flex-col relative overflow-hidden group">
              <div className={`absolute top-0 left-0 w-full h-1.5 ${STAGE_COLORS[o.status] || 'bg-muted'}`} />
              
              <div className="flex justify-between items-start mb-5">
                <div>
                  <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">{o.car_make || 'N/A'} {o.car_model || 'N/A'}</h3>
                  <p className="text-[10px] font-mono text-muted-foreground uppercase mt-1">{o.license_plate} · Job #{o.id}</p>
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
                  <IndianRupee size={14} />
                  {(parseFloat(o.services_total || 0) + parseFloat(o.parts_total || 0) + parseFloat(o.labour_charge || 0)).toFixed(2)}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { if(confirm('Delete this order?')) deleteMutation.mutate(o.id); }} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer opacity-0 group-hover:opacity-100">
                    <Trash2 size={16} />
                  </button>
                  <button onClick={() => setSelectedOrderId(o.id)} className="text-xs font-bold text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors cursor-pointer">
                    Full Details <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedOrderId && <OrderDetailModal orderId={selectedOrderId} onClose={() => setSelectedOrderId(null)} />}
      </div>
    </div>
  );
}

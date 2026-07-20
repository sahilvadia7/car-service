import React, { useState, useEffect } from 'react';
import {
  Wrench, CheckCircle, ClipboardList, Clock, Loader2,
  AlertTriangle, Play, Pause, ChevronRight, User, Car as CarIcon,
  Filter, Search, MessageSquare, Plus, Package, X, MapPin, Fuel, Palette, FileText, Shield
} from 'lucide-react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { useToastStore } from '../../stores/toastStore';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  in_progress: 'bg-blue-100 text-blue-700 border-blue-200',
  inspection: 'bg-purple-100 text-purple-700 border-purple-200',
  awaiting_parts: 'bg-orange-100 text-orange-700 border-orange-200',
  quality_check: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  ready: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  completed: 'bg-green-100 text-green-700 border-green-200',
  cancelled: 'bg-red-100 text-red-700 border-red-200',
};

const STAGE_LABELS: Record<string, string> = {
  pending: 'Received',
  in_progress: 'Working',
  inspection: 'Inspection',
  awaiting_parts: 'Blocked (Parts)',
  quality_check: 'QC Testing',
  ready: 'Finished',
  completed: 'Handed Over',
};

const COMMON_SERVICE_SUGGESTIONS = [
  'Oil Change', 'Brake Pad Replacement', 'Wheel Alignment', 'Wheel Balancing',
  'AC Gas Refill', 'Battery Replacement', 'Coolant Top-up', 'General Inspection',
  'Engine Diagnostics', 'Suspension Check',
];

const COMMON_PART_SUGGESTIONS = [
  'Headlight', 'Tail Light', 'Side Light / Indicator', 'Side Mirror', 'Brake Pad',
  'Brake Disc', 'Air Filter', 'Oil Filter', 'Fuel Filter', 'Spark Plug', 'Battery',
  'Wiper Blade', 'Timing Belt', 'Fan Belt', 'Radiator', 'Clutch Plate',
  'Shock Absorber', 'AC Compressor', 'Windshield', 'Bumper', 'Tyre',
  'Wheel Bearing', 'Fuse', 'Bulb', 'Coolant', 'Engine Oil', 'Gasket',
];

// ── Job Detail Component ──────────────────────────────────────
function JobDetailModal({ orderId, onClose }: { orderId: number, onClose: () => void }) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'info' | 'services' | 'parts' | 'logs'>('info');
  const [newNote, setNewNote] = useState('');
  const [newService, setNewService] = useState({ name: '', price: '' });
  const [newPart, setNewPart] = useState({ name: '', qty: '1', unitCost: '' });
  const addToast = useToastStore(s => s.addToast);

  const { data: order, isLoading } = useQuery({
    queryKey: ['order-detail', orderId],
    queryFn: async () => { const { data } = await api.get(`/orders/${orderId}`); return data; }
  });

  const addServiceMutation = useMutation({
    mutationFn: async (s: { name: string; price: string }) => {
      const catalogMatch = order.availableServices.find((x: any) => x.name.toLowerCase() === s.name.trim().toLowerCase());
      return api.post(`/orders/${orderId}/services`, {
        serviceId: catalogMatch?.id ?? null,
        finalPrice: parseFloat(s.price),
        technicianNotes: catalogMatch ? undefined : s.name,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order-detail', orderId] });
      setNewService({ name: '', price: '' });
      addToast('Service added to bill.', 'success');
    },
    onError: () => addToast('Could not add service.', 'error'),
  });

  const addPartMutation = useMutation({
    mutationFn: async (p: { name: string; qty: string; unitCost: string }) => {
      const unit = parseFloat(p.unitCost);
      const qty = parseInt(p.qty, 10);
      return api.post(`/orders/${orderId}/parts`, {
        partName: p.name, quantity: qty, unitCost: unit, finalPrice: unit * qty, approvalStatus: 'approved',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order-detail', orderId] });
      setNewPart({ name: '', qty: '1', unitCost: '' });
      addToast('Part added to bill.', 'success');
    },
    onError: () => addToast('Could not add part.', 'error'),
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ status, notes }: { status: string, notes?: string }) => {
      return api.patch(`/orders/${orderId}/status`, { status, notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order-detail', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'assigned'] });
    }
  });

  if (isLoading || !order) return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center"><Loader2 className="animate-spin text-white" /></div>
  );

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-border flex justify-between items-center bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 text-primary rounded-lg"><Wrench size={20} /></div>
            <div>
              <h3 className="font-bold text-xl">Job #{order.id} — {order.car_make || 'Vehicle'} {order.car_model || ''}</h3>
              <p className="text-sm text-muted-foreground">{order.car_plate || 'No Plate'} · {order.customer_name || 'Guest'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full cursor-pointer transition-colors"><X size={20} /></button>
        </div>

        <div className="flex-1 overflow-y-auto flex flex-col md:flex-row">
          {/* Sidebar Tabs */}
          <div className="w-full md:w-48 border-b md:border-b-0 md:border-r border-border bg-muted/10 p-2 space-y-1">
            {[
              { id: 'info', label: 'Overview', icon: <ClipboardList size={16} /> },
              { id: 'services', label: 'Services', icon: <Wrench size={16} /> },
              { id: 'parts', label: 'Parts Used', icon: <Package size={16} /> },
              { id: 'logs', label: 'Timeline', icon: <Clock size={16} /> },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`w-full flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${activeTab === t.id ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 p-6">
            {activeTab === 'info' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { icon: <Fuel size={14} />, label: 'Fuel', val: order.fuel_type || 'N/A' },
                    { icon: <Palette size={14} />, label: 'Color', val: order.car_color || '—' },
                    { icon: <FileText size={14} />, label: 'Year', val: order.car_year || '—' },
                    { icon: <MapPin size={14} />, label: 'Location', val: order.location_name || '—' },
                  ].map((spec) => (
                    <div key={spec.label} className="bg-muted/40 rounded-xl p-3">
                      <div className="flex items-center gap-1.5 text-muted-foreground mb-1 font-bold uppercase text-[9px]">{spec.icon}<span>{spec.label}</span></div>
                      <div className="font-bold text-xs capitalize truncate">{spec.val}</div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-muted/30 p-4 rounded-xl border border-border/50 shadow-sm">
                    <span className="text-xs font-bold text-muted-foreground uppercase">Service Intake Details</span>
                    <div className="mt-3 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Fuel Level At Intake:</span>
                        <span className="font-bold">{order.fuel_level || '1/2 Tank'}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Odometer IN:</span>
                        <span className="font-bold font-mono text-primary">{order.odometer_in || '—'} km</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-muted/30 p-4 rounded-xl border border-border/50 shadow-sm">
                    <span className="text-xs font-bold text-muted-foreground uppercase">Compliance & Photos</span>
                    <div className="mt-3 flex flex-wrap gap-3 items-center">
                      <div className="w-12 h-12 bg-card border-2 border-dashed border-border rounded-xl flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-all cursor-pointer group relative overflow-hidden">
                        <Plus size={16} className="group-hover:scale-110 transition-transform" />
                        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={() => addToast('Photo upload simulated.', 'info')} />
                      </div>
                      <div className="flex gap-2">
                        {/* Mock Photos */}
                        <div className="w-12 h-12 bg-muted rounded-xl border border-border overflow-hidden group relative">
                          <img src="https://images.unsplash.com/photo-1487754164641-a39f695ca29c?auto=format&fit=crop&q=80&w=100" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[8px] font-bold">Front</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-sm mb-3 flex items-center gap-2"><Play size={14} className="text-primary" /> Update Stage</h4>
                  <div className="flex flex-wrap gap-2">
                    {['in_progress', 'inspection', 'awaiting_parts', 'quality_check', 'ready'].map((s) => (
                      <button
                        key={s}
                        disabled={updateStatusMutation.isPending || order.status === s}
                        onClick={() => {
                          if (order.status === 'pending' && s === 'in_progress') {
                            addToast("Intake photos are mandatory before moving to Work phase.", "warning");
                          }
                          updateStatusMutation.mutate({ status: s, notes: `Status manually updated to ${s}` });
                        }}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${order.status === s ? 'bg-primary text-primary-foreground border-primary shadow-md' : 'bg-background border-border hover:border-primary/50'}`}
                      >
                        {STAGE_LABELS[s]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-sm mb-2 flex items-center gap-2"><MessageSquare size={14} className="text-primary" /> Progress Notes</h4>
                  
                  {/* Quick Suggestions */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {(
                      order.status === 'inspection' ? ['Diagnostic scan complete', 'Found minor brake wear', 'Fluid levels verified'] :
                      order.status === 'in_progress' ? ['Dismantling parts', 'Cleaning components', 'Installing new parts'] :
                      order.status === 'awaiting_parts' ? ['Parts ordered from supplier', 'Item out of stock', 'Backorder expected tomorrow'] :
                      order.status === 'quality_check' ? ['Road test successful', 'System scan green', 'Nut & Bolt check done'] :
                      ['Making progress', 'Job started', 'Ready for next phase']
                    ).map(suggestion => (
                      <button 
                        key={suggestion}
                        onClick={() => setNewNote(suggestion)}
                        className="text-[10px] px-3 py-1.5 bg-muted/60 hover:bg-primary/10 hover:text-primary rounded-full transition-all border border-border/50 cursor-pointer"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <textarea
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Or write specific details here..."
                      className="flex-1 p-3 bg-background border border-input rounded-xl text-sm focus:ring-2 focus:ring-primary focus:outline-none resize-none transition-all shadow-inner"
                      rows={2}
                    />
                    <button
                      onClick={() => {
                        const isBlocked = newNote.toLowerCase().includes('part') || newNote.toLowerCase().includes('stock');
                        updateStatusMutation.mutate({ 
                          status: isBlocked ? 'awaiting_parts' : order.status, 
                          notes: newNote 
                        });
                        setNewNote('');
                      }}
                      className="px-6 py-2 bg-primary text-white rounded-xl text-xs font-bold hover:bg-primary/90 cursor-pointer h-fit transition-all shadow-lg"
                    >
                      Post Note
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'services' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-primary/5 p-4 rounded-xl border border-primary/10 mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary text-white rounded-lg flex items-center justify-center font-bold text-lg italic">S</div>
                    <div>
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Service Subtotal</p>
                      <p className="text-2xl font-black text-primary">₹{parseFloat(order.servicesTotal || 0).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  {order.services.length === 0 && (
                    <p className="text-sm text-muted-foreground italic text-center py-4">No services logged yet — add what you performed below.</p>
                  )}
                  {order.services.map((s: any) => (
                    <div key={s.id} className="flex justify-between items-center p-4 bg-card border border-border rounded-xl shadow-sm hover:border-primary/30 transition-all">
                      <div>
                        <p className="font-bold text-sm">{s.service_name}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{s.technician_notes || 'No specific notes'}</p>
                      </div>
                      <span className="font-black text-sm text-primary">₹{parseFloat(s.final_price).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {/* Add Service */}
                <div className="border border-border rounded-xl p-4 bg-muted/20">
                  <h4 className="font-bold text-sm mb-2 flex items-center gap-2"><Plus size={14} className="text-primary" /> Log a Service Performed</h4>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {COMMON_SERVICE_SUGGESTIONS.map((s) => (
                      <button key={s} type="button" onClick={() => setNewService((p) => ({ ...p, name: s }))}
                        className="text-[10px] px-3 py-1.5 bg-muted/60 hover:bg-primary/10 hover:text-primary rounded-full transition-all border border-border/50 cursor-pointer">
                        {s}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      list="service-suggestions"
                      value={newService.name}
                      onChange={(e) => setNewService((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Service description"
                      className="flex-1 p-2.5 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                    <datalist id="service-suggestions">
                      {(order.availableServices || []).map((s: any) => <option key={s.id} value={s.name} />)}
                      {COMMON_SERVICE_SUGGESTIONS.map((s) => <option key={s} value={s} />)}
                    </datalist>
                    <input
                      value={newService.price}
                      onChange={(e) => setNewService((p) => ({ ...p, price: e.target.value }))}
                      placeholder="₹ Price" type="number" min="0"
                      className="w-28 p-2.5 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                    <button
                      onClick={() => { if (newService.name.trim() && newService.price) addServiceMutation.mutate(newService); }}
                      disabled={addServiceMutation.isPending || !newService.name.trim() || !newService.price}
                      className="px-4 py-2 bg-primary text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-primary/90 disabled:opacity-50"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'parts' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-orange-50 p-4 rounded-xl border border-orange-100 mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-500 text-white rounded-lg flex items-center justify-center font-bold text-lg italic">P</div>
                    <div>
                      <p className="text-xs font-bold text-orange-700 uppercase tracking-wider">Parts Subtotal</p>
                      <p className="text-2xl font-black text-orange-600">₹{parseFloat(order.partsTotal || 0).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  {order.parts.length === 0 && (
                    <p className="text-sm text-muted-foreground italic text-center py-4">No parts logged yet — add what you used below.</p>
                  )}
                  {order.parts.map((p: any) => (
                    <div key={p.id} className="flex justify-between items-center p-4 bg-card border border-border rounded-xl shadow-sm hover:border-primary/30 transition-all">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${p.approval_status === 'pending' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                          {p.approval_status === 'pending' ? <Clock size={16} /> : <CheckCircle size={16} />}
                        </div>
                        <div>
                          <p className="font-bold text-sm">{p.part_name} {p.approval_status === 'pending' && <span className="text-[9px] bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full ml-2 font-black uppercase tracking-tighter">Pending Approval</span>}</p>
                          <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tight">Qty: {p.quantity} · ₹{parseFloat(p.unit_cost).toFixed(2)} / unit</p>
                        </div>
                      </div>
                      <span className="font-black text-sm text-orange-600">₹{parseFloat(p.final_price).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {/* Add Part */}
                <div className="border border-border rounded-xl p-4 bg-muted/20">
                  <h4 className="font-bold text-sm mb-2 flex items-center gap-2"><Package size={14} className="text-orange-600" /> Log a Part Used</h4>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {COMMON_PART_SUGGESTIONS.slice(0, 8).map((p) => (
                      <button key={p} type="button" onClick={() => setNewPart((prev) => ({ ...prev, name: p }))}
                        className="text-[10px] px-3 py-1.5 bg-muted/60 hover:bg-orange-100 hover:text-orange-700 rounded-full transition-all border border-border/50 cursor-pointer">
                        {p}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      list="part-suggestions"
                      value={newPart.name}
                      onChange={(e) => setNewPart((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Part name"
                      className="flex-1 p-2.5 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                    <datalist id="part-suggestions">
                      {COMMON_PART_SUGGESTIONS.map((p) => <option key={p} value={p} />)}
                    </datalist>
                    <input
                      value={newPart.qty}
                      onChange={(e) => setNewPart((p) => ({ ...p, qty: e.target.value }))}
                      placeholder="Qty" type="number" min="1"
                      className="w-16 p-2.5 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                    <input
                      value={newPart.unitCost}
                      onChange={(e) => setNewPart((p) => ({ ...p, unitCost: e.target.value }))}
                      placeholder="₹ Unit Cost" type="number" min="0"
                      className="w-28 p-2.5 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                    <button
                      onClick={() => { if (newPart.name.trim() && newPart.unitCost) addPartMutation.mutate(newPart); }}
                      disabled={addPartMutation.isPending || !newPart.name.trim() || !newPart.unitCost}
                      className="px-4 py-2 bg-orange-500 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-orange-600 disabled:opacity-50"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'logs' && (
              <div className="space-y-6">
                <h4 className="font-black text-lg">Job History</h4>
                <div className="relative pl-6 space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
                  {order.logs.map((log: any) => (
                    <div key={log.id} className="relative">
                      <div className={`absolute -left-[30px] top-1.5 w-4 h-4 rounded-full border-4 border-card ${STATUS_COLORS[log.status]?.split(' ')[0] || 'bg-muted'}`} />
                      <div>
                        <div className="flex items-center gap-3">
                          <p className="text-sm font-black capitalize tracking-tight">{STAGE_LABELS[log.status] || log.status.replace('_', ' ')}</p>
                          <span className="text-[10px] bg-muted px-2 py-0.5 rounded-full text-muted-foreground font-bold uppercase">{new Date(log.changed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-0.5 font-bold uppercase tracking-widest">{new Date(log.changed_at).toLocaleDateString()} · By {log.changed_by_name || 'System'}</p>
                        {log.notes && <div className="mt-3 text-xs bg-muted/40 p-3 rounded-xl border border-border/50 italic text-muted-foreground">"{log.notes}"</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Dashboard ─────────────────────────────────────────────
export default function TechnicianDashboard() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [filter, setFilter] = useState<'today' | 'all'>('today');
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  const addToast = useToastStore(s => s.addToast);

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['orders', 'assigned'],
    queryFn: async () => { const { data } = await api.get('/orders/assigned'); return data; }
  });

  const dToday = new Date();
  const todayStr = `${dToday.getFullYear()}-${String(dToday.getMonth() + 1).padStart(2, '0')}-${String(dToday.getDate()).padStart(2, '0')}`;
  const filteredJobs = jobs?.filter((job: any) => {
    if (filter === 'today') {
      if (!job.preferred_date) return !['completed', 'cancelled'].includes(job.status);
      const d = new Date(job.preferred_date);
      const jobDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return jobDate === todayStr || !['completed', 'cancelled'].includes(job.status);
    }
    return true;
  }) || [];

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number, status: string }) => {
      const { data } = await api.patch(`/orders/${id}/status`, { status });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders', 'assigned'] });
    }
  });

  if (!user) return null;

  return (
    <div className="min-h-screen bg-muted/10 pb-24">
      {/* Premium Header */}
      <header className="bg-card/80 backdrop-blur-md border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-primary rounded-2xl shadow-lg shadow-primary/20 rotate-3">
              <Wrench className="text-white" size={24} />
            </div>
            <div>
              <h1 className="font-black text-xl tracking-tighter leading-none uppercase">Technician <span className="text-primary italic">Pro</span></h1>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">EliteAutoCare Enterprise Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-5">
            {user.role === 'super_admin' && (
              <Link to="/admin" className="text-sm text-muted-foreground hover:text-foreground border border-border px-3 py-1.5 rounded-lg hover:bg-muted transition-colors flex items-center gap-1.5">
                <Shield size={14} /> Admin View
              </Link>
            )}
            <div className="hidden md:block text-right">
              <p className="text-sm font-black leading-none">{user.fullName}</p>
              <p className="text-[10px] text-primary font-black uppercase tracking-widest mt-1">{user.designation || 'Master Technician'}</p>
            </div>
            <div className="h-10 w-[1px] bg-border hidden md:block" />
            <button 
              onClick={() => { if(confirm('Are you sure you want to log out?')) logout(); }}
              className="p-3 hover:bg-red-50 text-muted-foreground hover:text-red-600 rounded-2xl transition-all cursor-pointer border border-transparent hover:border-red-100"
            >
              <AlertTriangle size={20} />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Welcome & Filter */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
          <div>
            <span className="text-xs font-black text-primary uppercase tracking-[0.2em] mb-2 block">Operational Status</span>
            <h2 className="text-4xl font-black tracking-tighter">Your Active Queue</h2>
            <p className="text-muted-foreground mt-2 font-medium max-w-md">Manage your assigned service orders, log part usage, and update job progress in real-time.</p>
          </div>
          <div className="flex bg-muted p-1 rounded-2xl w-full md:w-fit border border-border/50 shadow-inner">
            <button
              onClick={() => setFilter('today')}
              className={`px-6 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer ${filter === 'today' ? 'bg-card shadow-lg text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Today
            </button>
            <button
              onClick={() => setFilter('all')}
              className={`px-6 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer ${filter === 'all' ? 'bg-card shadow-lg text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              All Assignments
            </button>
          </div>
        </div>

        {/* Dynamic Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Active Jobs', val: jobs?.filter((j: any) => j.status === 'in_progress').length || 0, color: 'text-blue-600 bg-blue-500/10' },
            { label: 'Blocked', val: jobs?.filter((j: any) => j.status === 'awaiting_parts').length || 0, color: 'text-orange-600 bg-orange-500/10' },
            { label: 'Ready for Pickup', val: jobs?.filter((j: any) => j.status === 'ready').length || 0, color: 'text-emerald-600 bg-emerald-500/10' },
            { label: 'Remaining Today', val: jobs?.filter((j: any) => !['completed', 'cancelled'].includes(j.status)).length || 0, color: 'text-primary bg-primary/10' },
          ].map((s) => (
            <div key={s.label} className="bg-card border border-border rounded-3xl p-6 flex flex-col items-center text-center shadow-sm hover:shadow-md transition-all">
              <div className={`text-4xl font-black mb-1 ${s.color.split(' ')[0]}`}>{s.val}</div>
              <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Jobs Grid */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <Loader2 className="animate-spin text-primary" size={48} />
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Loading Assigned Jobs...</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="bg-card border-2 border-dashed border-border rounded-[2.5rem] p-24 text-center">
            <div className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={40} className="text-muted-foreground opacity-30" />
            </div>
            <h3 className="text-2xl font-black tracking-tight mb-2">No Active Assignments</h3>
            <p className="text-muted-foreground max-w-sm mx-auto">Either you've completed all tasks for today or the manager hasn't assigned any new jobs to you yet.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.map((job: any) => (
              <div key={job.id} className="group bg-card border border-border rounded-[2rem] p-6 hover:border-primary/40 hover:shadow-2xl transition-all relative overflow-hidden flex flex-col shadow-sm">
                <div className={`absolute top-0 left-0 w-full h-2 ${STATUS_COLORS[job.status]?.split(' ')[0] || 'bg-muted'}`} />

                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="font-black text-xl tracking-tight leading-tight group-hover:text-primary transition-colors">
                      {job.car_make || 'Vehicle'} {job.car_model || ''}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-mono font-bold bg-muted px-2 py-0.5 rounded text-muted-foreground uppercase">{job.car_plate || 'No Plate'}</span>
                      <span className="text-[10px] font-bold text-muted-foreground">· Job #{job.id}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border shadow-sm ${STATUS_COLORS[job.status] || ''}`}>
                    {STAGE_LABELS[job.status] || job.status}
                  </span>
                </div>

                <div className="space-y-4 mb-8 flex-1">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-muted rounded-xl flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                      <User size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none mb-1">Customer</p>
                      <p className="text-sm font-bold">{job.customer_name || 'Guest User'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-muted rounded-xl flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                      <Clock size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none mb-1">Estimated Slot</p>
                      <p className="text-sm font-bold text-primary">{job.preferred_time_slot?.slice(0, 5) || 'ASAP'}</p>
                    </div>
                  </div>
                  
                  {/* Visual Progress Dots */}
                  <div className="flex gap-1.5 mt-4">
                    {['pending', 'in_progress', 'inspection', 'quality_check', 'ready', 'completed'].map((s, idx) => {
                      const stages = ['pending', 'in_progress', 'inspection', 'quality_check', 'ready', 'completed'];
                      const currentIdx = stages.indexOf(job.status);
                      const isPast = idx < currentIdx;
                      const isCurrent = idx === currentIdx;
                      return (
                        <div 
                          key={s} 
                          className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${isPast ? 'bg-primary' : isCurrent ? 'bg-primary animate-pulse shadow-[0_0_10px_rgba(var(--primary),0.5)]' : 'bg-muted'}`} 
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-3 pt-6 border-t border-border mt-auto">
                    <button
                      onClick={() => setSelectedOrderId(job.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-muted hover:bg-muted/80 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
                    >
                      <Search size={14} /> Full Details
                    </button>
                    <button
                      disabled={['ready', 'completed'].includes(job.status) || updateStatusMutation.isPending}
                      onClick={() => {
                        const stages = ['pending', 'in_progress', 'inspection', 'quality_check', 'ready'];
                        const currentIdx = stages.indexOf(job.status);
                        const next = stages[currentIdx + 1] || 'ready';
                        updateStatusMutation.mutate({ id: job.id, status: next });
                      }}
                      className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer shadow-lg ${['ready', 'completed'].includes(job.status) ? 'bg-emerald-100 text-emerald-700' : 'bg-primary text-white hover:bg-primary/90 shadow-primary/20'}`}
                    >
                      {['ready', 'completed'].includes(job.status) ? <CheckCircle size={14} /> : <ArrowRight size={14} />}
                      {job.status === 'completed' ? 'Handed Over' : job.status === 'ready' ? 'Awaiting Manager' : 'Next Phase'}
                    </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedOrderId && <JobDetailModal orderId={selectedOrderId} onClose={() => setSelectedOrderId(null)} />}
    </div>
  );
}

function ArrowRight({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12"></line>
      <polyline points="12 5 19 12 12 19"></polyline>
    </svg>
  );
}

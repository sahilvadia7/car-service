import React, { useState, useEffect } from 'react';
import {
  Calendar, Clock, Car, Settings, CheckCircle, Loader2,
  Users, MapPin, Search, Plus, Filter, ArrowRight,
  ClipboardList, AlertCircle, Wrench, UserCheck, X as XIcon, Shield
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { useToastStore } from '../../stores/toastStore';

const STAGE_COLORS: Record<string, string> = {
  pending: 'bg-yellow-400', 
  in_progress: 'bg-blue-500', 
  inspection: 'bg-purple-500',
  awaiting_parts: 'bg-orange-400', 
  quality_check: 'bg-cyan-500', 
  ready: 'bg-green-500', 
  completed: 'bg-green-600',
};

// ── Check-in Modal ──────────────────────────────────────────
function CheckInModal({ booking, onClose }: { booking: any, onClose: () => void }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ bayId: '', technicianId: '', odometerIn: '', fuelLevel: '1/2', notes: '' });
  const [error, setError] = useState('');

  const { data: techs } = useQuery({
    queryKey: ['staff-techs', booking.workshop_location_id || 1],
    queryFn: async () => { const { data } = await api.get(`/staff/technicians?locationId=${booking.workshop_location_id || 1}`); return data; }
  });

  const { data: bays } = useQuery({
    queryKey: ['staff-bays', booking.workshop_location_id || 1],
    queryFn: async () => { const { data } = await api.get(`/staff/bays?locationId=${booking.workshop_location_id || 1}`); return data; }
  });

  const createOrderMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/orders', data);
      await api.patch(`/bookings/${booking.id}/status`, { status: 'checked_in' });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['location-orders'] });
      queryClient.invalidateQueries({ queryKey: ['staff-bays'] });
      onClose();
    }
  });

  const handleConfirm = () => {
    if (booking.last_odometer && parseInt(form.odometerIn) < booking.last_odometer) {
      setError(`Odometer cannot be lower than previous reading (${booking.last_odometer})`);
      return;
    }
    createOrderMutation.mutate({
      bookingId: booking.id,
      bayId: parseInt(form.bayId),
      assignedTechnicianId: parseInt(form.technicianId),
      odometerIn: parseInt(form.odometerIn) || 0,
      fuelLevel: form.fuelLevel,
      notes: form.notes
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg p-6 overflow-hidden flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">Vehicle Intake Check-in</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground cursor-pointer">
            <XIcon size={22} />
          </button>
        </div>

        <div className="bg-muted/30 rounded-xl p-4 mb-6">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Customer / Vehicle</p>
          <div className="flex justify-between items-center">
            <div>
              <p className="font-bold">{booking.customer_name}</p>
              <p className="text-sm text-muted-foreground">{booking.make} {booking.model} · {booking.license_plate}</p>
            </div>
            {booking.last_odometer && (
              <div className="text-right">
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Last Reading</p>
                <p className="text-sm font-bold text-primary">{booking.last_odometer} km</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase mb-1.5">Assign Bay</label>
              <select
                value={form.bayId}
                onChange={(e) => setForm({ ...form, bayId: e.target.value })}
                className="w-full p-2.5 bg-background border border-input rounded-xl text-sm focus:ring-2 focus:ring-primary"
              >
                <option value="">Select Bay</option>
                {bays?.map((b: any) => (
                  <option key={b.id} value={b.id} disabled={b.active_jobs > 0}>{b.name} {b.active_jobs > 0 ? '(Busy)' : ''}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase mb-1.5">Assign Technician</label>
              <select
                value={form.technicianId}
                onChange={(e) => setForm({ ...form, technicianId: e.target.value })}
                className="w-full p-2.5 bg-background border border-input rounded-xl text-sm focus:ring-2 focus:ring-primary"
              >
                <option value="">Select Tech</option>
                {techs?.map((t: any) => (
                  <option key={t.id} value={t.id}>{t.full_name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase mb-1.5">Odometer (IN)</label>
              <input
                type="number"
                value={form.odometerIn}
                onChange={(e) => { setForm({ ...form, odometerIn: e.target.value }); setError(''); }}
                placeholder="Current mileage"
                className={`w-full p-2.5 bg-background border rounded-xl text-sm focus:ring-2 focus:ring-primary ${error ? 'border-red-500' : 'border-input'}`}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase mb-1.5">Fuel Level</label>
              <select
                value={form.fuelLevel}
                onChange={(e) => setForm({ ...form, fuelLevel: e.target.value })}
                className="w-full p-2.5 bg-background border border-input rounded-xl text-sm focus:ring-2 focus:ring-primary"
              >
                <option value="Empty">Empty</option>
                <option value="1/4">1/4 Tank</option>
                <option value="1/2">1/2 Tank</option>
                <option value="3/4">3/4 Tank</option>
                <option value="Full">Full Tank</option>
              </select>
            </div>
          </div>

          {error && <p className="text-[10px] font-bold text-red-500 flex items-center gap-1"><AlertCircle size={12} /> {error}</p>}

          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase mb-1.5">Receptionist Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Complaints or special instructions..."
              className="w-full p-2.5 bg-background border border-input rounded-xl text-sm focus:ring-2 focus:ring-primary h-20 resize-none"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-3 border border-border rounded-xl text-sm font-bold hover:bg-muted cursor-pointer transition-colors">Cancel</button>
          <button
            disabled={createOrderMutation.isPending || !form.bayId || !form.technicianId || !form.odometerIn}
            onClick={handleConfirm}
            className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 transition-all"
          >
            {createOrderMutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <UserCheck size={18} />}
            Confirm Check-in
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Walk-in Modal ───────────────────────────────────────────
function WalkInModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    customerName: '', customerEmail: '', customerPhone: '',
    make: '', model: '', year: '', licensePlate: '', notes: ''
  });

  const user = useAuthStore((s) => s.user);

  const walkInMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/bookings/guest', { ...data, locationId: user?.workshopLocationId || 1 });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      onClose();
    }
  });

  const handle = (f: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [f]: e.target.value }));

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">New Walk-in Customer</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground cursor-pointer"><XIcon size={22} /></button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2"><label className="block text-xs font-bold text-muted-foreground mb-1 uppercase">Customer Name</label>
            <input value={form.customerName} onChange={handle('customerName')} className="w-full p-2.5 bg-background border border-input rounded-xl text-sm" placeholder="John Doe" />
          </div>
          <div><label className="block text-xs font-bold text-muted-foreground mb-1 uppercase">Email</label>
            <input value={form.customerEmail} onChange={handle('customerEmail')} className="w-full p-2.5 bg-background border border-input rounded-xl text-sm" placeholder="john@example.com" />
          </div>
          <div><label className="block text-xs font-bold text-muted-foreground mb-1 uppercase">Phone</label>
            <input value={form.customerPhone} onChange={handle('customerPhone')} className="w-full p-2.5 bg-background border border-input rounded-xl text-sm" placeholder="+91..." />
          </div>
          <div className="col-span-2 grid grid-cols-4 gap-3">
            <div className="col-span-2"><label className="block text-xs font-bold text-muted-foreground mb-1 uppercase">Make</label>
              <input value={form.make} onChange={handle('make')} className="w-full p-2.5 bg-background border border-input rounded-xl text-sm" placeholder="Toyota" />
            </div>
            <div><label className="block text-xs font-bold text-muted-foreground mb-1 uppercase">Model</label>
              <input value={form.model} onChange={handle('model')} className="w-full p-2.5 bg-background border border-input rounded-xl text-sm" placeholder="Supra" />
            </div>
            <div><label className="block text-xs font-bold text-muted-foreground mb-1 uppercase">Year</label>
              <input value={form.year} type="number" onChange={handle('year')} className="w-full p-2.5 bg-background border border-input rounded-xl text-sm" placeholder="2020" />
            </div>
          </div>
          <div className="col-span-2"><label className="block text-xs font-bold text-muted-foreground mb-1 uppercase">License Plate</label>
            <input value={form.licensePlate} onChange={handle('licensePlate')} className="w-full p-2.5 bg-background border border-input rounded-xl text-sm" placeholder="GJ-01..." />
          </div>
          <div className="col-span-2"><label className="block text-xs font-bold text-muted-foreground mb-1 uppercase">Notes</label>
            <textarea value={form.notes} onChange={handle('notes')} className="w-full p-2.5 bg-background border border-input rounded-xl text-sm h-20 resize-none" placeholder="Service requests..." />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-3 border border-border rounded-xl text-sm font-bold cursor-pointer">Cancel</button>
          <button
            onClick={() => {
              if (!form.customerName || !form.customerEmail || !form.make || !form.model || !form.licensePlate) {
                useToastStore.getState().addToast('Please fill in all required fields.', 'error');
                return;
              }
              walkInMutation.mutate(form);
            }}
            disabled={walkInMutation.isPending}
            className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            {walkInMutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
            Create Booking
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Dashboard ─────────────────────────────────────────────
export default function ReceptionistDashboard() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const [activeTab, setActiveTab] = useState<'bookings' | 'workshop'>('bookings');
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [showWalkIn, setShowWalkIn] = useState(false);

  const locId = user?.workshopLocationId || 1;

  const { data: bookings, isLoading: bLoading } = useQuery({
    queryKey: ['bookings', 'location', locId],
    queryFn: async () => { const { data } = await api.get(`/bookings/location?locationId=${locId}`); return data; },
    enabled: !!user && !!locId
  });

  const dToday = new Date();
  const todayStr = `${dToday.getFullYear()}-${String(dToday.getMonth() + 1).padStart(2, '0')}-${String(dToday.getDate()).padStart(2, '0')}`;
  const todaysBookings = bookings?.filter((b: any) => {
    if (!b.preferred_date) return false;
    const d = new Date(b.preferred_date);
    const bDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return bDate === todayStr;
  }) || [];

  const { data: orders, isLoading: oLoading } = useQuery({
    queryKey: ['orders', 'location', locId],
    queryFn: async () => { const { data } = await api.get(`/orders/location?locationId=${locId}`); return data; },
    enabled: !!user && !!locId
  });

  const { data: bays, isLoading: baysLoading } = useQuery({
    queryKey: ['staff-bays', locId],
    queryFn: async () => { const { data } = await api.get(`/staff/bays?locationId=${locId}`); return data; },
    enabled: !!user && !!locId
  });

  useEffect(() => {
    if (!locId) return;
    const socket = io(import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:5050', { withCredentials: true });
    socket.emit('join_room', `location_${locId}`);
    socket.on('orders_updated', () => {
      queryClient.invalidateQueries({ queryKey: ['orders', 'location', locId] });
      queryClient.invalidateQueries({ queryKey: ['bookings', 'location', locId] });
      queryClient.invalidateQueries({ queryKey: ['staff-bays', locId] });
    });
    return () => { socket.disconnect(); };
  }, [queryClient, locId]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <ClipboardList className="text-primary" />
            <h1 className="font-extrabold text-lg tracking-tight">FrontDesk <span className="text-primary">Pro</span></h1>
          </div>
          <div className="flex items-center gap-4">
            {user.role === 'super_admin' && (
              <Link to="/admin" className="text-sm text-muted-foreground hover:text-foreground border border-border px-3 py-1.5 rounded-lg hover:bg-muted transition-colors flex items-center gap-1.5">
                <Shield size={14} /> Admin View
              </Link>
            )}
            {(user.role === 'super_admin' || user.role === 'manager') && (
              <Link to="/manager" className="text-sm text-muted-foreground hover:text-foreground border border-border px-3 py-1.5 rounded-lg hover:bg-muted transition-colors flex items-center gap-1.5">
                <ClipboardList size={14} /> Manager Hub
              </Link>
            )}
            <button
              onClick={() => setShowWalkIn(true)}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-bold shadow hover:bg-primary/90 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus size={16} /> New Walk-in
            </button>
            <div className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold border border-primary/20">
              {user.fullName?.charAt(0)}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Visual Bay Map (Grid) */}
        <div className="mb-10">
          <div className="flex justify-between items-end mb-4">
            <div>
              <h2 className="text-xl font-black tracking-tight">Workshop Bay Map</h2>
              <p className="text-xs text-muted-foreground">Live visualization of workshop floor utilization.</p>
            </div>
            <div className="flex gap-4 text-[10px] font-bold uppercase tracking-widest">
              <span className="flex items-center gap-1.5 text-green-600"><span className="w-2 h-2 rounded-full bg-green-500" /> Free</span>
              <span className="flex items-center gap-1.5 text-blue-600"><span className="w-2 h-2 rounded-full bg-blue-500" /> Busy</span>
              <span className="flex items-center gap-1.5 text-red-600"><span className="w-2 h-2 rounded-full bg-red-500" /> Alert</span>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {bays?.map((bay: any) => {
              const activeOrder = orders?.find((o: any) => o.bay_id === bay.id && !['completed', 'cancelled'].includes(o.status));
              return (
                <div key={bay.id} className={`border-2 rounded-2xl p-3 flex flex-col items-center justify-center gap-2 transition-all shadow-sm ${activeOrder ? 'border-blue-200 bg-blue-50' : 'border-green-100 bg-green-50/30'}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${activeOrder ? 'bg-blue-500 text-white shadow-lg' : 'bg-green-500 text-white'}`}>
                    <Wrench size={16} />
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-black uppercase leading-none mb-1">{bay.name}</p>
                    {activeOrder ? (
                      <p className="text-[9px] font-bold text-blue-700 truncate w-20">{activeOrder.car_make}</p>
                    ) : (
                      <p className="text-[9px] font-bold text-green-700">Available</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: <Calendar size={20} />, label: "Today's Bookings", val: todaysBookings.length, color: 'text-primary' },
            { icon: <Clock size={20} />, label: 'Awaiting Check-in', val: todaysBookings.filter((b: any) => b.status === 'confirmed').length, color: 'text-yellow-600' },
            { icon: <Wrench size={20} />, label: 'Cars in Workshop', val: orders?.filter((o: any) => !['completed', 'cancelled'].includes(o.status)).length || 0, color: 'text-blue-600' },
            { icon: <CheckCircle size={20} />, label: 'Ready for Pickup', val: orders?.filter((o: any) => o.status === 'ready').length || 0, color: 'text-green-600' },
          ].map((s) => (
            <div key={s.label} className="bg-card border border-border rounded-2xl p-5 flex items-center gap-4 shadow-sm">
              <div className={`p-3 rounded-xl bg-muted/50 ${s.color}`}>{s.icon}</div>
              <div>
                <div className="text-2xl font-black">{s.val}</div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex bg-muted rounded-xl p-1 w-full max-w-md mb-8">
          <button
            onClick={() => setActiveTab('bookings')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold rounded-lg transition-all cursor-pointer ${activeTab === 'bookings' ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <Calendar size={16} /> Appointments
          </button>
          <button
            onClick={() => setActiveTab('workshop')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold rounded-lg transition-all cursor-pointer ${activeTab === 'workshop' ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <Settings size={16} /> Workshop Live
          </button>
        </div>

        {activeTab === 'bookings' ? (
          <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50 text-muted-foreground font-semibold">
                    <th className="px-6 py-4 text-left">Customer / Vehicle</th>
                    <th className="px-6 py-4 text-left">Time Slot</th>
                    <th className="px-6 py-4 text-left">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {bLoading ? (
                    <tr><td colSpan={4} className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-primary" /></td></tr>
                  ) : bookings?.filter((b: any) => !['completed', 'cancelled'].includes(b.status)).length === 0 ? (
                    <tr><td colSpan={4} className="py-20 text-center text-muted-foreground">No active appointments for today.</td></tr>
                  ) : (
                    bookings?.filter((b: any) => !['completed', 'cancelled'].includes(b.status)).map((b: any) => (
                      <tr key={b.id} className="hover:bg-muted/30 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center text-muted-foreground"><Car size={20} /></div>
                            <div>
                              <p className="font-bold text-foreground">{b.customer_name}</p>
                              <p className="text-xs text-muted-foreground">{b.make} {b.model} · {b.license_plate}</p>
                            </div>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-3 items-center">
                            <div className="w-12 h-12 bg-card border-2 border-dashed border-border rounded-xl flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-all cursor-pointer group relative overflow-hidden">
                              <Plus size={16} className="group-hover:scale-110 transition-transform" />
                              <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={() => useToastStore.getState().addToast('Photo upload simulated.', 'info')} />
                            </div>
                            <div className="flex gap-2">
                              {/* Mock Photos */}
                              <div className="w-12 h-12 bg-muted rounded-xl border border-border overflow-hidden group relative">
                                <img src="https://images.unsplash.com/photo-1487754164641-a39f695ca29c?auto=format&fit=crop&q=80&w=100" className="w-full h-full object-cover opacity-80" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[8px] font-bold">Front</div>
                              </div>
                              <div className="w-12 h-12 bg-muted rounded-xl border border-border overflow-hidden group relative">
                                <img src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80&w=100" className="w-full h-full object-cover opacity-80" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[8px] font-bold">Dash</div>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-semibold text-primary">
                          {b.preferred_time_slot?.slice(0, 5)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border ${b.status === 'confirmed' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-muted text-muted-foreground'}`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => setSelectedBooking(b)}
                            disabled={b.status === 'checked_in'}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${b.status === 'checked_in' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-md'}`}
                          >
                            {b.status === 'checked_in' ? 'In Workshop' : 'Check-in'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {oLoading ? (
              <div className="col-span-full py-20 text-center"><Loader2 className="animate-spin mx-auto text-primary" /></div>
            ) : orders?.length === 0 ? (
              <div className="col-span-full py-20 text-center text-muted-foreground">No active jobs in workshop.</div>
            ) : (
              orders?.filter((o: any) => !['completed', 'cancelled'].includes(o.status)).map((o: any) => (
                <div key={o.id} className="bg-card border border-border rounded-2xl p-5 hover:border-primary/40 hover:shadow-lg transition-all flex flex-col relative overflow-hidden">
                  <div className={`absolute top-0 left-0 w-full h-1.5 ${STAGE_COLORS[o.status] || 'bg-muted'}`} />
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-bold">{o.car_make} {o.car_model}</h4>
                      <p className="text-[10px] font-mono text-muted-foreground uppercase">{o.car_plate} · Job #{o.id}</p>
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md bg-muted border border-border`}>
                      {o.status?.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="space-y-2 mb-6 flex-1">
                    <div className="flex items-center gap-2 text-xs">
                      <Users size={14} className="text-muted-foreground" />
                      <span className="font-medium">{o.customer_name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <Wrench size={14} className="text-muted-foreground" />
                      <span className="text-muted-foreground">Tech: <strong>{o.technician_name}</strong></span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {selectedBooking && <CheckInModal booking={selectedBooking} onClose={() => setSelectedBooking(null)} />}
      {showWalkIn && <WalkInModal onClose={() => setShowWalkIn(false)} />}
    </div>
  );
}

import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft, Car, Wrench, Calendar, IndianRupee, User,
  CheckCircle, Clock, Loader2, FileText, ChevronDown, ChevronUp,
  MapPin, AlertCircle, Fuel, Palette, Settings, CalendarClock
} from 'lucide-react';
import api from '../../lib/api';

const STAGE_LABELS: Record<string, string> = {
  pending: 'Received', in_progress: 'In Progress', inspection: 'Inspection',
  awaiting_parts: 'Awaiting Parts', quality_check: 'Quality Check',
  ready: 'Ready for Pickup', completed: 'Completed', cancelled: 'Cancelled',
};

const STATUS_STYLES: Record<string, string> = {
  completed: 'bg-green-100 text-green-700',
  in_progress: 'bg-blue-100 text-blue-700',
  ready: 'bg-emerald-100 text-emerald-700',
  pending: 'bg-yellow-100 text-yellow-700',
  inspection: 'bg-purple-100 text-purple-700',
  awaiting_parts: 'bg-orange-100 text-orange-700',
  quality_check: 'bg-cyan-100 text-cyan-700',
  cancelled: 'bg-red-100 text-red-700',
};

const ORDER_STAGES = ['pending', 'in_progress', 'inspection', 'awaiting_parts', 'quality_check', 'ready', 'completed'];

function ProgressBar({ status }: { status: string }) {
  const idx = ORDER_STAGES.indexOf(status);
  const pct = Math.round(((idx + 1) / ORDER_STAGES.length) * 100);
  return (
    <div className="mt-3">
      <div className="flex justify-between text-xs mb-1.5">
        <span className="text-muted-foreground font-medium">Service Progress</span>
        <span className="font-bold text-primary">{pct}%</span>
      </div>
      <div className="w-full bg-muted h-2 rounded-full">
        <div className="h-2 rounded-full bg-primary transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>
      <p className="text-xs text-primary font-semibold mt-1.5">{STAGE_LABELS[status] || status}</p>
    </div>
  );
}

function OrderCard({ order }: { order: any }) {
  const [expanded, setExpanded] = useState(false);
  const isActive = !['completed', 'cancelled'].includes(order.status);

  return (
    <div className={`border rounded-xl overflow-hidden transition-all ${isActive ? 'border-primary/40 bg-primary/3' : 'border-border bg-card'}`}>
      {/* Header */}
      <button onClick={() => setExpanded(!expanded)} className="w-full text-left p-5 cursor-pointer">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-lg flex-shrink-0 ${isActive ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
              <Wrench size={16} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-sm">Service Order #{order.id}</span>
                {isActive && <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse inline-block" />}
              </div>
              <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                {order.location_name && <span className="flex items-center gap-1"><MapPin size={11} />{order.location_name}</span>}
                {order.preferred_time_slot && (
                  <span className="flex items-center gap-1 text-primary font-medium">
                    <Clock size={11} />
                    Slot: {new Date(order.preferred_date).toLocaleDateString()} at {order.preferred_time_slot.slice(0, 5)}
                  </span>
                )}
                {order.technician_name && <span className="flex items-center gap-1"><User size={11} />{order.technician_name}</span>}
                {order.started_at && <span className="flex items-center gap-1"><Calendar size={11} />{new Date(order.started_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>}
                {order.completed_at && <span className="flex items-center gap-1 text-green-600"><CheckCircle size={11} />Done: {new Date(order.completed_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>}
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 flex-shrink-0">
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${STATUS_STYLES[order.status] || 'bg-gray-100 text-gray-700'}`}>
              {STAGE_LABELS[order.status] || order.status}
            </span>
            <span className="font-bold text-sm text-primary">₹{order.total.toFixed(2)}</span>
            {expanded ? <ChevronUp size={14} className="text-muted-foreground" /> : <ChevronDown size={14} className="text-muted-foreground" />}
          </div>
        </div>

        {/* Progress bar for active orders */}
        {isActive && <ProgressBar status={order.status} />}
      </button>

      {/* Expanded Detail */}
      {expanded && (
        <div className="border-t border-border px-5 pb-5 space-y-5">
          {/* Services */}
          {order.services.length > 0 && (
            <div className="pt-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Services Performed</h4>
              <div className="space-y-2">
                {order.services.map((s: any, i: number) => (
                  <div key={i} className="flex justify-between items-start py-2 border-b border-border/50 last:border-0">
                    <div>
                      <p className="font-medium text-sm">{s.service_name}</p>
                      {s.technician_notes && <p className="text-xs text-muted-foreground mt-0.5 italic">Note: {s.technician_notes}</p>}
                    </div>
                    <span className="text-sm font-semibold">₹{parseFloat(s.final_price || 0).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Parts */}
          {order.parts.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Parts Replaced</h4>
              <div className="space-y-2">
                {order.parts.map((p: any, i: number) => (
                  <div key={i} className="flex justify-between items-center py-2 border-b border-border/50 last:border-0">
                    <div>
                      <p className="font-medium text-sm">{p.part_name}</p>
                      <p className="text-xs text-muted-foreground">Qty: {p.quantity}</p>
                    </div>
                    <span className="text-sm font-semibold">₹{parseFloat(p.final_price || 0).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Total */}
          {(order.services.length > 0 || order.parts.length > 0) && (
            <div className="bg-primary/5 rounded-lg p-3 flex justify-between items-center">
              <span className="font-bold text-sm">Order Total</span>
              <span className="font-extrabold text-primary">₹{order.total.toFixed(2)}</span>
            </div>
          )}

          {/* Notes */}
          {order.notes && (
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="text-xs font-semibold text-muted-foreground mb-1">Workshop Notes</p>
              <p className="text-sm">{order.notes}</p>
            </div>
          )}

          {/* Book again */}
          {order.status === 'completed' && (
            <Link to="/book" className="block w-full text-center py-2.5 border-2 border-primary/30 text-primary rounded-lg text-sm font-semibold hover:bg-primary hover:text-primary-foreground transition-all">
              Book Similar Service
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export default function VehicleDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['vehicle-detail', id],
    queryFn: async () => { const { data } = await api.get(`/customers/vehicles/${id}`); return data; },
    enabled: !!id,
  });

  const { data: bookings } = useQuery({
    queryKey: ['customer-bookings'],
    queryFn: async () => { const { data } = await api.get('/bookings/me'); return data; },
  });

  // Bookings for this vehicle that haven't been checked in yet (no service_order exists for them yet,
  // so they wouldn't otherwise show up anywhere on this page).
  const upcomingBookings = bookings?.filter((b: any) =>
    String(b.vehicle_id) === id && ['pending', 'confirmed', 'rescheduled'].includes(b.status)
  ) || [];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        <AlertCircle size={40} className="text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold mb-2">Vehicle not found</h2>
        <Link to="/dashboard" className="text-primary hover:underline text-sm">← Back to Dashboard</Link>
      </div>
    );
  }

  const { vehicle, orders, totalSpent, totalServices, activeOrder } = data;

  const lastService = orders.find((o: any) => o.status === 'completed');
  const lastServiceDate = lastService?.completed_at
    ? new Date(lastService.completed_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })
    : null;

  // Estimate next service (6 months from last)
  const nextServiceDate = lastService?.completed_at
    ? new Date(new Date(lastService.completed_at).setMonth(new Date(lastService.completed_at).getMonth() + 6))
        .toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })
    : null;

  const daysUntilNextService = lastService?.completed_at
    ? Math.ceil((new Date(lastService.completed_at).getTime() + 6 * 30 * 24 * 60 * 60 * 1000 - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  const servicesDue = daysUntilNextService !== null && daysUntilNextService <= 30;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-20">
      {/* Back */}
      <button onClick={() => navigate('/dashboard')} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 cursor-pointer transition-colors">
        <ArrowLeft size={15} /> Back to Dashboard
      </button>

      {/* Vehicle Hero Card */}
      <div className="bg-card border border-border rounded-2xl p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-start gap-5">
          {/* Icon */}
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center flex-shrink-0">
            <Car size={30} />
          </div>

          {/* Core Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight">
                  {vehicle.make} {vehicle.model}
                </h1>
                <p className="text-muted-foreground">{vehicle.year} · {vehicle.license_plate}</p>
              </div>
              <Link to="/book" state={{ vehicleId: vehicle.id }}
                className="px-4 py-2 bg-primary text-primary-foreground text-sm font-bold rounded-xl hover:bg-primary/90 transition-colors">
                Book Service
              </Link>
            </div>

            {/* Specs grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
              {[
                { icon: <Fuel size={14} />, label: 'Fuel', val: vehicle.fuel_type || 'Petrol' },
                { icon: <Palette size={14} />, label: 'Color', val: vehicle.color || '—' },
                { icon: <Settings size={14} />, label: 'Transmission', val: vehicle.transmission || '—' },
                { icon: <FileText size={14} />, label: 'VIN', val: vehicle.vin ? vehicle.vin.slice(0, 8) + '…' : '—' },
              ].map((spec) => (
                <div key={spec.label} className="bg-muted/40 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 text-muted-foreground mb-1">{spec.icon}<span className="text-xs font-medium">{spec.label}</span></div>
                  <div className="font-semibold text-sm capitalize">{spec.val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Bookings for this vehicle */}
      {upcomingBookings.length > 0 && (
        <div className="mb-6 space-y-3">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">Upcoming Bookings</h2>
          {upcomingBookings.map((b: any) => (
            <div key={b.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 text-primary rounded-lg flex-shrink-0">
                  <CalendarClock size={16} />
                </div>
                <div>
                  <p className="font-semibold text-sm">
                    {new Date(b.preferred_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} · {String(b.preferred_time_slot).slice(0, 5)}
                  </p>
                  <p className="text-xs text-muted-foreground">{b.location_name}</p>
                </div>
              </div>
              <span className="text-xs px-3 py-1 rounded-full font-semibold capitalize bg-yellow-100 text-yellow-800">{b.status}</span>
            </div>
          ))}
        </div>
      )}

      {/* Service Alerts */}
      {servicesDue && (
        <div className="bg-orange-50 border border-orange-200 text-orange-800 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">Service Due Soon</p>
            <p className="text-xs mt-0.5">Your next scheduled service is in <strong>{Math.max(0, daysUntilNextService!)} days</strong>. Book now to maintain your warranty.</p>
          </div>
          <Link to="/book" className="ml-auto flex-shrink-0 text-xs font-bold text-orange-700 hover:underline">Book →</Link>
        </div>
      )}

      {activeOrder && (
        <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-xl p-4 mb-6 flex items-start gap-3">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse mt-1.5 flex-shrink-0" />
          <div>
            <p className="font-semibold text-sm">This vehicle is currently in service</p>
            <p className="text-xs mt-0.5">Order #{activeOrder.id} — Status: <strong>{STAGE_LABELS[activeOrder.status]}</strong></p>
          </div>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { icon: <Wrench size={18} className="text-primary" />, label: 'Total Services', val: totalServices },
          { icon: <IndianRupee size={18} className="text-green-500" />, label: 'Total Spent', val: `₹${parseFloat(totalSpent || 0).toFixed(0)}` },
          { icon: <Calendar size={18} className="text-blue-500" />, label: 'Last Service', val: lastServiceDate || 'Never' },
          { icon: <Clock size={18} className="text-orange-400" />, label: 'Next Service', val: nextServiceDate || 'Book now' },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <div className="mb-2">{s.icon}</div>
            <div className="font-bold text-base truncate" title={String(s.val)}>{s.val}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Service History */}
      <div>
        <h2 className="text-lg font-bold mb-4">Service History</h2>
        {orders.length === 0 ? (
          <div className="bg-card border-2 border-dashed border-border rounded-2xl p-10 text-center">
            <Wrench size={36} className="text-muted-foreground mx-auto mb-3 opacity-30" />
            <p className="text-muted-foreground">No service records yet.</p>
            <Link to="/book" className="mt-3 inline-block text-primary text-sm font-semibold hover:underline">Book your first service →</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order: any) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

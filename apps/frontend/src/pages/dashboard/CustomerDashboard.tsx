import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, Link } from 'react-router-dom';
import {
  User, Car, Clock, CheckCircle, Wrench, AlertCircle,
  PlusCircle, FileText, ArrowRight, Loader2, X, ChevronDown, Printer, CalendarClock, MapPin, CreditCard
} from 'lucide-react';
import api from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';

// ── Progress Bar ──────────────────────────────────────────────
const ORDER_STAGES = ['pending', 'in_progress', 'inspection', 'awaiting_parts', 'quality_check', 'ready', 'completed'];
const STAGE_LABELS: Record<string, string> = {
  pending: 'Received', in_progress: 'In Progress', inspection: 'Inspection',
  awaiting_parts: 'Awaiting Parts', quality_check: 'Quality Check', ready: 'Ready', completed: 'Done',
};
const STAGE_COLORS: Record<string, string> = {
  pending: 'bg-yellow-400', in_progress: 'bg-blue-500', inspection: 'bg-purple-500',
  awaiting_parts: 'bg-orange-400', quality_check: 'bg-cyan-500', ready: 'bg-green-500', completed: 'bg-green-600',
};

const BOOKING_STATUS_STYLES: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  checked_in: 'bg-cyan-100 text-cyan-800',
  rescheduled: 'bg-orange-100 text-orange-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

function ServiceProgressBar({ status }: { status: string }) {
  const currentIndex = ORDER_STAGES.indexOf(status);
  const progress = Math.round(((currentIndex + 1) / ORDER_STAGES.length) * 100);

  return (
    <div className="mt-4">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium">Service Progress</span>
        <span className="text-sm font-bold text-primary">{progress}%</span>
      </div>
      <div className="w-full bg-muted rounded-full h-2.5 mb-4">
        <div
          className={`h-2.5 rounded-full transition-all duration-700 ${STAGE_COLORS[status] || 'bg-primary'}`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="hidden sm:flex justify-between">
        {ORDER_STAGES.map((stage, i) => (
          <div key={stage} className="flex flex-col items-center">
            <div className={`w-3 h-3 rounded-full border-2 ${i <= currentIndex ? `${STAGE_COLORS[status]} border-transparent` : 'border-border bg-background'}`} />
            <span className={`text-[10px] mt-1 ${i === currentIndex ? 'text-primary font-semibold' : 'text-muted-foreground'}`}>
              {STAGE_LABELS[stage]}
            </span>
          </div>
        ))}
      </div>
      <div className="sm:hidden mt-1">
        <span className="text-sm text-primary font-semibold">{STAGE_LABELS[status]}</span>
      </div>
    </div>
  );
}

// ── Add Vehicle Modal ──────────────────────────────────────────
function AddVehicleModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ make: '', model: '', year: '', licensePlate: '', fuelType: 'petrol', color: '' });

  const addMutation = useMutation({
    mutationFn: async (data: any) => {
      const { data: res } = await api.post('/customers/vehicles', { ...data, year: parseInt(data.year, 10) });
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer-vehicles'] });
      onClose();
    },
  });

  const handle = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">Add New Vehicle</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground cursor-pointer"><X size={22} /></button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Make', field: 'make', placeholder: 'Toyota' },
            { label: 'Model', field: 'model', placeholder: 'Camry' },
            { label: 'Year', field: 'year', placeholder: '2020' },
            { label: 'License Plate', field: 'licensePlate', placeholder: 'ABC-1234' },
            { label: 'Color', field: 'color', placeholder: 'Silver' },
          ].map(({ label, field, placeholder }) => (
            <div key={field}>
              <label className="block text-sm font-medium mb-1">{label}</label>
              <input value={(form as any)[field]} onChange={handle(field)} placeholder={placeholder}
                className="w-full p-2.5 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm" />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium mb-1">Fuel Type</label>
            <select value={form.fuelType} onChange={handle('fuelType')}
              className="w-full p-2.5 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm">
              {['petrol', 'diesel', 'electric', 'hybrid', 'cng'].map((f) => (
                <option key={f} value={f}>{f.charAt(0).toUpperCase() + f.slice(1)}</option>
              ))}
            </select>
          </div>
        </div>
        {addMutation.isError && (
          <p className="text-red-500 text-sm mt-3">{(addMutation.error as any)?.response?.data?.message || 'Failed to add vehicle.'}</p>
        )}
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 border border-border rounded-lg text-sm font-medium hover:bg-muted cursor-pointer">Cancel</button>
          <button
            disabled={addMutation.isPending}
            onClick={() => addMutation.mutate(form)}
            className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:bg-primary/90 disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
          >
            {addMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : null}
            Add Vehicle
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Bill / Invoice Modal ──────────────────────────────────────
function BillModal({ orderId, onClose }: { orderId: number; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [showPayConfirm, setShowPayConfirm] = useState(false);

  const { data: order, isLoading } = useQuery({
    queryKey: ['order-details', orderId],
    queryFn: async () => { const { data } = await api.get(`/customers/orders/${orderId}`); return data; },
  });

  const payMutation = useMutation({
    mutationFn: async () => { const { data } = await api.patch(`/customers/orders/${orderId}/pay`); return data; },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order-details', orderId] });
      queryClient.invalidateQueries({ queryKey: ['customer-history'] });
      setShowPayConfirm(false);
    },
  });

  const fmt = (val: any) => `₹${parseFloat(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const servicesSubtotal = order?.services?.reduce((s: number, x: any) => s + parseFloat(x.final_price || 0), 0) || 0;
  const partsSubtotal    = order?.parts?.reduce((s: number, x: any) => s + parseFloat(x.final_price || 0), 0) || 0;
  const labourCharge     = parseFloat(order?.labour_charge || 0);
  const subtotal         = servicesSubtotal + partsSubtotal + labourCharge;
  const cgst             = subtotal * 0.09;
  const sgst             = subtotal * 0.09;
  const grandTotal       = subtotal + cgst + sgst;

  const invoiceNo = `INV-${String(orderId).padStart(6, '0')}`;
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

  const handlePrint = () => {
    const printContents = document.getElementById('invoice-printable')?.innerHTML;
    if (!printContents) return;
    const win = window.open('', '_blank', 'width=900,height=1200');
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8"/>
        <title>Invoice ${invoiceNo}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; color: #111; background: #fff; }
          .invoice-wrap { max-width: 800px; margin: 0 auto; padding: 40px; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #e60023; padding-bottom: 20px; margin-bottom: 24px; }
          .brand-name { font-size: 28px; font-weight: 900; letter-spacing: -1px; color: #e60023; }
          .brand-sub { font-size: 11px; color: #666; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; margin-top: 2px; }
          .invoice-meta { text-align: right; }
          .invoice-meta h2 { font-size: 22px; font-weight: 800; color: #222; }
          .invoice-meta p { font-size: 11px; color: #555; margin-top: 2px; }
          .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
          .info-box { background: #f9f9f9; border: 1px solid #eee; border-radius: 8px; padding: 14px; }
          .info-box h4 { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #888; margin-bottom: 8px; }
          .info-box p { font-size: 12px; color: #222; line-height: 1.7; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
          thead { background: #222; color: #fff; }
          thead th { padding: 10px 12px; text-align: left; font-size: 11px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; }
          thead th:last-child { text-align: right; }
          tbody tr { border-bottom: 1px solid #f0f0f0; }
          tbody tr:nth-child(even) { background: #fafafa; }
          tbody td { padding: 10px 12px; font-size: 12px; color: #333; vertical-align: top; }
          tbody td:last-child { text-align: right; font-weight: 600; }
          .section-label { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #e60023; padding: 8px 0 4px; }
          .totals-box { margin-left: auto; width: 320px; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; }
          .totals-row { display: flex; justify-content: space-between; padding: 8px 16px; font-size: 12px; }
          .totals-row.bold { font-weight: 700; }
          .totals-row.grand { background: #e60023; color: #fff; font-size: 15px; font-weight: 900; padding: 12px 16px; }
          .totals-row.tax { background: #f9f9f9; font-size: 11px; color: #666; }
          .footer { margin-top: 40px; border-top: 1px solid #eee; padding-top: 16px; display: flex; justify-content: space-between; font-size: 10px; color: #999; }
          .note { font-style: italic; margin-bottom: 4px; }
          @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
        </style>
      </head>
      <body>
        <div class="invoice-wrap">
          ${printContents}
        </div>
      </body>
      </html>
    `);
    win.document.close();
    setTimeout(() => { win.focus(); win.print(); }, 600);
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 border border-border rounded-2xl shadow-2xl w-full max-w-3xl my-4 overflow-hidden">

        {/* Modal Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl"><FileText size={20} className="text-primary" /></div>
            <div>
              <h3 className="font-bold text-lg">Service Invoice</h3>
              {order && <p className="text-muted-foreground text-xs">{invoiceNo} · {order.location_name}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {order && order.payment_status === 'paid' && (
              <span className="flex items-center gap-1.5 px-3 py-2 bg-green-100 text-green-700 rounded-xl text-sm font-bold">
                <CheckCircle size={16} /> Paid
              </span>
            )}
            {order && order.payment_status !== 'paid' && (
              <button
                onClick={() => setShowPayConfirm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-bold hover:bg-green-700 transition-colors cursor-pointer shadow-md"
              >
                <CreditCard size={16} /> Pay Now
              </button>
            )}
            {order && (
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors cursor-pointer shadow-md"
              >
                <Printer size={16} /> Download / Print PDF
              </button>
            )}
            <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl text-muted-foreground hover:text-foreground cursor-pointer transition-colors"><X size={20} /></button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" size={36} /></div>
        ) : (
          <div className="overflow-y-auto max-h-[80vh] p-6">

            {/* Printable Invoice Content */}
            <div id="invoice-printable">

              {/* Header */}
              <div className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '3px solid #e60023', paddingBottom: '20px', marginBottom: '24px' }}>
                <div>
                  <div className="brand-name" style={{ fontSize: '26px', fontWeight: 900, letterSpacing: '-1px', color: '#e60023' }}>EliteAutoCare</div>
                  <div className="brand-sub" style={{ fontSize: '10px', color: '#666', fontWeight: 600, letterSpacing: '2px', textTransform: 'uppercase', marginTop: '4px' }}>Automotive Service Network</div>
                  <p style={{ fontSize: '11px', color: '#777', marginTop: '6px', lineHeight: '1.6' }}>
                    {order?.location_name || 'Service Center'}<br />
                    GST No: 24AADFC2230M1ZB
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '22px', fontWeight: 800, color: '#222' }}>TAX INVOICE</div>
                  <p style={{ fontSize: '12px', color: '#555', marginTop: '4px' }}>Invoice No: <strong>{invoiceNo}</strong></p>
                  <p style={{ fontSize: '12px', color: '#555' }}>Date: <strong>{today}</strong></p>
                  <p style={{ fontSize: '12px', color: '#555' }}>Order: <strong>#{orderId}</strong></p>
                </div>
              </div>

              {/* Info Grid */}
              <div className="info-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                <div style={{ background: '#f9f9f9', border: '1px solid #eee', borderRadius: '8px', padding: '14px' }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: '#888', marginBottom: '8px' }}>Bill To</div>
                  <p style={{ fontSize: '13px', fontWeight: 700, color: '#222' }}>{order?.customer_name || 'Customer'}</p>
                  {order?.customer_phone && <p style={{ fontSize: '11px', color: '#555', marginTop: '2px' }}>{order.customer_phone}</p>}
                </div>
                <div style={{ background: '#f9f9f9', border: '1px solid #eee', borderRadius: '8px', padding: '14px' }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: '#888', marginBottom: '8px' }}>Vehicle Details</div>
                  <p style={{ fontSize: '13px', fontWeight: 700, color: '#222' }}>{order?.car_make} {order?.car_model} {order?.car_year}</p>
                  <p style={{ fontSize: '11px', color: '#555', marginTop: '2px' }}>Plate: <strong>{order?.car_plate}</strong></p>
                  {order?.technician_name && <p style={{ fontSize: '11px', color: '#555' }}>Technician: <strong>{order.technician_name}</strong></p>}
                </div>
              </div>

              {/* Services Table */}
              {order?.services?.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: '#e60023', padding: '8px 0 6px', borderTop: '1px solid #eee' }}>
                    Services Performed
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#222', color: '#fff' }}>
                        <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Description</th>
                        <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Category</th>
                        <th style={{ padding: '10px 12px', textAlign: 'right', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.services.map((s: any, i: number) => (
                        <tr key={s.id} style={{ borderBottom: '1px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                          <td style={{ padding: '10px 12px', fontSize: '12px' }}>
                            <div style={{ fontWeight: 600 }}>{s.service_name}</div>
                            {s.technician_notes && <div style={{ fontSize: '10px', color: '#888', marginTop: '2px', fontStyle: 'italic' }}>{s.technician_notes}</div>}
                          </td>
                          <td style={{ padding: '10px 12px', fontSize: '11px', color: '#666' }}>{s.category || 'General'}</td>
                          <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, fontSize: '12px' }}>{fmt(s.final_price)}</td>
                        </tr>
                      ))}
                      {/* Labour row */}
                      <tr style={{ background: '#fff9f0', borderBottom: '1px solid #f0f0f0' }}>
                        <td style={{ padding: '10px 12px', fontSize: '12px' }}>
                          <div style={{ fontWeight: 600 }}>Labour Charges</div>
                          <div style={{ fontSize: '10px', color: '#888', marginTop: '2px', fontStyle: 'italic' }}>Skilled technician labour cost</div>
                        </td>
                        <td style={{ padding: '10px 12px', fontSize: '11px', color: '#666' }}>Labour</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, fontSize: '12px', color: '#c57800' }}>{fmt(labourCharge)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* Parts Table */}
              {order?.parts?.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: '#e60023', padding: '8px 0 6px', borderTop: '1px solid #eee' }}>
                    Parts & Materials Used
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#222', color: '#fff' }}>
                        <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Part Name</th>
                        <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Qty</th>
                        <th style={{ padding: '10px 12px', textAlign: 'right', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Unit Cost</th>
                        <th style={{ padding: '10px 12px', textAlign: 'right', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.parts.map((p: any, i: number) => (
                        <tr key={p.id} style={{ borderBottom: '1px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                          <td style={{ padding: '10px 12px', fontSize: '12px', fontWeight: 600 }}>
                            {p.part_name}
                            {p.approval_status === 'pending' && (
                              <span style={{ fontSize: '9px', background: '#fff3cd', color: '#856404', padding: '1px 6px', borderRadius: '20px', marginLeft: '8px', fontWeight: 700 }}>Pending Approval</span>
                            )}
                          </td>
                          <td style={{ padding: '10px 12px', textAlign: 'center', fontSize: '12px' }}>{p.quantity}</td>
                          <td style={{ padding: '10px 12px', textAlign: 'right', fontSize: '12px' }}>{fmt(p.unit_cost)}</td>
                          <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, fontSize: '12px' }}>{fmt(p.final_price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Totals Summary */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                <div style={{ width: '340px', border: '1px solid #e0e0e0', borderRadius: '8px', overflow: 'hidden' }}>
                  {[
                    { label: 'Services Subtotal', val: fmt(servicesSubtotal), bold: false },
                    { label: 'Labour Charges', val: fmt(labourCharge), bold: false },
                    { label: 'Parts Subtotal', val: fmt(partsSubtotal), bold: false },
                    { label: 'Subtotal', val: fmt(subtotal), bold: true },
                  ].map(row => (
                    <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 16px', fontSize: '12px', fontWeight: row.bold ? 700 : 400, background: row.bold ? '#f5f5f5' : '#fff', borderBottom: '1px solid #f0f0f0' }}>
                      <span>{row.label}</span><span>{row.val}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 16px', fontSize: '11px', color: '#666', background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                    <span>CGST @ 9%</span><span>{fmt(cgst)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 16px', fontSize: '11px', color: '#666', background: '#fafafa', borderBottom: '1px solid #eee' }}>
                    <span>SGST @ 9%</span><span>{fmt(sgst)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 16px', fontSize: '16px', fontWeight: 900, background: '#e60023', color: '#fff' }}>
                    <span>GRAND TOTAL</span><span>{fmt(grandTotal)}</span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div style={{ marginTop: '32px', borderTop: '1px solid #eee', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#999' }}>
                <div>
                  <p style={{ fontStyle: 'italic', marginBottom: '4px' }}>Thank you for choosing EliteAutoCare!</p>
                  <p>This is a computer-generated invoice. No signature required.</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p>For queries: support@eliteautocare.com</p>
                  <p>Terms: Payment due on delivery</p>
                </div>
              </div>

            </div>
            {/* End printable */}
          </div>
        )}
      </div>

      {showPayConfirm && (
        <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="w-14 h-14 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CreditCard size={28} />
            </div>
            <h3 className="text-lg font-bold mb-2">Confirm Payment</h3>
            <p className="text-sm text-muted-foreground mb-1">
              Pay <strong className="text-primary">{fmt(grandTotal)}</strong> for invoice {invoiceNo}?
            </p>
            <p className="text-xs text-muted-foreground mb-6">This marks the bill as paid in full.</p>
            {payMutation.isError && (
              <p className="text-red-500 text-xs mb-4">{(payMutation.error as any)?.response?.data?.message || 'Payment failed. Please try again.'}</p>
            )}
            <div className="flex gap-3">
              <button onClick={() => setShowPayConfirm(false)} className="flex-1 py-2.5 border border-border rounded-lg text-sm font-medium hover:bg-muted cursor-pointer">
                Cancel
              </button>
              <button
                onClick={() => payMutation.mutate()}
                disabled={payMutation.isPending}
                className="flex-1 py-2.5 bg-green-600 text-white rounded-lg text-sm font-bold hover:bg-green-700 disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
              >
                {payMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : null}
                Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main Dashboard ─────────────────────────────────────────────
export default function CustomerDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  const { data: profile } = useQuery({ queryKey: ['customer-profile'], queryFn: async () => { const { data } = await api.get('/customers/profile'); return data; } });
  const { data: vehicles, isLoading: vehiclesLoading } = useQuery({ queryKey: ['customer-vehicles'], queryFn: async () => { const { data } = await api.get('/customers/vehicles'); return data; } });
  const { data: bookings } = useQuery({ queryKey: ['customer-bookings'], queryFn: async () => { const { data } = await api.get('/bookings/me'); return data; } });
  const { data: activeOrders } = useQuery({ queryKey: ['customer-active-orders'], queryFn: async () => { const { data } = await api.get('/customers/orders/active'); return data; } });
  const { data: history } = useQuery({ queryKey: ['customer-history'], queryFn: async () => { const { data } = await api.get('/customers/orders/history'); return data; } });

  const upcomingBookings = bookings?.filter((b: any) => !['cancelled', 'completed'].includes(b.status)) || [];

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-muted/20 pb-20">

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">

        {/* Profile Card */}
        <div className="bg-card border border-border rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground text-2xl font-extrabold flex-shrink-0">
            {profile?.full_name?.charAt(0) || user.email.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold">{profile?.full_name || 'Customer'}</h1>
            <div className="flex flex-wrap gap-4 mt-1">
              <span className="text-sm text-muted-foreground">{profile?.email || user.email}</span>
              {profile?.phone && <span className="text-sm text-muted-foreground">{profile.phone}</span>}
              {profile?.loyalty_points > 0 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-800 font-medium">{profile.loyalty_points} pts</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Link to="/profile" className="flex items-center gap-2 px-4 py-2.5 border border-border rounded-xl font-semibold text-sm hover:bg-muted transition-colors">
              <User size={16} /> Edit Profile
            </Link>
            <Link to="/book" className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:bg-primary/90 transition-colors">
              Book Service <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* Upcoming Bookings */}
        {upcomingBookings.length > 0 && (
          <div>
            <h2 className="text-xl font-bold mb-4">My Bookings</h2>
            <div className="grid gap-4">
              {upcomingBookings.map((b: any) => (
                <div key={b.id} className="bg-card border border-border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-primary/10 text-primary rounded-xl flex-shrink-0">
                      <CalendarClock size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold">
                        {b.make || 'Vehicle'} {b.model}
                        {b.license_plate && <span className="text-muted-foreground font-normal text-sm"> · {b.license_plate}</span>}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock size={13} />
                          {new Date(b.preferred_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} · {String(b.preferred_time_slot).slice(0, 5)}
                        </span>
                        <span className="flex items-center gap-1"><MapPin size={13} /> {b.location_name}</span>
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full font-semibold capitalize w-fit ${BOOKING_STATUS_STYLES[b.status] || 'bg-muted text-muted-foreground'}`}>
                    {b.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Active Service Orders (Pipeline) */}
        {activeOrders && activeOrders.length > 0 && (
          <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Active Service Pipeline
            </h2>
            <div className="space-y-4">
              {activeOrders.map((order: any) => (
                <div key={order.id} className="bg-card border border-border rounded-2xl p-6 hover:border-primary/40 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                    <div>
                      <h3 className="font-bold text-lg">
                        {order.car_make} {order.car_model}
                        {order.car_plate && <span className="text-muted-foreground font-normal text-base"> · {order.car_plate}</span>}
                      </h3>
                      <p className="text-sm text-muted-foreground">{order.location_name} · Order #{order.id}</p>
                      {order.technician_name && (
                        <p className="text-sm text-muted-foreground mt-0.5">Technician: <span className="font-medium text-foreground">{order.technician_name}</span></p>
                      )}
                    </div>
                    <div className="flex flex-col items-start sm:items-end gap-2">
                      <span className={`text-xs px-3 py-1 rounded-full font-semibold ${STAGE_COLORS[order.status]} text-white`}>
                        {STAGE_LABELS[order.status] || order.status}
                      </span>
                      <div className="text-right">
                        <div className="text-xs text-muted-foreground">Est. Cost So Far</div>
                        <div className="font-bold text-primary">₹{(parseFloat(order.services_total || 0) + parseFloat(order.parts_total || 0)).toFixed(2)}</div>
                      </div>
                    </div>
                  </div>
                  <ServiceProgressBar status={order.status} />
                  <div className="mt-4 pt-4 border-t border-border flex justify-end">
                    <p className="text-xs text-muted-foreground italic">Final bill will be available here once your vehicle is ready for pickup.</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Vehicles Section */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">My Vehicles</h2>
            <button
              onClick={() => setShowAddVehicle(true)}
              className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg text-sm font-semibold hover:bg-primary/20 transition-colors cursor-pointer"
            >
              <PlusCircle size={16} /> Add Vehicle
            </button>
          </div>

          {vehiclesLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" size={28} /></div>
          ) : vehicles?.length === 0 ? (
            <div className="bg-card border-2 border-dashed border-border rounded-2xl p-10 text-center">
              <Car size={40} className="text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground font-medium">No vehicles added yet.</p>
              <button onClick={() => setShowAddVehicle(true)} className="mt-4 text-primary text-sm font-semibold hover:underline cursor-pointer">
                + Add your first vehicle
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {vehicles?.map((v: any) => (
                <div key={v.id} className="bg-card border border-border rounded-xl p-5 hover:border-primary/40 hover:shadow-md transition-all group flex flex-col">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
                      <Car size={22} />
                    </div>
                    <span className="text-xs px-2 py-1 bg-muted rounded-full text-muted-foreground capitalize">{v.fuel_type || 'Petrol'}</span>
                  </div>
                  <h3 className="font-bold text-base">{v.make} {v.model} {v.year}</h3>
                  <p className="text-sm text-muted-foreground">{v.license_plate}</p>
                  {v.color && <p className="text-xs text-muted-foreground mt-0.5">{v.color}</p>}
                  <div className="mt-auto pt-3 border-t border-border flex items-center justify-between mt-3">
                    {v.last_service_date ? (
                      <span className="text-xs text-muted-foreground">Last: {new Date(v.last_service_date).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}</span>
                    ) : (
                      <span className="text-xs text-muted-foreground">No service yet</span>
                    )}
                    <Link to={`/dashboard/vehicles/${v.id}`} className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5">
                      Details <ArrowRight size={11} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Service History */}
        {history && history.length > 0 && (
          <div>
            <h2 className="text-xl font-bold mb-4">Service History</h2>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="text-left px-5 py-3 font-semibold text-muted-foreground">Vehicle</th>
                    <th className="text-left px-5 py-3 font-semibold text-muted-foreground hidden sm:table-cell">Location</th>
                    <th className="text-left px-5 py-3 font-semibold text-muted-foreground hidden md:table-cell">Completed</th>
                    <th className="text-right px-5 py-3 font-semibold text-muted-foreground">Total</th>
                    <th className="text-center px-5 py-3 font-semibold text-muted-foreground">Payment</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {history.map((h: any) => (
                    <tr key={h.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-5 py-3 font-medium">{h.car_make} {h.car_model} <span className="text-muted-foreground font-normal text-xs">· {h.car_plate}</span></td>
                      <td className="px-5 py-3 text-muted-foreground hidden sm:table-cell">{h.location_name}</td>
                      <td className="px-5 py-3 text-muted-foreground hidden md:table-cell">{h.completed_at ? new Date(h.completed_at).toLocaleDateString() : '—'}</td>
                      <td className="px-5 py-3 text-right font-bold text-primary">₹{parseFloat(h.total_cost || 0).toFixed(2)}</td>
                      <td className="px-5 py-3 text-center">
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${h.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-800'}`}>
                          {h.payment_status === 'paid' ? 'Paid' : 'Unpaid'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button onClick={() => setSelectedOrderId(h.id)} className="text-primary hover:underline cursor-pointer">Bill</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showAddVehicle && <AddVehicleModal onClose={() => setShowAddVehicle(false)} />}
      {selectedOrderId && <BillModal orderId={selectedOrderId} onClose={() => setSelectedOrderId(null)} />}
    </div>
  );
}

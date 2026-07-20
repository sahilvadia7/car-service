import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ClipboardList, CheckCircle, Loader2, X, Plus, Printer, Shield, LogOut, Wrench, Package, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { useToastStore } from '../../stores/toastStore';

const fmt = (v: any) => `₹${parseFloat(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const EXTRA_CHARGE_SUGGESTIONS = ['Inspection Fee', 'Rush Service Fee', 'Late Pickup Fee', 'Pickup & Drop Fee', 'Discount'];

function BillReviewModal({ order, onClose }: { order: any; onClose: () => void }) {
  const qc = useQueryClient();
  const addToast = useToastStore(s => s.addToast);
  const user = useAuthStore(s => s.user);

  const [extraItems, setExtraItems] = useState<{ desc: string; amount: string }[]>([]);
  const [discount, setDiscount] = useState('0');
  const [notes, setNotes] = useState('');
  const [newItem, setNewItem] = useState({ desc: '', amount: '' });
  const [newService, setNewService] = useState({ name: '', price: '' });
  const [newPart, setNewPart] = useState({ name: '', qty: '1', unitCost: '' });
  const [labourTierId, setLabourTierId] = useState<string>('');
  const [labourCharge, setLabourCharge] = useState<string>('');
  const [labourInitialized, setLabourInitialized] = useState(false);
  const [showApproveConfirm, setShowApproveConfirm] = useState(false);

  const { data: detail, isLoading } = useQuery({
    queryKey: ['manager-order', order.id],
    queryFn: async () => { const { data } = await api.get(`/orders/${order.id}`); return data; }
  });

  const { data: labourTiers } = useQuery({
    queryKey: ['labour-rates'],
    queryFn: async () => { const { data } = await api.get('/labour-rates'); return data; }
  });

  // Prefill labour charge once: use the already-saved value if this order was reviewed before,
  // otherwise default to the admin's default tier.
  useEffect(() => {
    if (labourInitialized || !detail || !labourTiers) return;
    if (detail.labour_charge != null) {
      setLabourCharge(String(detail.labour_charge));
      const matchedTier = labourTiers.find((t: any) => parseFloat(t.rate) === parseFloat(detail.labour_charge));
      if (matchedTier) setLabourTierId(String(matchedTier.id));
    } else {
      const defaultTier = labourTiers.find((t: any) => t.is_default) || labourTiers[0];
      if (defaultTier) {
        setLabourTierId(String(defaultTier.id));
        setLabourCharge(String(defaultTier.rate));
      }
    }
    setLabourInitialized(true);
  }, [detail, labourTiers, labourInitialized]);

  const addServiceMutation = useMutation({
    mutationFn: async (s: { name: string; price: string }) =>
      api.post(`/orders/${order.id}/services`, { serviceId: null, finalPrice: parseFloat(s.price), technicianNotes: s.name }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['manager-order', order.id] }); setNewService({ name: '', price: '' }); addToast('Service added', 'success'); },
    onError: () => addToast('Could not add service — use Extra Charges instead', 'warning')
  });

  const addPartMutation = useMutation({
    mutationFn: async (p: { name: string; qty: string; unitCost: string }) => {
      const unit = parseFloat(p.unitCost); const qty = parseInt(p.qty);
      return api.post(`/orders/${order.id}/parts`, { partName: p.name, quantity: qty, unitCost: unit, finalPrice: unit * qty, approvalStatus: 'approved' });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['manager-order', order.id] }); setNewPart({ name: '', qty: '1', unitCost: '' }); addToast('Part added', 'success'); },
    onError: () => addToast('Could not add part', 'error')
  });

  const approveMutation = useMutation({
    mutationFn: async () => {
      await api.patch(`/orders/${order.id}/labour`, { labourCharge: parseFloat(labourCharge || '0') });
      await api.patch(`/orders/${order.id}/status`, { status: 'completed', notes: notes || 'Approved for handover by manager' });
    },
    onSuccess: () => {
      addToast('Order approved and marked as completed!', 'success');
      qc.invalidateQueries({ queryKey: ['manager-orders'] });
      onClose();
    },
    onError: () => addToast('Failed to approve order.', 'error')
  });

  if (isLoading) return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center">
      <Loader2 className="animate-spin text-white" size={40} />
    </div>
  );

  const servicesTotal = detail?.services?.reduce((s: number, x: any) => s + parseFloat(x.final_price || 0), 0) || 0;
  const partsTotal = detail?.parts?.reduce((s: number, x: any) => s + parseFloat(x.final_price || 0), 0) || 0;
  const labourChargeNum = parseFloat(labourCharge || '0');
  const extrasTotal = extraItems.reduce((s, x) => s + parseFloat(x.amount || '0'), 0);
  const subtotal = servicesTotal + partsTotal + labourChargeNum + extrasTotal - parseFloat(discount || '0');
  const cgst = subtotal * 0.09;
  const sgst = subtotal * 0.09;
  const grandTotal = subtotal + cgst + sgst;

  const invoiceNo = `INV-${String(order.id).padStart(6, '0')}`;
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

  const handlePrint = () => {
    const el = document.getElementById('mgr-invoice')?.innerHTML;
    if (!el) return;
    const win = window.open('', '_blank', 'width=900,height=1200');
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>${invoiceNo}</title>
    <style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:Arial,sans-serif;font-size:13px;color:#111;}
    .wrap{max-width:800px;margin:0 auto;padding:40px;}.hdr{display:flex;justify-content:space-between;border-bottom:3px solid #e60023;padding-bottom:20px;margin-bottom:24px;}
    .brand{font-size:26px;font-weight:900;color:#e60023;}.sub{font-size:10px;color:#666;text-transform:uppercase;letter-spacing:2px;margin-top:4px;}
    table{width:100%;border-collapse:collapse;margin-bottom:16px;}thead{background:#222;color:#fff;}
    thead th{padding:10px 12px;text-align:left;font-size:11px;font-weight:700;text-transform:uppercase;}
    thead th:last-child{text-align:right;}tbody tr{border-bottom:1px solid #f0f0f0;}
    tbody td{padding:10px 12px;font-size:12px;}tbody td:last-child{text-align:right;font-weight:600;}
    .totals{margin-left:auto;width:320px;border:1px solid #e0e0e0;border-radius:8px;overflow:hidden;}
    .trow{display:flex;justify-content:space-between;padding:8px 16px;font-size:12px;border-bottom:1px solid #f0f0f0;}
    .grand{background:#e60023;color:#fff;font-size:16px;font-weight:900;padding:14px 16px;}
    .footer{margin-top:32px;border-top:1px solid #eee;padding-top:16px;display:flex;justify-content:space-between;font-size:10px;color:#999;}
    .no-print{display:none !important;}
    @media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}</style>
    </head><body><div class="wrap">${el}</div></body></html>`);
    win.document.close();
    setTimeout(() => { win.focus(); win.print(); }, 600);
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 border border-border rounded-2xl shadow-2xl w-full max-w-4xl my-4 overflow-hidden">
        <div className="flex justify-between items-center px-6 py-4 border-b border-border bg-muted/30">
          <div>
            <h3 className="font-bold text-lg">Manager Bill Review — Job #{order.id}</h3>
            <p className="text-xs text-muted-foreground">{order.car_make} {order.car_model} · {order.car_plate} · {order.customer_name}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={handlePrint} className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 cursor-pointer">
              <Printer size={14} /> Print PDF
            </button>
            <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl cursor-pointer"><X size={18} /></button>
          </div>
        </div>

        <div className="overflow-y-auto max-h-[80vh]">
          <div id="mgr-invoice" className="p-6 space-y-6">

            {/* Invoice Header */}
            <div className="hdr" style={{ display:'flex', justifyContent:'space-between', borderBottom:'3px solid #e60023', paddingBottom:'20px', marginBottom:'4px' }}>
              <div>
                <div className="brand" style={{ fontSize:'26px', fontWeight:900, color:'#e60023' }}>EliteAutoCare</div>
                <div className="sub" style={{ fontSize:'10px', color:'#666', letterSpacing:'2px', textTransform:'uppercase', marginTop:'4px' }}>Manager Approved Invoice</div>
                <p style={{ fontSize:'11px', color:'#777', marginTop:'6px' }}>{detail?.location_name || 'Service Center'}<br/>GST No: 24AADFC2230M1ZB</p>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:'20px', fontWeight:800 }}>TAX INVOICE</div>
                <p style={{ fontSize:'12px', color:'#555', marginTop:'4px' }}>No: <strong>{invoiceNo}</strong></p>
                <p style={{ fontSize:'12px', color:'#555' }}>Date: <strong>{today}</strong></p>
                <p style={{ fontSize:'12px', color:'#555' }}>Approved by: <strong>{user?.fullName || 'Manager'}</strong></p>
              </div>
            </div>

            {/* Customer & Vehicle */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'8px' }}>
              {[
                { title:'Bill To', lines:[detail?.customer_name, detail?.customer_phone] },
                { title:'Vehicle', lines:[`${detail?.car_make} ${detail?.car_model} ${detail?.car_year}`, `Plate: ${detail?.car_plate}`, `Tech: ${detail?.technician_name || '—'}`] }
              ].map(b => (
                <div key={b.title} style={{ background:'#f9f9f9', border:'1px solid #eee', borderRadius:'8px', padding:'14px' }}>
                  <div style={{ fontSize:'10px', fontWeight:700, textTransform:'uppercase', letterSpacing:'1px', color:'#888', marginBottom:'8px' }}>{b.title}</div>
                  {b.lines.filter(Boolean).map((l, i) => <p key={i} style={{ fontSize: i===0?'13px':'11px', fontWeight: i===0?700:400, color: i===0?'#222':'#555' }}>{l}</p>)}
                </div>
              ))}
            </div>

            {/* Services — always shown, manager can add */}
            <div>
              <div style={{ fontSize:'11px', fontWeight:800, textTransform:'uppercase', color:'#e60023', borderTop:'1px solid #eee', paddingTop:'8px', marginBottom:'6px' }}>Services Performed</div>
              <table style={{ width:'100%', borderCollapse:'collapse' }}>
                <thead><tr style={{ background:'#222', color:'#fff' }}>
                  <th style={{ padding:'10px 12px', textAlign:'left', fontSize:'11px' }}>Description</th>
                  <th style={{ padding:'10px 12px', textAlign:'left', fontSize:'11px' }}>Category</th>
                  <th style={{ padding:'10px 12px', textAlign:'right', fontSize:'11px' }}>Amount</th>
                </tr></thead>
                <tbody>
                  {(detail?.services || []).length === 0 && (
                    <tr><td colSpan={3} style={{ padding:'12px', textAlign:'center', color:'#aaa', fontStyle:'italic', fontSize:'12px' }}>No services added yet</td></tr>
                  )}
                  {(detail?.services || []).map((s: any, i: number) => (
                    <tr key={s.id} style={{ background: i%2===0?'#fff':'#fafafa', borderBottom:'1px solid #f0f0f0' }}>
                      <td style={{ padding:'10px 12px' }}><div style={{ fontWeight:600 }}>{s.service_name || s.technician_notes || 'Service'}</div>{s.technician_notes && s.service_name && <div style={{ fontSize:'10px', color:'#888', fontStyle:'italic' }}>{s.technician_notes}</div>}</td>
                      <td style={{ padding:'10px 12px', fontSize:'11px', color:'#666' }}>{s.category || 'General'}</td>
                      <td style={{ padding:'10px 12px', textAlign:'right', fontWeight:700 }}>{fmt(s.final_price)}</td>
                    </tr>
                  ))}
                  {labourChargeNum > 0 && (
                    <tr style={{ background:'#fff9f0', borderBottom:'1px solid #f0f0f0' }}>
                      <td style={{ padding:'10px 12px' }}><div style={{ fontWeight:600 }}>Labour Charges</div><div style={{ fontSize:'10px', color:'#888', fontStyle:'italic' }}>{labourTiers?.find((t: any) => String(t.id) === labourTierId)?.label || 'Custom rate'}</div></td>
                      <td style={{ padding:'10px 12px', fontSize:'11px', color:'#666' }}>Labour</td>
                      <td style={{ padding:'10px 12px', textAlign:'right', fontWeight:700, color:'#c57800' }}>{fmt(labourCharge)}</td>
                    </tr>
                  )}
                </tbody>
              </table>
              {/* Add Service inline */}
              <div className="flex gap-2 mt-2 no-print">
                <input value={newService.name} onChange={e => setNewService(p => ({...p, name: e.target.value}))} placeholder="Service description" className="flex-1 p-2 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none" />
                <input value={newService.price} onChange={e => setNewService(p => ({...p, price: e.target.value}))} placeholder="₹ Price" type="number" className="w-28 p-2 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none" />
                <button onClick={() => { if (newService.name && newService.price) { addServiceMutation.mutate(newService); } }} disabled={addServiceMutation.isPending} className="px-3 py-2 bg-primary text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-primary/90 disabled:opacity-50">+ Service</button>
              </div>
              {/* Labour charge selector */}
              <div className="flex flex-wrap gap-2 mt-3 items-center no-print">
                <label className="text-sm font-medium">Labour Charge:</label>
                <select
                  value={labourTierId}
                  onChange={(e) => {
                    const tierId = e.target.value;
                    setLabourTierId(tierId);
                    const tier = labourTiers?.find((t: any) => String(t.id) === tierId);
                    if (tier) setLabourCharge(String(tier.rate));
                  }}
                  className="p-2 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  <option value="">Custom</option>
                  {labourTiers?.map((t: any) => <option key={t.id} value={t.id}>{t.label} — {fmt(t.rate)}</option>)}
                </select>
                <input
                  value={labourCharge}
                  onChange={(e) => { setLabourCharge(e.target.value); setLabourTierId(''); }}
                  type="number" min="0" placeholder="₹ Amount"
                  className="w-32 p-2 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none"
                />
                <span className="text-xs text-muted-foreground">Defaults from admin's rate tiers — edit freely.</span>
              </div>
            </div>

            {/* Parts — always shown, manager can add */}
            <div>
              <div style={{ fontSize:'11px', fontWeight:800, textTransform:'uppercase', color:'#e60023', borderTop:'1px solid #eee', paddingTop:'8px', marginBottom:'6px' }}>Parts & Materials</div>
              <table style={{ width:'100%', borderCollapse:'collapse' }}>
                <thead><tr style={{ background:'#222', color:'#fff' }}>
                  <th style={{ padding:'10px 12px', textAlign:'left', fontSize:'11px' }}>Part Name</th>
                  <th style={{ padding:'10px 12px', textAlign:'center', fontSize:'11px' }}>Qty</th>
                  <th style={{ padding:'10px 12px', textAlign:'right', fontSize:'11px' }}>Unit Cost</th>
                  <th style={{ padding:'10px 12px', textAlign:'right', fontSize:'11px' }}>Total</th>
                </tr></thead>
                <tbody>
                  {(detail?.parts || []).length === 0 && (
                    <tr><td colSpan={4} style={{ padding:'12px', textAlign:'center', color:'#aaa', fontStyle:'italic', fontSize:'12px' }}>No parts added yet</td></tr>
                  )}
                  {(detail?.parts || []).map((p: any, i: number) => (
                    <tr key={p.id} style={{ background: i%2===0?'#fff':'#fafafa', borderBottom:'1px solid #f0f0f0' }}>
                      <td style={{ padding:'10px 12px', fontWeight:600 }}>{p.part_name}</td>
                      <td style={{ padding:'10px 12px', textAlign:'center' }}>{p.quantity}</td>
                      <td style={{ padding:'10px 12px', textAlign:'right' }}>{fmt(p.unit_cost)}</td>
                      <td style={{ padding:'10px 12px', textAlign:'right', fontWeight:700 }}>{fmt(p.final_price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* Add Part inline */}
              <div className="flex gap-2 mt-2 no-print">
                <input value={newPart.name} onChange={e => setNewPart(p => ({...p, name: e.target.value}))} placeholder="Part name" className="flex-1 p-2 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none" />
                <input value={newPart.qty} onChange={e => setNewPart(p => ({...p, qty: e.target.value}))} placeholder="Qty" type="number" min="1" className="w-16 p-2 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none" />
                <input value={newPart.unitCost} onChange={e => setNewPart(p => ({...p, unitCost: e.target.value}))} placeholder="₹ Unit" type="number" className="w-24 p-2 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none" />
                <button onClick={() => { if (newPart.name && newPart.unitCost) { addPartMutation.mutate(newPart); } }} disabled={addPartMutation.isPending} className="px-3 py-2 bg-orange-500 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-orange-600 disabled:opacity-50">+ Part</button>
              </div>
            </div>

            {/* Extra charges (manager can add) */}
            <div className="border border-border rounded-xl p-4 bg-muted/20 no-print">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-sm flex items-center gap-2"><Plus size={14} className="text-primary" /> Add Extra Charges / Adjustments</h4>
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                {EXTRA_CHARGE_SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => setNewItem((p) => ({ ...p, desc: s }))}
                    className="text-[10px] px-3 py-1.5 bg-muted/60 hover:bg-primary/10 hover:text-primary rounded-full transition-all border border-border/50 cursor-pointer">
                    {s}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 mb-3">
                <input value={newItem.desc} onChange={e => setNewItem(p => ({ ...p, desc: e.target.value }))} placeholder="Description (e.g. Inspection fee)" className="flex-1 p-2.5 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none" />
                <input value={newItem.amount} onChange={e => setNewItem(p => ({ ...p, amount: e.target.value }))} placeholder="₹ Amount" type="number" className="w-32 p-2.5 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none" />
                <button onClick={() => { if (newItem.desc && newItem.amount) { setExtraItems(p => [...p, newItem]); setNewItem({ desc:'', amount:'' }); } }} className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold hover:bg-primary/90 cursor-pointer">Add</button>
              </div>
              {extraItems.map((it, i) => (
                <div key={i} className="flex justify-between items-center py-1.5 border-b border-border/50 text-sm">
                  <span>{it.desc}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{fmt(it.amount)}</span>
                    <button onClick={() => setExtraItems(p => p.filter((_, j) => j !== i))} className="text-red-500 hover:text-red-700 cursor-pointer"><X size={14} /></button>
                  </div>
                </div>
              ))}
              <div className="flex gap-2 mt-3 items-center">
                <label className="text-sm font-medium">Discount (₹):</label>
                <input value={discount} onChange={e => setDiscount(e.target.value)} type="number" min="0" className="w-32 p-2 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none" />
              </div>
            </div>

            {/* Totals */}
            <div style={{ display:'flex', justifyContent:'flex-end' }}>
              <div style={{ width:'340px', border:'1px solid #e0e0e0', borderRadius:'8px', overflow:'hidden' }}>
                {[
                  { label:'Services Subtotal', val:fmt(servicesTotal) },
                  { label:'Labour Charges', val:fmt(labourCharge) },
                  { label:'Parts Subtotal', val:fmt(partsTotal) },
                  ...extraItems.map(e => ({ label: e.desc, val: fmt(e.amount) })),
                  ...(parseFloat(discount)>0 ? [{ label:`Discount`, val:`-${fmt(discount)}` }] : []),
                  { label:'Subtotal', val:fmt(subtotal), bold:true },
                ].map((r: any, i) => (
                  <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'8px 16px', fontSize:'12px', fontWeight:r.bold?700:400, background:r.bold?'#f5f5f5':'#fff', borderBottom:'1px solid #f0f0f0' }}>
                    <span>{r.label}</span><span>{r.val}</span>
                  </div>
                ))}
                <div style={{ display:'flex', justifyContent:'space-between', padding:'7px 16px', fontSize:'11px', color:'#666', background:'#fafafa', borderBottom:'1px solid #f0f0f0' }}>
                  <span>CGST @ 9%</span><span>{fmt(cgst)}</span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', padding:'7px 16px', fontSize:'11px', color:'#666', background:'#fafafa', borderBottom:'1px solid #eee' }}>
                  <span>SGST @ 9%</span><span>{fmt(sgst)}</span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', padding:'14px 16px', fontSize:'16px', fontWeight:900, background:'#e60023', color:'#fff' }}>
                  <span>GRAND TOTAL</span><span>{fmt(grandTotal)}</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div style={{ borderTop:'1px solid #eee', paddingTop:'16px', display:'flex', justifyContent:'space-between', fontSize:'10px', color:'#999' }}>
              <div><p style={{ fontStyle:'italic' }}>Thank you for choosing EliteAutoCare!</p><p>Computer generated. No signature required.</p></div>
              <div style={{ textAlign:'right' }}><p>support@eliteautocare.com</p><p>Terms: Payment due on delivery</p></div>
            </div>
          </div>
        </div>

        {/* Approve Button */}
        <div className="px-6 py-4 border-t border-border bg-muted/20 flex justify-between items-center no-print">
          <div>
            <label className="text-sm font-medium block mb-1">Manager Notes</label>
            <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional handover notes..." className="w-72 p-2 border border-input rounded-lg text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none" />
          </div>
          <button
            onClick={() => setShowApproveConfirm(true)}
            disabled={approveMutation.isPending}
            className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-all cursor-pointer shadow-lg disabled:opacity-60"
          >
            {approveMutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
            Approve & Handover
          </button>
        </div>
      </div>

      {showApproveConfirm && (
        <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="w-14 h-14 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={28} />
            </div>
            <h3 className="text-lg font-bold mb-2">Approve for customer handover?</h3>
            <p className="text-sm text-muted-foreground mb-1">
              This marks Job #{order.id} as <strong>completed</strong> and finalizes the bill at{' '}
              <strong className="text-primary">{fmt(grandTotal)}</strong>.
            </p>
            <p className="text-xs text-muted-foreground mb-6">This can't be undone from here.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowApproveConfirm(false)} className="flex-1 py-2.5 border border-border rounded-lg text-sm font-medium hover:bg-muted cursor-pointer">
                Cancel
              </button>
              <button
                onClick={() => { setShowApproveConfirm(false); approveMutation.mutate(); }}
                disabled={approveMutation.isPending}
                className="flex-1 py-2.5 bg-green-600 text-white rounded-lg text-sm font-bold hover:bg-green-700 disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
              >
                {approveMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : null}
                Approve & Handover
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ManagerDashboard() {
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const locId = user?.workshopLocationId;
  const [selected, setSelected] = useState<any>(null);
  const [filter, setFilter] = useState<'ready' | 'completed' | 'all'>('ready');

  const { data: orders, isLoading } = useQuery({
    queryKey: ['manager-orders', locId],
    queryFn: async () => { 
      // If super_admin has no location, default to location 1 or fetch all
      const effectiveLocId = locId || 1;
      const { data } = await api.get(`/orders/location?locationId=${effectiveLocId}`); 
      return data; 
    },
    enabled: !!user,
    refetchInterval: 30000
  });

  const filtered = (orders || []).filter((o: any) =>
    filter === 'all' ? true : o.status === filter
  );

  const STATUS_COLOR: Record<string, string> = {
    ready: 'bg-emerald-100 text-emerald-700',
    in_progress: 'bg-blue-100 text-blue-700',
    quality_check: 'bg-cyan-100 text-cyan-700',
    completed: 'bg-zinc-100 text-zinc-700',
    awaiting_parts: 'bg-orange-100 text-orange-700',
    pending: 'bg-yellow-100 text-yellow-700',
  };

  return (
    <div className="min-h-screen bg-muted/10 pb-20">
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary rounded-2xl shadow-lg shadow-primary/20">
              <ClipboardList className="text-white" size={22} />
            </div>
            <div>
              <h1 className="font-black text-xl tracking-tight">Manager <span className="text-primary">Hub</span></h1>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Bill Review & Handover</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {user?.role === 'super_admin' && (
              <Link to="/admin" className="text-sm text-muted-foreground border border-border px-3 py-1.5 rounded-lg hover:bg-muted flex items-center gap-1.5">
                <Shield size={14} /> Admin
              </Link>
            )}
            <Link to="/receptionist" className="text-sm text-muted-foreground border border-border px-3 py-1.5 rounded-lg hover:bg-muted flex items-center gap-1.5">
              Reception
            </Link>
            <span className="text-sm font-semibold hidden md:block">{user?.fullName}</span>
            <button onClick={() => { if (confirm('Log out?')) logout(); }} className="p-2 hover:bg-red-50 text-muted-foreground hover:text-red-600 rounded-xl cursor-pointer">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-black tracking-tight">Vehicle Handover Queue</h2>
            <p className="text-muted-foreground mt-1">Review bills, add charges, and approve vehicles for customer pickup.</p>
          </div>
          <div className="flex bg-muted p-1 rounded-xl gap-1">
            {(['ready', 'completed', 'all'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`px-5 py-2 text-xs font-bold rounded-lg capitalize transition-all cursor-pointer ${filter === f ? 'bg-card shadow text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                {f === 'ready' ? 'Ready for Pickup' : f === 'completed' ? 'Completed' : 'All Jobs'}
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Ready for Pickup', val: orders?.filter((o: any) => o.status === 'ready').length || 0, color: 'text-emerald-600' },
            { label: 'In Progress', val: orders?.filter((o: any) => o.status === 'in_progress').length || 0, color: 'text-blue-600' },
            { label: 'Quality Check', val: orders?.filter((o: any) => o.status === 'quality_check').length || 0, color: 'text-cyan-600' },
            { label: 'Completed Today', val: orders?.filter((o: any) => o.status === 'completed').length || 0, color: 'text-green-600' },
          ].map(s => (
            <div key={s.label} className="bg-card border border-border rounded-2xl p-5 text-center shadow-sm">
              <div className={`text-3xl font-black ${s.color}`}>{s.val}</div>
              <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-32"><Loader2 className="animate-spin text-primary" size={48} /></div>
        ) : filtered.length === 0 ? (
          <div className="bg-card border-2 border-dashed border-border rounded-3xl p-24 text-center">
            <CheckCircle size={48} className="text-muted-foreground mx-auto mb-4 opacity-30" />
            <h3 className="text-xl font-bold mb-2">No vehicles awaiting handover</h3>
            <p className="text-muted-foreground">Vehicles marked "Ready" by technicians will appear here.</p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((o: any) => (
              <div key={o.id} className="bg-card border border-border rounded-2xl p-5 hover:border-primary/40 hover:shadow-xl transition-all group">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-black text-lg">{o.car_make} {o.car_model}</h3>
                    <p className="text-xs text-muted-foreground font-mono">{o.car_plate} · Job #{o.id}</p>
                  </div>
                  <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full ${STATUS_COLOR[o.status] || 'bg-muted text-muted-foreground'}`}>
                    {o.status?.replace('_', ' ')}
                  </span>
                </div>

                <div className="space-y-2 mb-4 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Wrench size={14} className="text-primary" />
                    <span>{o.technician_name || 'Unassigned'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Package size={14} className="text-orange-500" />
                    <span>{o.customer_name || 'Guest'}</span>
                  </div>
                </div>

                {o.status === 'ready' && (
                  <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl mb-4">
                    <AlertCircle size={14} className="text-emerald-600 flex-shrink-0" />
                    <p className="text-[11px] text-emerald-700 font-semibold">Awaiting manager bill review before handover</p>
                  </div>
                )}

                <button
                  onClick={() => setSelected(o)}
                  className="w-full py-2.5 bg-primary text-white rounded-xl text-sm font-bold hover:bg-primary/90 transition-all cursor-pointer"
                >
                  {o.status === 'ready' ? 'Review Bill & Approve' : 'View Bill'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {selected && <BillReviewModal order={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

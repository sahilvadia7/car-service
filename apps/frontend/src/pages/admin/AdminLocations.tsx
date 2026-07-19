import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { MapPin, Plus, Pencil, Loader2, X, CheckCircle2, Phone, Mail, Globe, ArrowLeft } from 'lucide-react';
import api from '../../lib/api';
import AdminHeader from '../../components/layout/AdminHeader';

export default function AdminLocations() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState<any>(null); // null, 'create', or {location}

  const { data: locations, isLoading } = useQuery({
    queryKey: ['admin-locations'],
    queryFn: async () => { const { data } = await api.get('/admin/locations'); return data; }
  });

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      if (showModal?.id) return api.patch(`/admin/locations/${showModal.id}`, data);
      return api.post('/admin/locations', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-locations'] });
      setShowModal(null);
    }
  });

  return (
    <div className="min-h-screen bg-muted/20">
      <AdminHeader />
      <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <Link to="/admin" className="p-2 hover:bg-muted rounded-xl transition-colors cursor-pointer text-muted-foreground hover:text-foreground">
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-3xl font-black tracking-tight">Workshop Locations</h1>
            <p className="text-muted-foreground mt-1">Manage physical service centers and their contact details.</p>
          </div>
        </div>
        <button
          onClick={() => setShowModal('create')}
          className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 cursor-pointer"
        >
          <Plus size={20} /> Add New Location
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" size={40} /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {locations?.map((l: any) => (
            <div key={l.id} className="bg-card border border-border rounded-2xl p-6 hover:shadow-xl transition-all group relative">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-primary/10 text-primary rounded-xl group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <MapPin size={24} />
                </div>
                <button onClick={() => setShowModal(l)} className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary cursor-pointer">
                  <Pencil size={18} />
                </button>
              </div>
              <h3 className="text-xl font-bold mb-2">{l.name}</h3>
              <p className="text-sm text-muted-foreground mb-6 line-clamp-2">{l.address}</p>
              
              <div className="space-y-3 pt-4 border-t border-border">
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Phone size={14} className="text-primary" /> {l.phone || 'N/A'}
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Mail size={14} className="text-primary" /> {l.email || 'N/A'}
                </div>
                <div className="flex items-center gap-2 mt-4">
                   <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${l.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {l.is_active ? 'Operational' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">{showModal === 'create' ? 'Create Location' : 'Edit Location'}</h3>
              <button onClick={() => setShowModal(null)} className="text-muted-foreground hover:text-foreground cursor-pointer"><X size={24} /></button>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              mutation.mutate({
                name: fd.get('name'),
                address: fd.get('address'),
                phone: fd.get('phone'),
                email: fd.get('email'),
                isActive: fd.get('isActive') === 'on'
              });
            }} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1.5">Center Name</label>
                <input name="name" defaultValue={showModal.name} required className="w-full p-3 bg-background border border-input rounded-xl text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1.5">Full Address</label>
                <textarea name="address" defaultValue={showModal.address} required className="w-full p-3 bg-background border border-input rounded-xl text-sm h-24 resize-none focus:ring-2 focus:ring-primary focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase mb-1.5">Phone</label>
                  <input name="phone" defaultValue={showModal.phone} className="w-full p-3 bg-background border border-input rounded-xl text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase mb-1.5">Email</label>
                  <input name="email" defaultValue={showModal.email} type="email" className="w-full p-3 bg-background border border-input rounded-xl text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
                </div>
              </div>
              <label className="flex items-center gap-3 cursor-pointer py-2">
                <input name="isActive" type="checkbox" defaultChecked={showModal.is_active ?? true} className="w-5 h-5 accent-primary rounded-lg" />
                <span className="text-sm font-bold">Center is active & operational</span>
              </label>

              <button
                disabled={mutation.isPending}
                className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 mt-4"
              >
                {mutation.isPending ? <Loader2 size={20} className="animate-spin" /> : <CheckCircle2 size={20} />}
                {showModal === 'create' ? 'Create Location' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

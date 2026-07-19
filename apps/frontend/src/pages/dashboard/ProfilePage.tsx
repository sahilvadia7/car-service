import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Loader2, CheckCircle2, AlertCircle, Star, Calendar, Mail } from 'lucide-react';
import api from '../../lib/api';

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useQuery({
    queryKey: ['customer-profile'],
    queryFn: async () => { const { data } = await api.get('/customers/profile'); return data; },
  });

  const [form, setForm] = useState({ fullName: '', phone: '', address: '' });
  const [phoneError, setPhoneError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({ fullName: profile.full_name || '', phone: profile.phone || '', address: profile.address || '' });
    }
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.patch('/customers/profile', form);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer-profile'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const handlePhone = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = e.target.value.replace(/[^0-9+\-() ]/g, '');
    setForm((p) => ({ ...p, phone: sanitized }));
    if (sanitized.trim() && !/^[0-9+\-() ]{7,20}$/.test(sanitized.trim())) {
      setPhoneError('Enter a valid phone number.');
    } else {
      setPhoneError('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneError) return;
    updateMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="p-2 hover:bg-muted rounded-xl transition-colors text-muted-foreground hover:text-foreground">
            <ArrowLeft size={22} />
          </Link>
          <div>
            <h1 className="text-2xl font-black tracking-tight">My Profile</h1>
            <p className="text-muted-foreground text-sm">Manage your personal account details.</p>
          </div>
        </div>

        {/* Identity summary */}
        <div className="bg-card border border-border rounded-2xl p-6 flex items-center gap-5">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground text-2xl font-extrabold flex-shrink-0">
            {profile?.full_name?.charAt(0) || profile?.email?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-extrabold truncate">{profile?.full_name}</h2>
            <div className="flex flex-wrap gap-4 mt-1">
              <span className="text-sm text-muted-foreground flex items-center gap-1"><Mail size={13} /> {profile?.email}</span>
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Calendar size={13} /> Member since {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '—'}
              </span>
            </div>
          </div>
          {profile?.loyalty_points > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-50 text-yellow-700 border border-yellow-100 rounded-full font-bold text-sm flex-shrink-0">
              <Star size={14} className="fill-yellow-500 text-yellow-500" /> {profile.loyalty_points} pts
            </div>
          )}
        </div>

        {/* Editable details */}
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-base pb-2 border-b border-border">Account Details</h3>

          <div>
            <label className="block text-sm font-medium mb-1.5">Full Name</label>
            <input
              value={form.fullName}
              onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
              className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Email</label>
            <input value={profile?.email || ''} disabled
              className="w-full p-3 bg-muted border border-input rounded-lg text-sm text-muted-foreground cursor-not-allowed" />
            <p className="text-xs text-muted-foreground mt-1">Email cannot be changed.</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Phone Number</label>
            <input
              type="tel"
              inputMode="tel"
              value={form.phone}
              onChange={handlePhone}
              placeholder="+1 (555) 000-0000"
              className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm"
            />
            {phoneError && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle size={12} /> {phoneError}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Address</label>
            <textarea
              rows={3}
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="Street, city, state, ZIP"
              className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm resize-none"
            />
          </div>

          {updateMutation.isError && (
            <p className="text-red-500 text-sm flex items-center gap-1"><AlertCircle size={14} /> {(updateMutation.error as any)?.response?.data?.message || 'Failed to save changes.'}</p>
          )}
          {saved && (
            <p className="text-green-600 text-sm flex items-center gap-1"><CheckCircle2 size={14} /> Profile updated.</p>
          )}

          <button type="submit" disabled={updateMutation.isPending || !!phoneError}
            className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-bold text-sm hover:bg-primary/90 disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2">
            {updateMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : null}
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2, LogIn, UserPlus, Home, PlusCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import { useAuthStore, isCustomer } from '../../stores/authStore';

const LOCATIONS = [{ id: 1, name: 'Downtown Auto Center', address: '123 Main St, Metro City' }];
const TODAY_ISO = new Date().toISOString().split('T')[0];

export default function BookingPage() {
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const loggedInAsCustomer = !!user && isCustomer(user);

  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  const { data: vehicles, isLoading: vehiclesLoading } = useQuery({
    queryKey: ['customer-vehicles'],
    queryFn: async () => { const { data } = await api.get('/customers/vehicles'); return data; },
    enabled: loggedInAsCustomer,
  });

  const { data: profile } = useQuery({
    queryKey: ['customer-profile'],
    queryFn: async () => { const { data } = await api.get('/customers/profile'); return data; },
    enabled: loggedInAsCustomer,
  });

  const hasVehicles = vehicles && vehicles.length > 0;
  const selectedVehicleId = watch('vehicleId');

  const bookingMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/bookings', {
        vehicleId: parseInt(data.vehicleId, 10),
        locationId: parseInt(data.locationId, 10),
        preferredDate: data.date,
        preferredTimeSlot: data.time,
        notes: data.notes,
        source: 'web',
      });
      return res.data;
    },
    onSuccess: () => setSuccess(true),
  });

  // ── Gate: booking requires an account ─────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-8 text-center">
        <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
          <LogIn size={36} />
        </div>
        <h1 className="text-3xl font-black tracking-tight mb-3">Sign in to book a service</h1>
        <p className="text-muted-foreground max-w-md mb-8">
          Booking an appointment requires an account so we can track your vehicles and service history.
          Already have one? Sign in below. New here? Creating an account takes less than a minute.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={() => navigate('/login', { state: { from: '/book' } })}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold cursor-pointer hover:bg-primary/90">
            <LogIn size={16} /> Log In
          </button>
          <button onClick={() => navigate('/register', { state: { from: '/book' } })}
            className="flex items-center gap-2 px-5 py-2.5 border border-border rounded-lg font-semibold cursor-pointer hover:bg-muted">
            <UserPlus size={16} /> Create Account
          </button>
          <button onClick={() => navigate('/')}
            className="flex items-center gap-2 px-5 py-2.5 text-muted-foreground rounded-lg font-semibold cursor-pointer hover:text-foreground">
            <Home size={16} /> Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-8 text-center">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 size={40} />
        </div>
        <h1 className="text-4xl font-bold mb-3">Booking Confirmed!</h1>
        <p className="text-muted-foreground max-w-md mb-8">A confirmation email has been sent. We'll be in touch shortly.</p>
        <div className="flex gap-3">
          <button onClick={() => navigate('/dashboard')} className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold cursor-pointer hover:bg-primary/90">My Dashboard</button>
          <button onClick={() => navigate('/')} className="px-5 py-2.5 border border-border rounded-lg font-semibold cursor-pointer hover:bg-muted">Home</button>
        </div>
      </div>
    );
  }

  // ── Signed in, but not a customer account ─────────────────────
  if (!loggedInAsCustomer) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-8 text-center">
        <div className="w-20 h-20 bg-muted text-muted-foreground rounded-full flex items-center justify-center mb-6">
          <LogIn size={36} />
        </div>
        <h1 className="text-2xl font-bold mb-3">Bookings are for customer accounts</h1>
        <p className="text-muted-foreground max-w-md mb-8">
          Your account ({user?.role.replace('_', ' ')}) isn't set up to book appointments. If a customer needs a booking, please use the reception dashboard.
        </p>
        <button onClick={() => navigate('/')} className="px-5 py-2.5 border border-border rounded-lg font-semibold cursor-pointer hover:bg-muted">Back to Home</button>
      </div>
    );
  }

  if (vehiclesLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-muted-foreground" size={32} />
      </div>
    );
  }

  // ── Customer with no vehicles on file yet ─────────────────────
  if (!hasVehicles) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-8 text-center">
        <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
          <PlusCircle size={36} />
        </div>
        <h1 className="text-2xl font-bold mb-3">Add a vehicle to get started</h1>
        <p className="text-muted-foreground max-w-md mb-8">You don't have any vehicles on file yet. Add one to your profile so we can book a service for it.</p>
        <button onClick={() => navigate('/dashboard')} className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold cursor-pointer hover:bg-primary/90">Add a Vehicle</button>
      </div>
    );
  }

  return (
    <div className="pb-20">
      <div className="bg-primary/5 border-b border-border py-10 px-6">
        <div className="max-w-3xl mx-auto">
          <button onClick={() => navigate(-1)} className="flex items-center text-muted-foreground hover:text-foreground mb-4 text-sm cursor-pointer">
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
          </button>
          <h1 className="text-3xl font-black tracking-tight">Book an Appointment</h1>
          <p className="text-muted-foreground mt-1">Schedule your visit. Confirmation sent instantly to your email.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-8">
        <div className="bg-card border border-border rounded-2xl shadow-sm p-6 sm:p-8">

          {/* Booking as */}
          <div className="flex items-center gap-3 p-4 mb-8 rounded-xl bg-muted/50 border border-border">
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm flex-shrink-0">
              {(profile?.full_name || user?.fullName || user?.email || '?').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">Booking as {profile?.full_name || user?.fullName}</div>
              <div className="text-xs text-muted-foreground truncate">
                {profile?.email || user?.email}{profile?.phone ? ` · ${profile.phone}` : ''}
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit((d) => bookingMutation.mutate(d))} className="space-y-8">

            {/* Location & Time */}
            <div>
              <h2 className="font-bold text-base mb-4 pb-2 border-b border-border">📍 When & Where</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1.5">Location</label>
                  <select {...register('locationId', { required: true })} className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm">
                    {LOCATIONS.map((l) => <option key={l.id} value={l.id}>{l.name} — {l.address}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Date</label>
                  <input type="date" min={TODAY_ISO}
                    {...register('date', {
                      required: 'Required',
                      validate: (v) => v >= TODAY_ISO || 'Date cannot be in the past',
                    })}
                    className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm" />
                  {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date.message as string}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Time</label>
                  <input type="time" {...register('time', { required: true })} className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm" />
                </div>
              </div>
            </div>

            {/* Vehicle */}
            <div>
              <h2 className="font-bold text-base mb-4 pb-2 border-b border-border">🚗 Vehicle</h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Select from your registered vehicles:</p>
                <div className="grid gap-3">
                  {vehicles.map((v: any) => (
                    <label key={v.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedVehicleId == v.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}>
                      <input type="radio" {...register('vehicleId', { required: true })} value={v.id} className="sr-only" />
                      <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0">
                        {v.make.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold">{v.make} {v.model} {v.year}</div>
                        <div className="text-xs text-muted-foreground">{v.license_plate} · {v.fuel_type || 'Petrol'}</div>
                      </div>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Not seeing your vehicle? <button type="button" onClick={() => navigate('/dashboard')} className="text-primary underline cursor-pointer">Add it to your profile</button>
                </p>
                {errors.vehicleId && <p className="text-red-500 text-xs">Please select a vehicle</p>}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium mb-1.5">Additional Notes (optional)</label>
              <textarea rows={3} placeholder="Describe the issue or service needed..." {...register('notes')}
                className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm resize-none" />
            </div>

            {bookingMutation.isError && (
              <p className="text-red-500 text-sm text-center">{(bookingMutation.error as any)?.response?.data?.message || 'Failed to submit. Please try again.'}</p>
            )}

            <button type="submit" disabled={bookingMutation.isPending}
              className="w-full py-4 bg-primary text-primary-foreground font-bold rounded-xl text-base hover:bg-primary/90 transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2">
              {bookingMutation.isPending ? <><Loader2 size={18} className="animate-spin" /> Submitting...</> : 'Confirm Booking'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

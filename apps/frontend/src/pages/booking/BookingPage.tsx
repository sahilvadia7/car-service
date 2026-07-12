import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import { useAuthStore, isCustomer } from '../../stores/authStore';

const LOCATIONS = [{ id: 1, name: 'Downtown Auto Center', address: '123 Main St, Metro City' }];

export default function BookingPage() {
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const user = useAuthStore((s) => s.user);
  const loggedInAsCustomer = user && isCustomer(user);

  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  // Fetch customer vehicles if logged in
  const { data: vehicles } = useQuery({
    queryKey: ['customer-vehicles'],
    queryFn: async () => { const { data } = await api.get('/customers/vehicles'); return data; },
    enabled: !!loggedInAsCustomer,
  });

  const hasVehicles = vehicles && vehicles.length > 0;
  const selectedVehicleId = watch('vehicleId');
  const selectedVehicle = vehicles?.find((v: any) => v.id === parseInt(selectedVehicleId, 10));

  const bookingMutation = useMutation({
    mutationFn: async (data: any) => {
      if (loggedInAsCustomer && data.vehicleId) {
        // Authenticated booking with existing vehicle
        const res = await api.post('/bookings', {
          vehicleId: parseInt(data.vehicleId, 10),
          locationId: parseInt(data.locationId, 10),
          preferredDate: data.date,
          preferredTimeSlot: data.time,
          notes: data.notes,
          source: 'web',
        });
        return res.data;
      } else {
        // Guest booking
        const res = await api.post('/bookings/guest', {
          locationId: parseInt(data.locationId, 10),
          customerName: data.customerName || user?.fullName,
          customerEmail: data.customerEmail || user?.email,
          customerPhone: data.customerPhone,
          make: data.make, model: data.model,
          year: parseInt(data.year, 10),
          licensePlate: data.licensePlate,
          preferredTimeSlot: `${data.date} ${data.time}`,
          notes: data.notes,
        });
        return res.data;
      }
    },
    onSuccess: () => setSuccess(true),
  });

  if (success) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-8 text-center">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 size={40} />
        </div>
        <h1 className="text-4xl font-bold mb-3">Booking Confirmed!</h1>
        <p className="text-muted-foreground max-w-md mb-8">A confirmation email has been sent. We'll be in touch shortly.</p>
        <div className="flex gap-3">
          {loggedInAsCustomer && (
            <button onClick={() => navigate('/dashboard')} className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold cursor-pointer hover:bg-primary/90">My Dashboard</button>
          )}
          <button onClick={() => navigate('/')} className="px-5 py-2.5 border border-border rounded-lg font-semibold cursor-pointer hover:bg-muted">Home</button>
        </div>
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
                  <input type="date" {...register('date', { required: true })} className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm" />
                  {errors.date && <p className="text-red-500 text-xs mt-1">Required</p>}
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

              {loggedInAsCustomer && hasVehicles ? (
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
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {[['make','Make','Toyota'],['model','Model','Camry'],['year','Year','2020'],['licensePlate','License Plate','ABC-1234']].map(([f,l,p]) => (
                    <div key={f}>
                      <label className="block text-sm font-medium mb-1.5">{l}</label>
                      <input type={f === 'year' ? 'number' : 'text'} placeholder={p}
                        {...register(f, { required: true })}
                        className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm" />
                      {errors[f] && <p className="text-red-500 text-xs mt-1">Required</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Contact — only if not logged in */}
            {!loggedInAsCustomer && (
              <div>
                <h2 className="font-bold text-base mb-4 pb-2 border-b border-border">👤 Contact</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {[['customerName','Full Name','John Doe'],['customerPhone','Phone','+1 (555) 000-0000']].map(([f,l,p]) => (
                    <div key={f}>
                      <label className="block text-sm font-medium mb-1.5">{l}</label>
                      <input type="text" placeholder={p} {...register(f, { required: true })}
                        className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm" />
                    </div>
                  ))}
                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1.5">Email</label>
                    <input type="email" placeholder="john@example.com" {...register('customerEmail', { required: true })}
                      className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm" />
                  </div>
                </div>
              </div>
            )}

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

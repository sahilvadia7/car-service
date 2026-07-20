import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, MessageSquare } from 'lucide-react';
import { useToastStore } from '../../stores/toastStore';

export default function ContactPage() {
  const addToast = useToastStore((s) => s.addToast);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      addToast('Please fill out all required fields.', 'error');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      addToast('Your inquiry has been successfully sent. We will get back to you shortly!', 'success');
      setForm({ name: '', email: '', subject: '', message: '' });
      setLoading(false);
    }, 800);
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <span className="text-xs font-bold text-primary uppercase tracking-widest bg-primary/10 px-3 py-1.5 rounded-full">Get In Touch</span>
        <h1 className="text-4xl md:text-6xl font-black tracking-tight mt-6 mb-6">Contact Our Workshop</h1>
        <p className="text-lg text-muted-foreground">
          Have a question about a service, custom repair, or warranty? Send us a message or visit us directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-20">
        {/* Contact Info Sidebar */}
        <div className="space-y-8 lg:col-span-1">
          <div className="bg-card border border-border p-8 rounded-2xl space-y-6">
            <h3 className="text-2xl font-bold mb-4">Workshop Info</h3>
            
            <div className="flex gap-4">
              <div className="p-3 bg-primary/10 text-primary rounded-xl h-fit">
                <Phone size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Call Us</p>
                <p className="font-bold text-sm">+1 (555) 123-4567</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="p-3 bg-primary/10 text-primary rounded-xl h-fit">
                <Mail size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Email</p>
                <p className="font-bold text-sm">service@eliteautocare.com</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="p-3 bg-primary/10 text-primary rounded-xl h-fit">
                <MapPin size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Location</p>
                <p className="font-bold text-sm">123 Main St, Downtown Auto Center, Metro City</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="p-3 bg-primary/10 text-primary rounded-xl h-fit">
                <Clock size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Business Hours</p>
                <p className="font-bold text-sm">Mon – Sat: 8:00 AM – 7:00 PM</p>
                <p className="text-xs text-muted-foreground mt-0.5">Sunday: Closed</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2 bg-card border border-border p-8 rounded-2xl">
          <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <MessageSquare className="text-primary" /> Send a Message
          </h3>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1 uppercase">Your Name *</label>
                <input 
                  type="text" 
                  value={form.name} 
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full p-3 bg-background border border-input rounded-xl text-sm" 
                  placeholder="John Doe" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1 uppercase">Your Email *</label>
                <input 
                  type="email" 
                  value={form.email} 
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full p-3 bg-background border border-input rounded-xl text-sm" 
                  placeholder="john@example.com" 
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-muted-foreground mb-1 uppercase">Subject</label>
              <input 
                type="text" 
                value={form.subject} 
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full p-3 bg-background border border-input rounded-xl text-sm" 
                placeholder="Diagnostic Inquiry / Maintenance Plan" 
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-muted-foreground mb-1 uppercase">Message *</label>
              <textarea 
                rows={5} 
                value={form.message} 
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full p-3 bg-background border border-input rounded-xl text-sm resize-none" 
                placeholder="How can we help you?"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full sm:w-auto px-6 py-3 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg hover:bg-primary/90 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-55"
            >
              {loading ? 'Sending...' : 'Send Message'} <Send size={15} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

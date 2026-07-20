import React from 'react';
import { Link } from 'react-router-dom';
import { Car, Mail, Phone, MapPin } from 'lucide-react';

const LINKS = {
  Company: [
    { label: 'About Us', to: '/about' },
    { label: 'Our Services', to: '/services' },
    { label: 'Book Appointment', to: '/book' },
    { label: 'Contact Us', to: '/contact' },
  ],
  Account: [
    { label: 'Login', to: '/login' },
    { label: 'Register', to: '/register' },
    { label: 'My Dashboard', to: '/dashboard' },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4 group">
              <div className="relative p-2.5 bg-gradient-to-tr from-primary to-rose-600 text-white rounded-xl shadow-md shadow-primary/20">
                <Car size={20} className="relative z-10" />
              </div>
              <span className="font-black text-lg tracking-tight uppercase">Elite<span className="text-primary italic">AutoCare</span></span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
              Premium auto service workshop. Expert technicians, real-time tracking, transparent pricing — your car's trusted care partner.
            </p>
            <div className="mt-5 space-y-2">
              <a href="tel:+15551234567" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <Phone size={14} className="text-primary" /> +1 (555) 123-4567
              </a>
              <a href="mailto:service@carecarepro.com" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <Mail size={14} className="text-primary" /> service@carecarepro.com
              </a>
              <div className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin size={14} className="text-primary mt-0.5 flex-shrink-0" /> 123 Main St, Downtown Auto Center, Metro City
              </div>
            </div>
          </div>

          {/* Links */}
          {Object.entries(LINKS).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-semibold text-sm mb-3">{title}</h3>
              <ul className="space-y-2">
                {links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm text-muted-foreground hover:text-primary transition-colors">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <span>© {new Date().getFullYear()} EliteAutoCare. All rights reserved.</span>
          <div className="flex gap-1">
            <span>Business Hours: Mon–Sat 8AM–7PM</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

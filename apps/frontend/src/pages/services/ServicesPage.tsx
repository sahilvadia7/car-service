import React from 'react';
import { Settings, Droplet, BatteryCharging, ShieldAlert, Activity, Snowflake, Wrench, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

const ICON_MAP: Record<string, React.ReactNode> = {
  Settings: <Settings className="w-8 h-8" />,
  Wrench: <Wrench className="w-8 h-8" />,
  BatteryCharging: <BatteryCharging className="w-8 h-8" />,
  Snowflake: <Snowflake className="w-8 h-8" />,
  Activity: <Activity className="w-8 h-8" />,
  ShieldAlert: <ShieldAlert className="w-8 h-8" />,
  Droplet: <Droplet className="w-8 h-8" />,
};

const COLOR_MAP: Record<string, string> = {
  'General Maintenance': "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
  'Mechanical Repair': "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  'Electrical & Battery': "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400",
  'AC & Heating': "bg-cyan-100 text-cyan-600 dark:bg-cyan-900/30 dark:text-cyan-400",
};

const FALLBACK_SERVICES = [
  {
    id: 1,
    name: "General Maintenance",
    description: "Comprehensive checkups, oil changes, and fluid top-offs to keep your car running smoothly.",
    icon_name: "Settings",
    category_name: "General Maintenance",
    base_price: "89.00"
  },
  {
    id: 2,
    name: "Oil Change",
    description: "Premium synthetic and conventional oil change services including a free multi-point inspection.",
    icon_name: "Droplet",
    category_name: "General Maintenance",
    base_price: "49.00"
  },
  {
    id: 3,
    name: "Battery Service",
    description: "Battery testing, terminal cleaning, and replacement with high-quality units.",
    icon_name: "BatteryCharging",
    category_name: "Electrical & Battery",
    base_price: "29.00"
  },
  {
    id: 4,
    name: "Brake Repair",
    description: "Pad replacement, rotor resurfacing, and brake fluid flushes for your safety.",
    icon_name: "ShieldAlert",
    category_name: "Mechanical Repair",
    base_price: "129.00"
  },
  {
    id: 5,
    name: "Engine Diagnostics",
    description: "Check engine light scanning and comprehensive computer diagnostics.",
    icon_name: "Activity",
    category_name: "Mechanical Repair",
    base_price: "99.00"
  },
  {
    id: 6,
    name: "A/C Services",
    description: "Air conditioning system checks, leak detection, and refrigerant recharges.",
    icon_name: "Snowflake",
    category_name: "AC & Heating",
    base_price: "149.00"
  }
];

export default function ServicesPage() {
  const navigate = useNavigate();

  const { data: categories } = useQuery({
    queryKey: ['service-categories'],
    queryFn: async () => { const { data } = await api.get('/services/categories'); return data; }
  });

  const { data: dbServices, isLoading } = useQuery({
    queryKey: ['services-list'],
    queryFn: async () => { const { data } = await api.get('/services'); return data; }
  });

  const services = dbServices && dbServices.length > 0 
    ? dbServices.map((s: any) => {
        const cat = categories?.find((c: any) => c.id === s.category_id);
        return {
          id: s.id,
          name: s.name,
          description: s.description,
          icon_name: cat?.icon || 'Settings',
          category_name: cat?.name || 'General',
          base_price: s.base_price
        };
      })
    : FALLBACK_SERVICES;

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  return (
    <div className="w-full bg-background text-foreground">
      {/* ────── HERO SECTION ────── */}
      <section className="relative w-full min-h-[70vh] flex items-center justify-center bg-slate-950">
        <img
          src="/images/hero_car_luxury.jpg"
          alt="Our Services"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-950/50 to-transparent" />
        <div className="relative z-10 text-center max-w-2xl">
          <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight mb-4">
            Premium Car Services
          </h1>
          <p className="text-lg text-slate-300 mb-6">
            Expert care for every make and model. Choose a service below to book an appointment instantly.
          </p>
        </div>
      </section>

      {/* ────── SERVICE GRID ────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service: any, idx: number) => {
            const colorClass = COLOR_MAP[service.category_name] || "bg-muted text-muted-foreground";
            const iconElement = ICON_MAP[service.icon_name] || <Settings className="w-8 h-8" />;
            return (
              <div
                key={service.id}
                className={`group bg-card border border-border rounded-2xl p-8 hover:shadow-2xl hover:border-primary/50 transition-all duration-200 cursor-pointer flex flex-col animate-fadeInUp stagger-${(idx % 5) + 1}`}
                onClick={() => navigate(`/book?service=${service.id}`)}
              >
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 ${colorClass}`}> 
                  {iconElement}
                </div>
                <h3 className="text-2xl font-bold mb-3 text-foreground">{service.name}</h3>
                <p className="text-muted-foreground mb-6 flex-1 font-medium leading-relaxed">{service.description}</p>
                <div className="flex items-center justify-between border-t border-border pt-6 mt-auto">
                  <span className="font-semibold text-lg">From ₹{parseFloat(service.base_price).toFixed(2)}</span>
                  <span className="text-primary font-medium group-hover:underline">Book Now &rarr;</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

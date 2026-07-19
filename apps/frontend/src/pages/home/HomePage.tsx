import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ArrowRight, Star, CheckCircle, Zap, Shield, Clock, Sparkles, 
  Wrench, Phone, ChevronRight, Play, Award, Users, Car, Gauge, 
  ShieldCheck, CalendarCheck, MapPin, Timer, HeartHandshake,
  X, Settings
} from 'lucide-react';

/* ────────────────────────────────────────────────────────────────
   DATA
   ──────────────────────────────────────────────────────────────── */

const STATS = [
  { value: 12000, suffix: '+', label: 'Cars Serviced', icon: <Car size={20} /> },
  { value: 98, suffix: '%', label: 'Customer Satisfaction', icon: <HeartHandshake size={20} /> },
  { value: 150, suffix: '+', label: 'Expert Technicians', icon: <Users size={20} /> },
  { value: 15, suffix: ' yrs', label: 'Industry Experience', icon: <Award size={20} /> },
];

const SERVICES = [
  { icon: '🛢️', title: 'Full Service', desc: 'Complete oil change, filter replacement, fluid top-ups & comprehensive 80-point vehicle inspection.', price: '₹149', tag: 'Most Popular' },
  { icon: '🛞', title: 'Brake Service', desc: 'Premium brake pad replacement, rotor inspection & full hydraulic system pressure check.', price: '₹99', tag: null },
  { icon: '💻', title: 'Advanced Diagnostics', desc: 'Full ECU scanning across all vehicle systems with detailed fault code report.', price: '₹59', tag: null },
  { icon: '❄️', title: 'AC / Climate', desc: 'Refrigerant recharge, cabin filter replacement & full climate control system check.', price: '₹79', tag: null },
  { icon: '🔋', title: 'Battery & Electrical', desc: 'Battery load test, terminal cleaning, alternator check & wiring diagnostics.', price: '₹49', tag: 'Quick Service' },
  { icon: '🚗', title: 'Tyres & Alignment', desc: 'Tyre rotation, wheel balancing, computerised 4-wheel alignment & pressure check.', price: '₹69', tag: null },
];

const PROCESS_STEPS = [
  { n: '01', title: 'Book Online', desc: 'Select your service, pick a convenient time slot — done in under 2 minutes.', icon: <CalendarCheck size={22} /> },
  { n: '02', title: 'Drop Off', desc: 'Drive in or use our free pickup. We check your vehicle in and create a digital service order.', icon: <MapPin size={22} /> },
  { n: '03', title: 'Track Live', desc: 'Get real-time status updates, photos & technician notes directly to your dashboard.', icon: <Timer size={22} /> },
  { n: '04', title: 'Drive Away', desc: 'Collect your serviced vehicle with a detailed digital invoice & service history.', icon: <Gauge size={22} /> },
];

const TESTIMONIALS = [
  { name: 'Rahul S.', role: 'Tesla Model 3 Owner', rating: 5, text: 'The live status updates are a game changer. I knew exactly when my car was ready. No surprises on the bill either — completely transparent.', avatar: 'RS' },
  { name: 'Priya P.', role: 'BMW X5 Owner', rating: 5, text: 'Booked in 2 minutes, got confirmation email instantly. The workshop is immaculate. These guys are true professionals.', avatar: 'PP' },
  { name: 'James M.', role: 'Mercedes GLC Owner', rating: 5, text: 'Transparent pricing, certified parts, expert technicians. Best auto service experience I\'ve had in over 15 years.', avatar: 'JM' },
  { name: 'Sarah K.', role: 'Audi Q7 Owner', rating: 5, text: 'I love that I can track every step of my service in real-time. The pickup and drop-off service is incredibly convenient.', avatar: 'SK' },
];

const TRUST_FEATURES = [
  { icon: <Shield size={28} />, title: 'OEM Genuine Parts', desc: 'Only manufacturer-grade parts with full warranty coverage' },
  { icon: <Zap size={28} />, title: 'Same-Day Service', desc: 'Most standard services completed within the same day' },
  { icon: <Clock size={28} />, title: 'On-Time Guarantee', desc: 'We promise delivery within your agreed time window' },
  { icon: <ShieldCheck size={28} />, title: '12-Month Warranty', desc: 'All labour & parts backed by our comprehensive warranty' },
];

/* ────────────────────────────────────────────────────────────────
   ANIMATED COUNTER HOOK
   ──────────────────────────────────────────────────────────────── */
function useCountUp(target: number, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const start = performance.now();
          const animate = (now: number) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);

  return { count, ref };
}

/* ────────────────────────────────────────────────────────────────
   COMPONENT
   ──────────────────────────────────────────────────────────────── */
export default function HomePage() {
  const navigate = useNavigate();
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  
  // Floating Menu State
  const [floatingMenuOpen, setFloatingMenuOpen] = useState(false);
  const floatingMenuRef = useRef<HTMLDivElement>(null);

  // Auto-rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Click outside to close floating menu
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (floatingMenuRef.current && !floatingMenuRef.current.contains(e.target as Node)) {
        setFloatingMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex flex-col overflow-hidden">
      {/* Keyframe animations */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-14px); }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-40px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-shimmer {
          background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 50%, transparent 100%);
          background-size: 200% 100%;
          animation: shimmer 3s ease-in-out infinite;
        }
        .animate-fadeInUp { animation: fadeInUp 0.8s ease-out forwards; }
        .animate-scaleIn { animation: scaleIn 0.6s ease-out forwards; }
        .animate-slideInLeft { animation: slideInLeft 0.7s ease-out forwards; }
        .stagger-1 { animation-delay: 0.1s; opacity: 0; }
        .stagger-2 { animation-delay: 0.2s; opacity: 0; }
        .stagger-3 { animation-delay: 0.3s; opacity: 0; }
        .stagger-4 { animation-delay: 0.4s; opacity: 0; }
        .stagger-5 { animation-delay: 0.5s; opacity: 0; }
      `}</style>

      {/* ═══════════════════════════════════════════════════════════
          FLOATING QUICK ACTION MENU
          ═══════════════════════════════════════════════════════════ */}
      <div ref={floatingMenuRef} className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        <div className={`flex flex-col gap-2 p-3 bg-card/95 backdrop-blur-xl border border-border rounded-2xl shadow-2xl transition-all duration-300 origin-bottom-right ${
          floatingMenuOpen ? 'scale-100 opacity-100' : 'scale-75 opacity-0 pointer-events-none'
        }`}>
          <div className="px-3 pb-2 pt-1 border-b border-border mb-1">
            <span className="text-[10px] font-black text-primary tracking-widest uppercase">Quick Actions</span>
          </div>
          <button onClick={() => navigate('/book')} className="flex items-center gap-3 w-full px-4 py-2.5 bg-primary text-primary-foreground hover:opacity-90 rounded-xl text-xs font-bold transition-colors">
            <CalendarCheck size={16} /> Book Service
          </button>
          <button onClick={() => navigate('/services')} className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-muted text-foreground rounded-xl text-xs font-bold transition-colors">
            <Wrench size={16} /> View Services
          </button>
          <a href="tel:+15551234567" className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-muted text-foreground rounded-xl text-xs font-bold transition-colors">
            <Phone size={16} /> Call Workshop
          </a>
        </div>

        <button 
          onClick={() => setFloatingMenuOpen(!floatingMenuOpen)}
          className={`w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 cursor-pointer border ${
            floatingMenuOpen 
              ? 'bg-card border-border text-foreground rotate-180' 
              : 'bg-primary border-primary text-primary-foreground hover:scale-105 shadow-primary/30'
          }`}
        >
          {floatingMenuOpen ? <X size={24} /> : <Settings size={24} className="animate-[spin_4s_linear_infinite]" />}
        </button>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          SECTION 1 — HERO (FIXED TO ENSURE DARK BACKGROUND & VISIBILITY)
          ═══════════════════════════════════════════════════════════ */}
      <section className="relative w-full min-h-[100vh] flex items-center overflow-hidden bg-slate-950">
        
        {/* Solid Dark Fallback + Image + Overlay Gradient */}
        <div className="absolute inset-0 z-0 bg-slate-950">
          <img
            src="/images/hero_car_luxury.jpg"
            alt="Premium Car Service"
            className="w-full h-full object-cover object-center scale-105 opacity-50"
          />
          {/* Robust gradient overlay ensures text pops even if image is missing */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-transparent" />
          {/* Noise texture overlay */}
          <div className="absolute inset-0 opacity-[0.04] bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20viewBox%3D%220%200%20256%20256%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cfilter%20id%3D%22n%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%220.9%22%20numOctaves%3D%224%22%20stitchTiles%3D%22stitch%22%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20filter%3D%22url(%23n)%22%2F%3E%3C%2Fsvg%3E')]" />
        </div>

        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-32 lg:py-0 w-full relative z-10">
          <div className="max-w-2xl space-y-8">
            
            {/* Badge */}
            <div className="animate-fadeInUp stagger-1 inline-flex items-center gap-2.5 px-5 py-2 rounded-full border border-white/10 bg-white/10 backdrop-blur-md text-white text-xs font-bold tracking-[0.15em] uppercase shadow-lg">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Premium Automotive Service Centre
            </div>

            {/* Headline */}
            <h1 className="animate-fadeInUp stagger-2 text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] text-white">
              Precision Care.
              <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-rose-400 via-red-500 to-orange-400">
                Perfect Performance.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="animate-fadeInUp stagger-3 text-base sm:text-lg text-slate-300 max-w-lg leading-relaxed font-medium">
              Experience the gold standard in transparent car servicing. Real-time logging, expert mechanics, certified OEM parts, and a no-surprises guarantee.
            </p>

            {/* CTAs */}
            <div className="animate-fadeInUp stagger-4 flex flex-col sm:flex-row items-start gap-4 pt-2">
              <button
                onClick={() => navigate('/book')}
                className="group relative px-8 py-4 bg-white text-slate-950 font-black rounded-2xl text-sm hover:bg-slate-100 transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] hover:shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:-translate-y-0.5 flex items-center gap-3 cursor-pointer overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-3">
                  Book Appointment
                  <ArrowRight size={18} className="group-hover:translate-x-1.5 transition-transform" />
                </span>
                <div className="absolute inset-0 animate-shimmer" />
              </button>

              <Link
                to="/services"
                className="group px-8 py-4 border border-white/20 text-white font-bold rounded-2xl text-sm hover:bg-white/10 hover:border-white/40 transition-all backdrop-blur-sm flex items-center gap-3"
              >
                Explore Services
                <ChevronRight size={16} className="text-white/60 group-hover:translate-x-1 group-hover:text-white transition-all" />
              </Link>
            </div>

            {/* Quick trust badges */}
            <div className="animate-fadeInUp stagger-5 flex flex-wrap items-center gap-6 pt-4 text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <span className="flex items-center gap-1.5"><CheckCircle size={14} className="text-emerald-400" /> Free Estimates</span>
              <span className="flex items-center gap-1.5"><CheckCircle size={14} className="text-emerald-400" /> Same-Day Service</span>
              <span className="flex items-center gap-1.5"><CheckCircle size={14} className="text-emerald-400" /> 12-Mo Warranty</span>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/40 animate-bounce z-10">
          <span className="text-[10px] font-bold tracking-widest uppercase">Scroll</span>
          <div className="w-5 h-8 rounded-full border-2 border-white/20 flex items-start justify-center p-1">
            <div className="w-1 h-2 bg-white/40 rounded-full animate-bounce" />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          SECTION 2 — ANIMATED STATS COUNTER BAR
          ═══════════════════════════════════════════════════════════ */}
      <section className="relative -mt-1 z-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 -mt-16">
            {STATS.map((s, i) => {
              const { count, ref } = useCountUp(s.value);
              return (
                <div
                  key={s.label}
                  ref={ref}
                  className="bg-card/95 backdrop-blur-xl border border-border rounded-2xl p-6 text-center shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group"
                >
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 text-primary mb-3 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                    {s.icon}
                  </div>
                  <div className="text-3xl md:text-4xl font-black tracking-tight text-foreground">
                    {count.toLocaleString()}{s.suffix}
                  </div>
                  <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1.5">{s.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          SECTION 3 — SERVICES GRID
          ═══════════════════════════════════════════════════════════ */}
      <section className="py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-bold tracking-[0.15em] uppercase">
              <Wrench size={12} /> Our Services
            </div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-foreground">
              Complete Workshop Care
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto leading-relaxed">
              From routine maintenance to complex diagnostics — every service backed by certified technicians and genuine OEM parts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES.map((svc) => (
              <div
                key={svc.title}
                className="group relative bg-card border border-border rounded-2xl p-7 hover:border-primary/40 hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-500 overflow-hidden"
              >
                {svc.tag && (
                  <div className="absolute top-4 right-4 px-2.5 py-1 rounded-lg bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-wider">
                    {svc.tag}
                  </div>
                )}
                <div className="text-4xl mb-5 group-hover:scale-110 transition-transform duration-300">{svc.icon}</div>
                <h3 className="font-black text-xl mb-2 tracking-tight text-foreground">{svc.title}</h3>
                <p className="text-sm text-muted-foreground mb-6 leading-relaxed">{svc.desc}</p>
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
                  <span className="text-lg font-black text-primary">From {svc.price}</span>
                  <Link to="/book" className="group/link flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-primary transition-colors">
                    Book Now <ArrowRight size={12} className="group-hover/link:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </div>
            ))}
          </div>

          <div className="text-center mt-14">
            <Link to="/services" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border text-foreground text-sm font-bold hover:bg-muted hover:border-primary/30 transition-all group">
              View All Services
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          SECTION 4 — FACILITY SHOWCASE
          ═══════════════════════════════════════════════════════════ */}
      <section className="py-28 px-6 bg-muted/30 border-y border-border relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[40vw] h-[40vw] bg-primary/5 blur-[120px] rounded-full -z-10" />

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-bold tracking-[0.15em] uppercase mb-5">
                <Sparkles size={12} /> World-Class Facility
              </div>
              <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-5 text-foreground">
                Built for<br />
                <span className="text-primary">precision.</span>
              </h2>
              <p className="text-muted-foreground leading-relaxed font-medium text-base">
                Every bay in our workshop is equipped with cutting-edge diagnostics, certified hoist systems, and real-time vehicle monitoring. We maintain a surgically clean environment for zero-contamination engine and electrical work.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: <CheckCircle size={18} />, text: 'ISO Certified Diagnostic Bays' },
                { icon: <CheckCircle size={18} />, text: 'HEPA Climate-Controlled Workshop' },
                { icon: <CheckCircle size={18} />, text: 'Advanced Calibration Equipment' },
                { icon: <CheckCircle size={18} />, text: 'Manager-Supervised QC Checks' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-card/80 border border-border">
                  <span className="text-primary flex-shrink-0">{item.icon}</span>
                  <span className="text-sm font-bold text-foreground">{item.text}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => navigate('/about')}
              className="group inline-flex items-center gap-2 text-sm font-black text-primary hover:underline underline-offset-4 cursor-pointer"
            >
              Learn more about our facility
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="relative group">
            <div className="rounded-3xl overflow-hidden border border-border shadow-2xl">
              <img
                src="/images/workshop_interior.jpg"
                alt="Premium auto service workshop"
                className="w-full h-full object-cover aspect-[4/3] group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="absolute -bottom-5 -left-3 sm:left-6 bg-card border border-border rounded-2xl p-4 shadow-2xl flex items-center gap-3">
              <div className="p-2.5 bg-primary rounded-xl text-primary-foreground">
                <Wrench size={18} />
              </div>
              <div>
                <div className="font-black text-sm text-foreground">8 Active Service Bays</div>
                <div className="text-[11px] text-muted-foreground font-semibold">Downtown Premium Centre</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          SECTION 5 — HOW IT WORKS
          ═══════════════════════════════════════════════════════════ */}
      <section className="py-28 px-6 relative">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-bold tracking-[0.15em] uppercase">
              <Play size={12} /> Simple Process
            </div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-foreground">How it works</h2>
            <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
              From booking to drive-away in four simple steps. No hassle, complete transparency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-[12.5%] right-[12.5%] h-[2px] bg-gradient-to-r from-primary/30 via-primary/50 to-primary/30" />
            {PROCESS_STEPS.map((step, i) => (
              <div key={step.n} className="relative text-center group">
                <div className="relative w-24 h-24 mx-auto mb-6">
                  <div className="absolute inset-0 rounded-full border-2 border-primary/20 group-hover:border-primary/60 transition-colors duration-300" />
                  <div className="absolute inset-2 rounded-full bg-card border border-border flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-all duration-500">
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="text-primary group-hover:text-primary-foreground transition-colors">{step.icon}</span>
                      <span className="text-[10px] font-black text-muted-foreground group-hover:text-primary-foreground/70 tracking-widest transition-colors">{step.n}</span>
                    </div>
                  </div>
                </div>
                <h3 className="font-black text-lg mb-2 tracking-tight text-foreground">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-[200px] mx-auto">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          SECTION 6 — TESTIMONIALS
          ═══════════════════════════════════════════════════════════ */}
      <section className="py-28 px-6 bg-muted/20 border-y border-border relative overflow-hidden">
        <div className="absolute bottom-0 left-0 w-[50vw] h-[50vw] bg-primary/5 blur-[150px] rounded-full -z-10" />

        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-bold tracking-[0.15em] uppercase">
              <Star size={12} /> Customer Reviews
            </div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-foreground">What owners say</h2>
          </div>

          <div className="max-w-3xl mx-auto mb-12">
            <div className="bg-card border border-border rounded-3xl p-8 sm:p-10 shadow-xl relative overflow-hidden transition-all duration-500">
              <div className="absolute top-6 right-8 text-8xl font-serif text-primary/10 leading-none select-none">"</div>
              <div className="flex gap-1 mb-5">
                {Array.from({ length: TESTIMONIALS[activeTestimonial].rating }).map((_, i) => (
                  <Star key={i} size={18} className="fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-lg sm:text-xl text-foreground/90 leading-relaxed font-medium mb-8 relative z-10">
                "{TESTIMONIALS[activeTestimonial].text}"
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-black shadow-lg">
                  {TESTIMONIALS[activeTestimonial].avatar}
                </div>
                <div>
                  <div className="font-black text-base text-foreground">{TESTIMONIALS[activeTestimonial].name}</div>
                  <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mt-0.5">{TESTIMONIALS[activeTestimonial].role}</div>
                </div>
              </div>
            </div>

            <div className="flex justify-center gap-2 mt-6">
              {TESTIMONIALS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveTestimonial(i)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    i === activeTestimonial ? 'w-8 bg-primary' : 'w-2 bg-border hover:bg-primary/40'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          SECTION 7 — TRUST FEATURES
          ═══════════════════════════════════════════════════════════ */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRUST_FEATURES.map((f) => (
              <div key={f.title} className="group text-center p-6 rounded-2xl hover:bg-card hover:border hover:border-border hover:shadow-xl transition-all duration-300">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 text-primary mb-4 group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-110 transition-all duration-300">
                  {f.icon}
                </div>
                <h3 className="font-black text-base mb-1.5 tracking-tight text-foreground">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          SECTION 8 — FINAL CTA
          ═══════════════════════════════════════════════════════════ */}
      <section className="py-28 px-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 blur-[150px] rounded-full -z-10" />
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-rose-500/5 blur-[120px] rounded-full -z-10" />

        <div className="max-w-3xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-bold tracking-[0.15em] uppercase">
            <Sparkles size={12} /> Get Started Today
          </div>

          <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-[1.1] text-foreground">
            Ready to experience
            <br />
            <span className="text-primary">precision care?</span>
          </h2>

          <p className="text-muted-foreground text-lg leading-relaxed max-w-xl mx-auto">
            Book in under 2 minutes. Receive instant email confirmation and live progress updates for complete peace of mind.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => navigate('/book')}
              className="group w-full sm:w-auto px-10 py-4.5 bg-primary text-primary-foreground font-black rounded-2xl text-base hover:bg-primary/90 shadow-xl shadow-primary/20 hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              Book Appointment
              <ArrowRight size={18} className="group-hover:translate-x-1.5 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/register')}
              className="w-full sm:w-auto px-10 py-4.5 border border-border text-foreground font-bold rounded-2xl text-base hover:bg-muted hover:border-primary/40 transition-all cursor-pointer"
            >
              Create Free Account
            </button>
          </div>

          <div className="flex items-center justify-center gap-6 pt-4 text-muted-foreground text-sm font-medium">
            <a href="tel:+15551234567" className="flex items-center gap-2 hover:text-primary transition-colors">
              <Phone size={14} /> +1 (555) 123-4567
            </a>
            <span className="w-1 h-1 rounded-full bg-border" />
            <span>Mon–Sat 8AM–7PM</span>
          </div>
        </div>
      </section>
    </div>
  );
}
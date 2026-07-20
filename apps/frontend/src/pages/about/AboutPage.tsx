import React from 'react';
import { Award, ShieldCheck, Users2, ShieldAlert, Cpu, HeartHandshake } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AboutPage() {
  const navigate = useNavigate();

  const values = [
    {
      icon: <Award className="w-6 h-6 text-primary" />,
      title: "Excellence in Craftsmanship",
      desc: "Our mechanics undergo rigorous diagnostic and manufacturer certifications. We believe every repair should be flawless."
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-primary" />,
      title: "Transparent Care",
      desc: "No hidden charges, mystery parts, or sudden fees. We log every action, part cost, and technician note in your digital dashboard."
    },
    {
      icon: <Users2 className="w-6 h-6 text-primary" />,
      title: "Customer Centricity",
      desc: "From smart notifications to easy intake and approvals, our entire workflow is engineered around saving your time."
    },
    {
      icon: <Cpu className="w-6 h-6 text-primary" />,
      title: "Modern Diagnostics",
      desc: "We utilize modern OBD-II scanners and vehicle history tracking to diagnose underlying issues before they turn into major breakages."
    }
  ];

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <span className="text-xs font-bold text-primary uppercase tracking-widest bg-primary/10 px-3 py-1.5 rounded-full">Who We Are</span>
        <h1 className="text-4xl md:text-6xl font-black tracking-tight mt-6 mb-6">
          Pioneering Next-Gen Automotive Care.
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          EliteAutoCare was built with a single objective: to transform the standard car repair experience. We blend certified automotive expertise with digital transparency, giving you real-time status updates and direct control over your vehicle repairs.
        </p>
      </div>

      {/* Bento Grid Core Values */}
      <div className="mb-20">
        <h2 className="text-3xl font-extrabold tracking-tight text-center mb-12">Our Core Pillars</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {values.map((v, i) => (
            <div key={i} className="flex gap-4 p-6 bg-card border border-border rounded-2xl hover:border-primary/30 transition-all">
              <div className="p-3 bg-primary/10 rounded-xl h-fit">
                {v.icon}
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">{v.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{v.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Statistics Banner */}
      <div className="bg-primary/5 border border-primary/10 rounded-3xl p-8 sm:p-12 mb-20 text-center">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { val: "10,000+", lbl: "Cars Serviced" },
            { val: "99.8%", lbl: "Customer Satisfaction" },
            { val: "15+", lbl: "Certified Master Techs" },
            { val: "100%", lbl: "Transparent Invoices" }
          ].map((stat, i) => (
            <div key={i}>
              <div className="text-3xl sm:text-4xl font-black text-primary mb-2">{stat.val}</div>
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{stat.lbl}</div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA section */}
      <div className="text-center max-w-xl mx-auto">
        <h2 className="text-3xl font-extrabold mb-4">Ready to experience transparent care?</h2>
        <p className="text-muted-foreground mb-8">Schedule your multi-point checkup or oil change with our experts today.</p>
        <button 
          onClick={() => navigate('/book')}
          className="px-8 py-3 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg hover:bg-primary/90 transition-all cursor-pointer"
        >
          Book Now
        </button>
      </div>
    </div>
  );
}

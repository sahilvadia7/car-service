import React, { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { Car } from 'lucide-react';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const hydrate = useAuthStore((s) => s.hydrate);
  const isHydrating = useAuthStore((s) => s.isHydrating);

  useEffect(() => {
    hydrate();
  }, []);

  if (isHydrating) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-primary/10 text-primary rounded-2xl">
            <Car size={32} />
          </div>
          <span className="font-extrabold text-3xl tracking-tight">
            Elite<span className="text-primary">AutoCare</span>
          </span>
        </div>
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}

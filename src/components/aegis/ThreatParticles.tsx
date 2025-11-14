"use client";

import { useMemo } from "react";

const ThreatParticles = ({ count = 30 }: { count?: number }) => {
  const particles = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      duration: `${Math.random() * 4 + 3}s`, // 3s to 7s
      delay: `${Math.random() * 5}s`, // 0s to 5s
    }));
  }, [count]);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 h-full w-full overflow-hidden">
      {particles.map(p => (
        <div
          key={p.id}
          className="animate-fly-across absolute h-0.5 w-8 bg-gradient-to-r from-transparent via-destructive to-transparent"
          style={{
            top: p.top,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
};

export default ThreatParticles;

"use client";

import { useSpring, animated } from '@react-spring/web';

interface ThreatMeterProps {
  score: number;
}

export default function ThreatMeter({ score }: ThreatMeterProps) {
  const getBarColor = (s: number) => {
    if (s < 40) return 'bg-accent';
    if (s < 75) return 'bg-chart-4';
    return 'bg-destructive';
  };

  const { height, number } = useSpring({
    from: { height: '0%', number: 0 },
    to: { height: `${score}%`, number: score },
    config: { mass: 1, tension: 180, friction: 25 },
  });

  return (
    <div className="flex h-full w-full flex-col items-center justify-end gap-4">
      <div className="relative h-24 w-24 rounded-full border-4 border-muted flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden rounded-full">
            <animated.div
            className={`absolute bottom-0 left-0 right-0 ${getBarColor(score)}`}
            style={{ height }}
            />
        </div>
        <div className="relative h-full w-full flex items-center justify-center">
          <animated.div className="text-4xl font-bold text-foreground">
            {number.to(n => n.toFixed(0))}
          </animated.div>
        </div>
      </div>
    </div>
  );
}

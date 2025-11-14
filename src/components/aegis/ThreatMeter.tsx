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
      <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Threat Meter</h3>
      <div className="relative h-48 w-24 rounded-t-lg bg-card-foreground/5 p-2">
        <animated.div
          className={`absolute bottom-0 left-0 right-0 rounded-t-md ${getBarColor(score)}`}
          style={{ height }}
        />
        <div className="relative h-full">
          <animated.div className="absolute bottom-0 w-full text-center text-4xl font-bold text-background mix-blend-plus-lighter [text-shadow:_0_1px_2px_rgb(0_0_0_/_0.5)]">
            {number.to(n => n.toFixed(0))}
          </animated.div>
        </div>
      </div>
    </div>
  );
}

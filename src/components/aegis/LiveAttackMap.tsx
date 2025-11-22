"use client";

import { cn } from "@/lib/utils";
import type { Threat } from "@/lib/types";

const locations = [
  { name: 'N. America', x: 20, y: 35 },
  { name: 'S. America', x: 30, y: 65 },
  { name: 'Europe', x: 50, y: 30 },
  { name: 'N. Asia', x: 75, y: 25 },
  { name: 'S. Asia', x: 68, y: 55 },
  { name: 'Oceania', x: 85, y: 70 },
];

const target = { x: 45, y: 45 }; // Our location

const AttackArc = ({ from, delay }: { from: { x: number; y: number }, delay: number }) => {
  const id = `arc-${from.x}-${from.y}`;
  return (
    <svg className="absolute inset-0 w-full h-full overflow-visible">
      <defs>
        <radialGradient id={`grad-${id}`}>
          <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="1" />
          <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d={`M ${from.x},${from.y} C ${(from.x + target.x) / 2},${(from.y + target.y) / 2 - 20} ${(from.x + target.x) / 2},${(from.y + target.y) / 2 - 20} ${target.x},${target.y}`}
        stroke="hsl(var(--border))"
        strokeWidth="0.5"
        fill="none"
        strokeDasharray="2 4"
      />
      <circle
        cx={from.x}
        cy={from.y}
        r="1"
        fill={`url(#grad-${id})`}
        className="animate-pulse"
      />
      <circle r="1.5" fill="hsl(var(--primary))" className="shadow-lg">
        <animateMotion
          dur="3s"
          repeatCount="indefinite"
          begin={`${delay}s`}
          path={`M ${from.x},${from.y} C ${(from.x + target.x) / 2},${(from.y + target.y) / 2 - 20} ${(from.x + target.x) / 2},${(from.y + target.y) / 2 - 20} ${target.x},${target.y}`}
          calcMode="spline"
          keyTimes="0;1"
          keySplines="0.4 0 0.2 1"
        />
      </circle>
    </svg>
  );
};

export default function LiveAttackMap({ latestThreat }: { latestThreat: Threat }) {
  const isAttack = latestThreat.type !== 'Normal' && latestThreat.type !== 'Port Scan';

  return (
    <div className="relative h-full min-h-[300px] w-full rounded-lg bg-card-foreground/5 p-4 overflow-hidden">
        {/* World Map SVG background */}
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1000 500"
            className="absolute inset-0 h-full w-full object-cover text-card-foreground/10"
            preserveAspectRatio="xMidYMid slice"
        >
            <path d="M998 488c-3-13-13-24-31-31-28-11-29-32-8-56 22-25 21-55-1-78-19-21-34-45-42-72-10-31-3-63 16-90 19-27 34-56 38-89 2-13 2-25 1-38-12-1-24 1-36 2-11 1-22 1-34-1-17-2-33-10-44-24-11-14-14-32-10-48 10-45-21-85-62-97-36-10-74 0-101 26-26 25-40 60-40 96 0 13-1 26-3 38-12 5-25 8-38 9-13 1-26 0-38-2-12-2-24-6-35-11l-3-1c-10-4-20-8-30-10-23-6-46-3-69 4-22 7-42 19-59 36-15 15-28 32-41 49-11 15-23 30-38 42-19 15-42 24-66 26-24 2-48-3-71-12-23-9-44-22-62-39-16-15-29-33-39-52-12-23-17-48-15-73 1-25 8-50 22-72 17-27 39-51 68-68 28-17 60-26 93-27 10-1 21 0 31 2 12 2 24 5 36 9 12 4 24 7 36 8 38 4 75-10 103-39 27-28 40-66 35-104-5-34-26-65-56-83-29-18-64-21-97-9-27 10-49 32-62 57-12 23-16 50-13 76 3 24 13 47 28 66 18 22 41 39 67 49 26 10 54 15 82 14 26-1_53-4_79-11 25-6 50-17 71-33 19-14 36-32 49-53 11-18 19-39 24-60 5-23 7-47 5-71-3-28-14-55-32-78-19-22-44-41-72-52-29-11-60-15-91-11-29 4-58 15-81 33-22 17-40 39-52 64-11 23-16 48-15 74 1 23 8 46 20 67 12 21 29 39 49 53s44 24 68 28c25 4 50 2 75-5s49-19 69-36c18-15 33-34 44-55 10-20 16-41 18-63 3-23 1-47-5-69-6-23-16-45-31-64-14-18-32-34-52-45-20-11-42-18-64-20-23-2-45 1-67 8-22 7-43 18-60 33-17 15-31 33-41 53-11 22-17 46-17 71 0 26 6 52 17 76 11 24 28 46 49 63 21 17 46 30 73 37 27 6 55 7 83 2 27-5 53-16 75-32 21-16 39-36 53-60 13-23 21-48 24-74 3-26 1-52-5-76-13-27-23-44-42-61-18-16-33-28-50-37-18-9-38-14-58-16-20-1-40 1-60 6-20 6-39 14-57 26-17 11-33 18-48 22-15 4-30 6-44 5-15-1-29-1-43 2-14 3-28 7-41 14-13 7-26 12-38 15-25 4-50 4-75-1-12-10-24-17-35-23-10-6-21-11-32-15-22-8-44-12-67-12-23-1-46 3-68 11-22 8-42 20-59 36-16 16-29 36-39 58-10 22-14 46-14 71 0 25 5 49 14 72 9 23 23 45 41 63s40 33 65 44c25 11 52 17 80 18 28 1 56-4 83-14 26-10 51-25 72-46 20-19 36-43 48-69 11-26 17-54 18-83 1-28-4-56-14-82-10-26-25-50-45-70s-45-36-70-45c-25-10-52-14-79-12-27 2-53 10-77 22-23 12-43 29-59 49-16 20-27 44-33 70-6 26-6 53 0 80 6 27 12 53 23 78 12 25 24 49 39 71 16 23 35 44 57 62 22 18 48 33 76 43 28 10 58 15 88 14 30-1 60-8 88-21 28-13 53-32 75-55 21-24 38-52 49-83 11-31 16-64 16-98v-32c-1-31-9-61-24-88-16-28-39-52-68-70-29-19-63-31-97-36-35-5-69 7-95 29-26 22-44 53-50 88 4 23 12 45 25 64 13 19 30 36 50 49 20 13 42 23 66 28 24 5 49 5 73 0 24-5 48-15 68-30 20-15 37-34 49-56 12-22 19-47 21-72 1-26-6-52-17-76-13-24-22-42-39-56-20-22-35-43-43-64-8-22-10-44-6-67 4-22 14-43 29-61 15-18 35-33 58-44s49-17 73-16c25 1 50 8 72 20 22 12 42 28 57 semifinal."></path>
        </svg>
        <div className="relative w-full h-full" viewBox="0 0 100 100" >
            {/* Target Location */}
            <div
                className="absolute w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/50"
                style={{ left: `${target.x}%`, top: `${target.y}%` }}
            >
                <div className="w-full h-full rounded-full bg-primary animate-ping"></div>
            </div>

            {isAttack && latestThreat.source && (
                 <AttackArc from={latestThreat.source} delay={0} />
            )}

            {/* Static background locations */}
            {locations.map((loc, index) => (
                <div key={index}
                    className="absolute w-1 h-1 bg-card-foreground/20 rounded-full -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${loc.x}%`, top: `${loc.y}%` }}
                />
            ))}
        </div>
        <div className="absolute bottom-2 left-2 p-2 rounded-md bg-background/50 backdrop-blur-sm text-xs">
            <p>Target: US-Central</p>
            <p>Source: {latestThreat.source?.name ?? 'Scanning...'}</p>
        </div>
    </div>
  );
}

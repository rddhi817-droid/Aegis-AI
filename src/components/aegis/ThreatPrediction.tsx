"use client";

import { useEffect, useState } from 'react';
import { getThreatPredictions } from '@/app/actions';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import type { Threat } from '@/lib/types';
import { AlertTriangle, ShieldAlert, FileKey, Loader2 } from 'lucide-react';

interface ThreatPredictionProps {
  threatHistory: Threat[];
}

interface Predictions {
  futureAttack: number;
  accountCompromise: number;
  dataTheft: number;
}

const PredictionItem = ({
  icon: Icon,
  label,
  value,
  isLoading,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  isLoading: boolean;
}) => {
  const getProgressColor = (val: number) => {
    if (val > 70) return 'bg-destructive';
    if (val > 40) return 'bg-chart-4';
    return 'bg-accent';
  };

  return (
    <div className="flex items-center gap-4">
      <Icon className="h-6 w-6 text-muted-foreground" />
      <div className="flex-1 space-y-1">
        <div className="flex justify-between text-sm">
          <span className="font-medium">{label}</span>
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <span className="font-semibold text-foreground">{value.toFixed(0)}%</span>
          )}
        </div>
        {isLoading ? (
          <Skeleton className="h-2 w-full" />
        ) : (
          <Progress value={value} className="h-2" indicatorClassName={getProgressColor(value)} />
        )}
      </div>
    </div>
  );
};

export default function ThreatPrediction({ threatHistory }: ThreatPredictionProps) {
  const [predictions, setPredictions] = useState<Predictions | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const relevantHistory = threatHistory.map(({ type, anomalyScore, timestamp }) => ({
      type,
      anomalyScore,
      timestamp,
    }));

    getThreatPredictions({ threatHistory: relevantHistory })
      .then(setPredictions)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [threatHistory]);

  return (
    <div className="space-y-4">
      <PredictionItem
        icon={AlertTriangle}
        label="Future Attack"
        value={predictions?.futureAttack ?? 0}
        isLoading={isLoading}
      />
      <PredictionItem
        icon={ShieldAlert}
        label="Account Compromise"
        value={predictions?.accountCompromise ?? 0}
        isLoading={isLoading}
      />
      <PredictionItem
        icon={FileKey}
        label="Data Theft"
        value={predictions?.dataTheft ?? 0}
        isLoading={isLoading}
      />
    </div>
  );
}

// Add a new property to Progress component to allow custom indicator color
declare module "react" {
    interface HTMLAttributes<T> extends AriaAttributes, DOMAttributes<T> {
      indicatorClassName?: string;
    }
}

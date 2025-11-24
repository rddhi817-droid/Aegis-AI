
"use client";

import { useEffect, useState, useMemo } from 'react';
import { getNetworkSecurityScore } from '@/app/actions';
import { Skeleton } from '@/components/ui/skeleton';
import type { Threat, Vulnerability } from '@/lib/types';
import { Loader2 } from 'lucide-react';

interface NetworkSecurityScoreProps {
  threatHistory: Threat[];
  vulnerabilities: Vulnerability[];
}

interface ScoreResult {
  grade: string;
  explanation: string;
}

export default function NetworkSecurityScore({ threatHistory, vulnerabilities }: NetworkSecurityScoreProps) {
  const [score, setScore] = useState<ScoreResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    
    // We only want to re-calculate if the inputs have meaningful changes.
    if (vulnerabilities.length === 0) {
      // Set a default good score if no vulnerabilities are found yet.
      setScore({
          grade: 'A+',
          explanation: 'No vulnerabilities detected and network traffic appears normal. Your security posture is strong.'
      });
      setIsLoading(false);
      return;
    }

    const relevantThreats = threatHistory.map(({ type, anomalyScore }) => ({ type, anomalyScore }));
    const relevantVulnerabilities = vulnerabilities.map(({ vulnerability, severity }) => ({ vulnerability, severity }));

    getNetworkSecurityScore({ 
        threatHistory: relevantThreats,
        vulnerabilities: relevantVulnerabilities
     })
      .then(setScore)
      .catch(console.error)
      .finally(() => setIsLoading(false));

  }, [threatHistory, vulnerabilities]);

  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return 'text-green-400';
    if (grade.startsWith('B')) return 'text-yellow-400';
    if (grade.startsWith('C')) return 'text-orange-400';
    return 'text-red-500';
  }

  return (
    <div className="space-y-4">
        {isLoading ? (
            <div className="flex flex-col items-center justify-center space-y-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
            </div>
        ) : score && (
            <div className="flex flex-col items-center justify-center space-y-2 text-center">
                <div className="relative flex h-32 w-32 items-center justify-center rounded-full bg-card-foreground/5">
                    <p className={`text-6xl font-bold ${getGradeColor(score.grade)}`}>
                        {score.grade}
                    </p>
                </div>
                <p className="text-sm text-muted-foreground px-4">
                    {score.explanation}
                </p>
            </div>
        )}
    </div>
  );
}

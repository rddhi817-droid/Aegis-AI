"use client";

import { useEffect, useState } from 'react';
import { getThreatExplanation } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import type { Threat } from '@/lib/types';
import { Loader2 } from 'lucide-react';

interface AiInsightDialogProps {
  threat: Threat | null;
  onOpenChange: (open: boolean) => void;
}

export default function AiInsightDialog({ threat, onOpenChange }: AiInsightDialogProps) {
  const [explanation, setExplanation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (threat) {
      setIsLoading(true);
      setExplanation('');
      getThreatExplanation({
        attackType: threat.type,
        trafficData: threat.trafficData,
      })
        .then(result => setExplanation(result.explanation))
        .catch(error => {
          console.error(error);
          toast({
            title: 'Error',
            description: 'Could not fetch AI insight.',
            variant: 'destructive',
          });
        })
        .finally(() => setIsLoading(false));
    }
  }, [threat, toast]);

  const isOpen = !!threat;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>AI Insight: {threat?.type}</DialogTitle>
          <DialogDescription>
            An AI-powered explanation of the threat classification based on simulated network data.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4 text-sm">
            <h4 className="font-semibold text-foreground">Simulated Traffic Data</h4>
            <p className="font-code text-muted-foreground bg-black/20 p-4 rounded-md">{threat?.trafficData}</p>
            <Separator />
            <h4 className="font-semibold text-foreground">Expert Explanation</h4>
            {isLoading && (
                <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                </div>
            )}
            {explanation && <p className="leading-relaxed">{explanation}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}

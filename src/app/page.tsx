"use client";

import * as React from "react";
import type { GenerateAttackSimulationInput } from "@/ai/flows/generate-attack-simulation";
import { runAttackSimulation } from "@/app/actions";
import AiInsightDialog from "@/components/aegis/AiInsightDialog";
import AnomalyGraph from "@/components/aegis/AnomalyGraph";
import Header from "@/components/aegis/Header";
import SimulationControls from "@/components/aegis/SimulationControls";
import StatusHeatmap from "@/components/aegis/StatusHeatmap";
import ThreatHistory from "@/components/aegis/ThreatHistory";
import ThreatMeter from "@/components/aegis/ThreatMeter";
import ThreatParticles from "@/components/aegis/ThreatParticles";
import Chat from "@/components/aegis/Chat";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import type { AnomalyDataPoint, AttackType, Threat } from "@/lib/types";
import AuthGuard from "@/components/aegis/AuthGuard";


// Function to generate some initial "normal" data
const generateInitialData = (): AnomalyDataPoint[] => {
  const data = [];
  const now = new Date();
  for (let i = 10; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60000);
    data.push({
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      score: Math.floor(Math.random() * 5) + 1, // Low scores for normal traffic
    });
  }
  return data;
};

function AegisAiDashboard() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [showParticles, setShowParticles] = React.useState(false);
  const [threatHistory, setThreatHistory] = React.useState<Threat[]>([]);
  const [anomalyHistory, setAnomalyHistory] = React.useState<AnomalyDataPoint[]>(generateInitialData());
  const [currentInsight, setCurrentInsight] = React.useState<Threat | null>(null);

  const { toast } = useToast();

  const handleSimulation = async (values: GenerateAttackSimulationInput) => {
    setIsLoading(true);
    setShowParticles(true);
    try {
      const result = await runAttackSimulation(values);
      const newThreat = createThreatFromResult(result, values.attackType as AttackType);

      setThreatHistory(prev => [newThreat, ...prev].slice(0, 10));
      setAnomalyHistory(prev => [...prev.slice(-9), { time: newThreat.timestamp, score: newThreat.anomalyScore }]);

      toast({
        title: "Threat Detected!",
        description: `Simulated ${values.attackType} attack is being analyzed.`,
        variant: values.attackType === 'Port Scan' ? "default" : "destructive",
      });
      
    } catch (error) {
      console.error("Simulation failed:", error);
      toast({
        title: "Simulation Failed",
        description: "Could not generate attack simulation. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setTimeout(() => setShowParticles(false), 7000); // Particles last for 7 seconds
    }
  };

  const createThreatFromResult = (result: { trafficPattern: string; explanation: string; }, attackType: AttackType): Threat => {
    let score;
    switch(attackType) {
      case 'DoS': score = Math.floor(Math.random() * 10) + 90; break;
      case 'Brute Force': score = Math.floor(Math.random() * 15) + 80; break;
      case 'Botnet': score = Math.floor(Math.random() * 15) + 85; break;
      case 'Port Scan': score = Math.floor(Math.random() * 20) + 40; break;
      default: score = Math.floor(Math.random() * 10);
    }
    return {
      id: new Date().toISOString(),
      type: attackType,
      anomalyScore: score,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      trafficData: result.trafficPattern,
    };
  };

  const latestThreat = threatHistory[0] ?? { type: 'Normal', anomalyScore: anomalyHistory[anomalyHistory.length-1]?.score ?? 5, trafficData: 'Normal traffic patterns observed.'};

  return (
    <>
      <div className="flex min-h-screen w-full flex-col bg-background">
        {showParticles && <ThreatParticles />}
        <Header />
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Live Attack Simulation</CardTitle>
              </CardHeader>
              <CardContent>
                <SimulationControls onSubmit={handleSimulation} isLoading={isLoading} />
              </CardContent>
            </Card>
            <Card className="flex flex-col items-center justify-center p-6">
              <ThreatMeter score={latestThreat.anomalyScore} />
            </Card>
            <Card>
               <StatusHeatmap threat={latestThreat} />
            </Card>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
            <Card className="lg:col-span-4">
              <CardHeader>
                <CardTitle>Historical Anomaly Scores</CardTitle>
              </CardHeader>
              <CardContent>
                <AnomalyGraph data={anomalyHistory} />
              </CardContent>
            </Card>
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle>Threat History Log</CardTitle>
              </CardHeader>
              <CardContent>
                <ThreatHistory threats={threatHistory} onInsightClick={setCurrentInsight} />
              </CardContent>
            </Card>
          </div>
           <Card>
            <CardHeader>
              <CardTitle>Chat with Aegis AI</CardTitle>
            </CardHeader>
            <CardContent>
              <Chat />
            </CardContent>
          </Card>
        </main>
      </div>
      <AiInsightDialog threat={currentInsight} onOpenChange={() => setCurrentInsight(null)} />
    </>
  );
}


export default function AegisAiDashboardPage() {
  return (
    <AuthGuard>
      <AegisAiDashboard />
    </AuthGuard>
  );
}

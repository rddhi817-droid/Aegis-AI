
"use client";

import * as React from "react";
import type { GenerateAttackSimulationInput } from "@/ai/flows/generate-attack-simulation";
import { runAttackSimulation } from "@/app/actions";
import AiInsightDialog from "@/components/aegis/AiInsightDialog";
import AnomalyGraph from "@/components/aegis/AnomalyGraph";
import Header from "@/components/aegis/Header";
import StatusHeatmap from "@/components/aegis/StatusHeatmap";
import ThreatHistory from "@/components/aegis/ThreatHistory";
import ThreatMeter from "@/components/aegis/ThreatMeter";
import ThreatParticles from "@/components/aegis/ThreatParticles";
import ThreatPrediction from "@/components/aegis/ThreatPrediction";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import type { AnomalyDataPoint, AttackType, Threat, DetectionMethod, Vulnerability } from "@/lib/types";
import AuthGuard from "@/components/aegis/AuthGuard";
import { useInterval } from "@/hooks/use-interval";
import { ShieldCheck, Loader2, EyeOff, ShieldAlert } from "lucide-react";
import LiveAttackMap from "@/components/aegis/LiveAttackMap";
import VulnerabilityScan from "@/components/aegis/VulnerabilityScan";
import NetworkSecurityScore from "@/components/aegis/NetworkSecurityScore";
import ChatAssistant from "@/components/aegis/ChatAssistant";
import DarkWebMonitor from "@/components/aegis/DarkWebMonitor";


// Function to generate some initial "normal" data
const generateInitialData = (): AnomalyDataPoint[] => {
  const data = [];
  const now = new Date();
  for (let i = 10; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 5000).toISOString();
    data.push({
      time: time,
      score: Math.floor(Math.random() * 5) + 1, // Low scores for normal traffic
    });
  }
  return data;
};

const attackTypes: AttackType[] = ['DoS', 'Port Scan', 'Brute Force', 'Botnet', 'Unknown'];
const locations = [
  { name: 'N. America', x: 20, y: 35 },
  { name: 'S. America', x: 30, y: 65 },
  { name: 'Europe', x: 50, y: 30 },
  { name: 'N. Asia', x: 75, y: 25 },
  { name: 'S. Asia', x: 68, y: 55 },
  { name: 'Oceania', x: 85, y: 70 },
];


function AegisAiDashboard() {
  const [isSimulating, setIsSimulating] = React.useState(true);
  const [showParticles, setShowParticles] = React.useState(false);
  const [threatHistory, setThreatHistory] = React.useState<Threat[]>([]);
  const [anomalyHistory, setAnomalyHistory] = React.useState<AnomalyDataPoint[]>(generateInitialData());
  const [currentInsight, setCurrentInsight] = React.useState<Threat | null>(null);
  const [vulnerabilities, setVulnerabilities] = React.useState<Vulnerability[]>([]);


  const { toast } = useToast();

  const handleSimulation = async (values: GenerateAttackSimulationInput) => {
    setShowParticles(true);
    let detectionMethod: DetectionMethod = 'Signature';
    let attackType = values.attackType;
    
    // If the attack is 'Unknown', it's an anomaly that requires AI analysis.
    if (attackType === 'Unknown') {
        detectionMethod = 'AI Anomaly';
    }

    try {
      const result = await runAttackSimulation(values);
      // For unknown attacks, the AI might classify it as a known type in its explanation.
      // We will trust the AI's classification for the purpose of the simulation.
      if (attackType === 'Unknown') {
        const classifiedType = ['DoS', 'Port Scan', 'Brute Force', 'Botnet'].find(t => result.explanation.toLowerCase().includes(t.toLowerCase()));
        attackType = (classifiedType as AttackType) || 'Unknown';
      }

      const newThreat = createThreatFromResult(result, attackType, detectionMethod);

      setThreatHistory(prev => [newThreat, ...prev].slice(0, 10));
      const newAnomalyPoint = { time: new Date().toISOString(), score: newThreat.anomalyScore };
      setAnomalyHistory(prev => [...prev.slice(-14), newAnomalyPoint]);

      toast({
        title: `${detectionMethod} Detection`,
        description: `Detected ${attackType} activity from ${newThreat.source?.name}.`,
        variant: ['DoS', 'Brute Force', 'Botnet', 'Unknown'].includes(attackType) ? "destructive" : "default",
      });
      
    } catch (error) {
      console.error("Simulation failed:", error);
      toast({
        title: "Simulation Failed",
        description: "Could not generate attack simulation. Please try again.",
        variant: "destructive",
      });
    } finally {
      setTimeout(() => setShowParticles(false), 5000);
    }
  };
  
  const handleNormalEvent = () => {
    const now = new Date();
    const newPoint = {
      time: now.toISOString(),
      score: Math.floor(Math.random() * 5) + 1,
    };
    setAnomalyHistory(prev => [...prev.slice(-14), newPoint]);
  };

  useInterval(() => {
    if (!isSimulating) return;

    // 20% chance to trigger a simulated event
    if (Math.random() < 0.20) {
      const randomAttack = attackTypes[Math.floor(Math.random() * attackTypes.length)];
      const simulationInput: GenerateAttackSimulationInput = {
        attackType: randomAttack,
        intensity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as 'low'|'medium'|'high',
        duration: ['short', 'medium', 'long'][Math.floor(Math.random() * 3)] as 'short'|'medium'|'long',
      };
      handleSimulation(simulationInput);
    } else {
      handleNormalEvent();
    }
  }, 5000);

  const createThreatFromResult = (result: { trafficPattern: string; explanation: string; }, attackType: AttackType, detectionMethod: DetectionMethod): Threat => {
    let score;
    switch(attackType) {
      case 'DoS': score = Math.floor(Math.random() * 10) + 90; break;
      case 'Brute Force': score = Math.floor(Math.random() * 15) + 80; break;
      case 'Botnet': score = Math.floor(Math.random() * 15) + 85; break;
      case 'Port Scan': score = Math.floor(Math.random() * 20) + 40; break;
      case 'Unknown': score = Math.floor(Math.random() * 25) + 75; break; // High score for unknowns
      default: score = Math.floor(Math.random() * 10);
    }
    return {
      id: new Date().toISOString(),
      type: attackType,
      anomalyScore: score,
      timestamp: new Date().toISOString(),
      trafficData: result.trafficPattern,
      detectionMethod,
      source: locations[Math.floor(Math.random() * locations.length)],
    };
  };

  const latestThreat: Threat = threatHistory[0] ?? { type: 'Normal', anomalyScore: anomalyHistory[anomalyHistory.length-1]?.score ?? 5, timestamp: new Date().toISOString(), trafficData: 'Normal traffic patterns observed.', detectionMethod: 'None', source: { name: 'N/A', x: 0, y: 0}};

  return (
    <>
      <div className="flex min-h-screen w-full flex-col bg-background">
        {showParticles && <ThreatParticles />}
        <Header />
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="grid lg:col-span-2 gap-4">
                <Card className="lg:col-span-1">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle>Real-Time Monitoring</CardTitle>
                        {isSimulating ? (
                        <Loader2 className="h-5 w-5 text-primary animate-spin" />
                        ) : (
                        <ShieldCheck className="h-5 w-5 text-green-500" />
                        )}
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                        Aegis AI is using a hybrid model for threat detection.
                        </p>
                    </CardContent>
                </Card>
                <Card className="lg:col-span-1">
                    <StatusHeatmap threat={latestThreat} />
                </Card>
            </div>
            <div className="grid lg:col-span-2 gap-4">
                 <Card className="lg:col-span-1">
                    <DarkWebMonitor />
                </Card>
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Threat Meter</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ThreatMeter score={latestThreat.anomalyScore} />
                    </CardContent>
                </Card>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
            <Card className="lg:col-span-1 xl:col-span-2">
              <CardHeader>
                <CardTitle>Live Anomaly Scores</CardTitle>
                 <CardDescription>Updates every 5 seconds</CardDescription>
              </CardHeader>
              <CardContent>
                <AnomalyGraph data={anomalyHistory} />
              </CardContent>
            </Card>
            <Card className="lg:col-span-1 xl:col-span-1">
                <CardHeader>
                  <CardTitle>Live Attack Map</CardTitle>
                  <CardDescription>Visualizing global threat origins.</CardDescription>
                </CardHeader>
                <CardContent>
                  <LiveAttackMap latestThreat={latestThreat} />
                </CardContent>
            </Card>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
             <div className="grid gap-4 lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle>Network Security Score</CardTitle>
                    <CardDescription>AI-based evaluation of your network's security posture.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <NetworkSecurityScore threatHistory={threatHistory} vulnerabilities={vulnerabilities} />
                  </CardContent>
                </Card>
               <Card>
                 <CardHeader>
                   <CardTitle>Threat Prediction</CardTitle>
                   <CardDescription>AI-powered forecast of potential future threats.</CardDescription>
                 </CardHeader>
                 <CardContent>
                   <ThreatPrediction threatHistory={threatHistory} />
                 </CardContent>
               </Card>
             </div>
             <Card className="lg:col-span-2">
               <CardHeader>
                 <CardTitle>Threat History Log</CardTitle>
                 <CardDescription>Last 10 detected events. Click ✨ for AI insight.</CardDescription>
               </CardHeader>
               <CardContent>
                 <ThreatHistory threats={threatHistory} onInsightClick={setCurrentInsight} />
               </CardContent>
             </Card>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle>Device Vulnerability Scan</CardTitle>
                    <CardDescription>Simulated scan results for connected devices.</CardDescription>
                </CardHeader>
                <CardContent>
                    <VulnerabilityScan onScanComplete={setVulnerabilities} />
                </CardContent>
            </Card>
            <Card className="lg:col-span-1">
                <CardHeader>
                    <CardTitle>Chat with Aegis AI</CardTitle>
                    <CardDescription>Your AI security assistant.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ChatAssistant threatHistory={threatHistory} vulnerabilities={vulnerabilities} />
                </CardContent>
            </Card>
        </div>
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

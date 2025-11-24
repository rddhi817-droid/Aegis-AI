'use client';

import { Shield, BarChart, Server, Activity, Users, AlertTriangle, FileKey, ShieldAlert } from 'lucide-react';
import Header from '@/components/aegis/Header';
import AuthGuard from '@/components/aegis/AuthGuard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/firebase';
import { useInterval } from '@/hooks/use-interval';
import { useState } from 'react';
import type { Threat, AttackType, AnomalyDataPoint, Port, RiskyApp } from '@/lib/types';
import HourlyAttackChart from '@/components/aegis/HourlyAttackChart';
import TopTargetedPorts from '@/components/aegis/TopTargetedPorts';
import TopRiskyApps from '@/components/aegis/TopRiskyApps';
import VulnerabilityScan from '@/components/aegis/VulnerabilityScan';

// Function to generate some initial "normal" data
const generateInitialData = (): AnomalyDataPoint[] => {
    const data = [];
    const now = new Date();
    for (let i = 10; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 60000 * 60).toISOString(); // hourly
      data.push({
        time: time,
        score: Math.floor(Math.random() * 5) + 1, // Low scores for normal traffic
      });
    }
    return data;
};
  
const createInitialThreats = (): Threat[] => {
    const threats: Threat[] = [];
    const now = new Date();
    const attackTypes: AttackType[] = ['Port Scan', 'Brute Force', 'DoS', 'Botnet'];
    for(let i=0; i < 20; i++) {
        const attackType = attackTypes[Math.floor(Math.random() * attackTypes.length)];
        threats.push({
            id: `initial-${i}`,
            type: attackType,
            anomalyScore: Math.floor(Math.random() * 40) + 50,
            timestamp: new Date(now.getTime() - Math.random() * 24 * 60 * 60 * 1000).toISOString(),
            trafficData: 'Simulated historical data',
            detectionMethod: 'Signature'
        });
    }
    return threats;
}


function AnalyticsDashboard() {
  const { user } = useUser();
  // We'll use a local state for threats in analytics for demonstration
  const [threats, setThreats] = useState<Threat[]>(createInitialThreats);
  
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center gap-4">
            <BarChart className="h-8 w-8" />
            <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
        </div>
        <p className="text-muted-foreground">
            Deep dive into historical threat data and security posture.
        </p>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
             <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle>Hourly Attack Trends</CardTitle>
                <CardDescription>Number of attacks detected per hour over the last 24 hours.</CardDescription>
              </CardHeader>
              <CardContent>
                 <HourlyAttackChart threats={threats} />
              </CardContent>
            </Card>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
                <CardHeader>
                    <CardTitle>Top Targeted Ports</CardTitle>
                    <CardDescription>Most frequently scanned ports.</CardDescription>
                </CardHeader>
                <CardContent>
                    <TopTargetedPorts threats={threats} />
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Top At-Risk Applications</CardTitle>
                    <CardDescription>Applications with highest risk scores.</CardDescription>
                </CardHeader>
                <CardContent>
                    <TopRiskyApps />
                </CardContent>
            </Card>
        </div>
        <div className="grid gap-4">
            <Card>
                <CardHeader>
                    <CardTitle>Device Vulnerability Scan</CardTitle>
                    <CardDescription>Simulated scan results for connected devices.</CardDescription>
                </CardHeader>
                <CardContent>
                    <VulnerabilityScan />
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <AuthGuard>
      <AnalyticsDashboard />
    </AuthGuard>
  );
}

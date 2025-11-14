import {
  Bot,
  CloudLightning,
  KeyRound,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import type { AttackType, Status, Threat } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";


const getStatus = (
  type: AttackType
): { status: Status; icon: React.ElementType; colorClass: string, bgColorClass: string, label: string } => {
  switch (type) {
    case "DoS":
    case "Brute Force":
    case "Botnet":
      return { status: "Intrusion", icon: type === 'DoS' ? CloudLightning : type === 'Brute Force' ? KeyRound : Bot, colorClass: "text-destructive", bgColorClass: "bg-destructive/10", label: "Intrusion Detected" };
    case "Port Scan":
      return { status: "Suspicious", icon: ScanLine, colorClass: "text-chart-4", bgColorClass: "bg-chart-4/10", label: "Suspicious Activity" };
    default:
      return { status: "Normal", icon: ShieldCheck, colorClass: "text-accent", bgColorClass: "bg-accent/10", label: "All Systems Normal" };
  }
};

export default function StatusHeatmap({ threat }: { threat: Threat }) {
  const { status, icon: Icon, colorClass, bgColorClass, label } = getStatus(threat.type);

  return (
    <div className={cn("flex h-full flex-col transition-colors duration-500 rounded-lg", bgColorClass)}>
      <CardHeader>
        <CardTitle>System Status</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <div className={cn("flex h-24 w-24 items-center justify-center rounded-full", bgColorClass)}>
          <Icon className={cn("h-12 w-12", colorClass)} />
        </div>
        <div className="flex flex-col">
          <p className={cn("text-2xl font-bold", colorClass)}>{status}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </div>
  );
}

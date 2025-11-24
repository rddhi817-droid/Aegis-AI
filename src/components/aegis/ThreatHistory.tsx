import { Bot, CloudLightning, KeyRound, ScanLine, ShieldQuestion, Sparkles, BrainCircuit } from "lucide-react";
import type { AttackType, DetectionMethod, Threat } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

const ICONS: Record<AttackType, React.ElementType> = {
    'Normal': ShieldQuestion,
    'DoS': CloudLightning,
    'Port Scan': ScanLine,
    'Brute Force': KeyRound,
    'Botnet': Bot,
    'Unknown': BrainCircuit,
};

const getStatusColor = (type: AttackType) => {
    switch (type) {
        case "DoS":
        case "Brute Force":
        case "Botnet":
        case "Unknown":
            return "text-destructive";
        case "Port Scan":
            return "text-chart-4";
        default:
            return "text-accent";
    }
};

interface ThreatHistoryProps {
  threats: Threat[];
  onInsightClick: (threat: Threat) => void;
}

const DetectionMethodBadge = ({ method }: { method: DetectionMethod }) => {
    if (method === 'None') return null;

    const variant = method === 'AI Anomaly' ? 'destructive' : 'secondary';
    return <Badge variant={variant} className="text-xs">{method}</Badge>
};

export default function ThreatHistory({ threats, onInsightClick }: ThreatHistoryProps) {
  if (threats.length === 0) {
    return (
      <div className="flex h-[270px] items-center justify-center text-center">
        <p className="text-muted-foreground">No threats detected yet. <br/>The system is monitoring in real-time.</p>
      </div>
    )
  }

  return (
    <ScrollArea className="h-[270px]">
      <TooltipProvider>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">Type</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Time</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {threats.map((threat) => {
              const Icon = ICONS[threat.type];
              return (
                <TableRow key={threat.id}>
                  <TableCell>
                    <Tooltip>
                      <TooltipTrigger>
                        <Icon className={cn("h-5 w-5", getStatusColor(threat.type))} />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{threat.type}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TableCell>
                  <TableCell className={cn("font-semibold", getStatusColor(threat.type))}>
                    {threat.anomalyScore}
                  </TableCell>
                  <TableCell>
                    <DetectionMethodBadge method={threat.detectionMethod} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">{format(new Date(threat.timestamp), 'HH:mm:ss')}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => onInsightClick(threat)}>
                      <Sparkles className="h-4 w-4 text-primary" />
                      <span className="sr-only">Get AI Insight</span>
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TooltipProvider>
    </ScrollArea>
  );
}

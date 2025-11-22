export type AttackType = 'DoS' | 'Port Scan' | 'Brute Force' | 'Botnet' | 'Unknown' | 'Normal';
export type DetectionMethod = 'Signature' | 'AI Anomaly' | 'None';

export type Threat = {
  id: string;
  type: AttackType;
  anomalyScore: number;
  timestamp: string;
  trafficData: string;
  detectionMethod: DetectionMethod;
  source?: {
    name: string;
    x: number;
    y: number;
  };
};

export type AnomalyDataPoint = {
  time: string;
  score: number;
};

export type Status = 'Normal' | 'Suspicious' | 'Intrusion';

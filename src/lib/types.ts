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

export type Port = {
  port: number;
  service: string;
  count: number;
};

export type RiskyApp = {
  name: string;
  risk: number;
  category: string;
};

export type Vulnerability = {
  id: string;
  deviceName: string;
  vulnerability: 'Weak Password' | 'Outdated App' | 'Open Port' | 'Unsafe Permissions' | 'Unencrypted Data';
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  details: string;
  recommendation: string;
};

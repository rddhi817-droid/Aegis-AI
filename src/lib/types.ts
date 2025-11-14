export type AttackType = 'DoS' | 'Port Scan' | 'Brute Force' | 'Botnet' | 'Normal';

export type Threat = {
  id: string;
  type: AttackType;
  anomalyScore: number;
  timestamp: string;
  trafficData: string;
};

export type AnomalyDataPoint = {
  time: string;
  score: number;
};

export type Status = 'Normal' | 'Suspicious' | 'Intrusion';

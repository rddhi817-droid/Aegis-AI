
'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/explain-threat-classification.ts';
import '@/ai/flows/generate-attack-simulation.ts';
import '@/ai/flows/predict-threats.ts';
import '@/ai/flows/evaluate-security-score.ts';
import '@/ai/flows/chat-with-aegis.ts';

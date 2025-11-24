
'use server';

import { generateAttackSimulation, GenerateAttackSimulationInput } from '@/ai/flows/generate-attack-simulation';
import { explainThreatClassification, ExplainThreatClassificationInput } from '@/ai/flows/explain-threat-classification';
import { predictThreats, PredictThreatsInput } from '@/ai/flows/predict-threats';
import { evaluateSecurityScore, EvaluateSecurityScoreInput } from '@/ai/flows/evaluate-security-score';
import { chatWithAegis, ChatWithAegisInput } from '@/ai/flows/chat-with-aegis';


export async function runAttackSimulation(input: GenerateAttackSimulationInput) {
  // Add a delay to make the simulation feel more realistic
  await new Promise(resolve => setTimeout(resolve, 1500));
  try {
    const result = await generateAttackSimulation(input);
    return result;
  } catch (error) {
    console.error('Error in generateAttackSimulation:', error);
    throw new Error('Failed to generate attack simulation.');
  }
}

export async function getThreatExplanation(input: ExplainThreatClassificationInput) {
  // Add a delay for better user experience
  await new Promise(resolve => setTimeout(resolve, 1000));
  try {
    const result = await explainThreatClassification(input);
    return result;
  } catch (error) {
    console.error('Error in explainThreatClassification:', error);
    throw new Error('Failed to get threat explanation.');
  }
}

export async function getThreatPredictions(input: PredictThreatsInput) {
  try {
    const result = await predictThreats(input);
    return result;
  } catch (error) {
    console.error('Error in predictThreats:', error);
    throw new Error('Failed to get threat predictions.');
  }
}

export async function getNetworkSecurityScore(input: EvaluateSecurityScoreInput) {
    try {
        const result = await evaluateSecurityScore(input);
        return result;
    } catch (error) {
        console.error('Error in evaluateSecurityScore:', error);
        throw new Error('Failed to evaluate security score.');
    }
}

export async function runChatWithAegis(input: ChatWithAegisInput) {
    try {
        const result = await chatWithAegis(input);
        return result;
    } catch (error) {
        console.error('Error in chatWithAegis:', error);
        throw new Error('Failed to get chat response.');
    }
}

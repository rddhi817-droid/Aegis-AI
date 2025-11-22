'use server';

import { generateAttackSimulation, GenerateAttackSimulationInput } from '@/ai/flows/generate-attack-simulation';
import { explainThreatClassification, ExplainThreatClassificationInput } from '@/ai/flows/explain-threat-classification';
import { chat, ChatHistory } from '@/ai/flows/chat-flow';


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

export async function runChat(input: ChatHistory) {
  try {
    const result = await chat(input);
    return result;
  } catch (error) {
    console.error('Error in chat flow:', error);
    throw new Error('Failed to get chat response.');
  }
}

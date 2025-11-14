'use server';

/**
 * @fileOverview This file defines a Genkit flow for explaining threat classifications.
 *
 * - explainThreatClassification - An exported function that takes network event data and returns an explanation of why it was classified as a threat.
 * - ExplainThreatClassificationInput - The input type for the explainThreatClassification function.
 * - ExplainThreatClassificationOutput - The return type for the explainThreatClassification function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainThreatClassificationInputSchema = z.object({
  attackType: z.string().describe('The type of attack detected (e.g., DoS, Port Scan, Brute Force, Botnet).'),
  trafficData: z.string().describe('A description of the network traffic data associated with the event.'),
});
export type ExplainThreatClassificationInput = z.infer<typeof ExplainThreatClassificationInputSchema>;

const ExplainThreatClassificationOutputSchema = z.object({
  explanation: z.string().describe('An explanation of why the provided network event was classified as the given threat type, based on AI analysis and rule-based logic.'),
});
export type ExplainThreatClassificationOutput = z.infer<typeof ExplainThreatClassificationOutputSchema>;

export async function explainThreatClassification(input: ExplainThreatClassificationInput): Promise<ExplainThreatClassificationOutput> {
  return explainThreatClassificationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainThreatClassificationPrompt',
  input: {schema: ExplainThreatClassificationInputSchema},
  output: {schema: ExplainThreatClassificationOutputSchema},
  prompt: `You are a security expert explaining network attack classifications.

  Based on the attack type and the traffic data provided, explain why the event was classified as such.

  Attack Type: {{{attackType}}}
  Traffic Data: {{{trafficData}}}

  Explanation:`,
});

const explainThreatClassificationFlow = ai.defineFlow(
  {
    name: 'explainThreatClassificationFlow',
    inputSchema: ExplainThreatClassificationInputSchema,
    outputSchema: ExplainThreatClassificationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

'use server';

/**
 * @fileOverview This file defines a Genkit flow for predicting future security threats.
 *
 * - predictThreats - An exported function that takes a history of threats and returns probability predictions.
 * - PredictThreatsInput - The input type for the predictThreats function.
 * - PredictThreatsOutput - The return type for the predictThreats function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ThreatEventSchema = z.object({
  type: z.string().describe('The type of attack (e.g., DoS, Port Scan).'),
  anomalyScore: z.number().describe('The risk score of the event (0-100).'),
  timestamp: z.string().describe('When the event occurred.'),
});

const PredictThreatsInputSchema = z.object({
  threatHistory: z.array(ThreatEventSchema).describe('A list of recent threat events.'),
});
export type PredictThreatsInput = z.infer<typeof PredictThreatsInputSchema>;

const PredictThreatsOutputSchema = z.object({
  futureAttack: z
    .number()
    .min(0)
    .max(100)
    .describe('The predicted probability (0-100) of a future attack occurring soon.'),
  accountCompromise: z
    .number()
    .min(0)
    .max(100)
    .describe('The predicted probability (0-100) of an account compromise attempt.'),
  dataTheft: z
    .number()
    .min(0)
    .max(100)
    .describe('The predicted probability (0-100) of a data theft attempt.'),
});
export type PredictThreatsOutput = z.infer<typeof PredictThreatsOutputSchema>;

export async function predictThreats(input: PredictThreatsInput): Promise<PredictThreatsOutput> {
  return predictThreatsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictThreatsPrompt',
  input: { schema: PredictThreatsInputSchema },
  output: { schema: PredictThreatsOutputSchema },
  prompt: `You are a senior security analyst AI. Based on the following recent threat history, predict the percentage probability of the following events occurring in the near future:
1.  A significant future attack (e.g., another DoS, a more severe intrusion).
2.  An attempt at user account compromise (e.g., brute force, credential stuffing).
3.  An attempt at data theft or exfiltration.

Analyze the patterns in the data. For example, a "Port Scan" followed by a "Brute Force" attempt significantly increases the chance of account compromise. Multiple varied attacks might signal a sophisticated attacker, increasing all probabilities.

Threat History:
{{#each threatHistory}}
- Type: {{{type}}}, Score: {{{anomalyScore}}}, Time: {{{timestamp}}}
{{/each}}

Provide your analysis only in the requested JSON format.
`,
});

const predictThreatsFlow = ai.defineFlow(
  {
    name: 'predictThreatsFlow',
    inputSchema: PredictThreatsInputSchema,
    outputSchema: PredictThreatsOutputSchema,
  },
  async (input) => {
    // If there's no history, return low probabilities.
    if (input.threatHistory.length === 0) {
      return {
        futureAttack: 5,
        accountCompromise: 5,
        dataTheft: 5,
      };
    }
    const { output } = await prompt(input);
    return output!;
  }
);

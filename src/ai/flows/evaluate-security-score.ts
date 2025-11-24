
'use server';

/**
 * @fileOverview This file defines a Genkit flow for evaluating a network security score.
 *
 * - evaluateSecurityScore - An exported function that takes threat and vulnerability data and returns a security grade and explanation.
 * - EvaluateSecurityScoreInput - The input type for the evaluateSecurityScore function.
 * - EvaluateSecurityScoreOutput - The return type for the evaluateSecurityScore function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ThreatSummarySchema = z.object({
  type: z.string().describe('The type of attack (e.g., DoS, Port Scan).'),
  anomalyScore: z.number().describe('The risk score of the event (0-100).'),
});

const VulnerabilitySummarySchema = z.object({
    vulnerability: z.string().describe("The type of vulnerability (e.g., 'Weak Password', 'Outdated App')."),
    severity: z.string().describe("The severity of the vulnerability ('Critical', 'High', 'Medium', 'Low')."),
});

const EvaluateSecurityScoreInputSchema = z.object({
  threatHistory: z.array(ThreatSummarySchema).describe('A list of recent threat events.'),
  vulnerabilities: z.array(VulnerabilitySummarySchema).describe('A list of detected device vulnerabilities.'),
});
export type EvaluateSecurityScoreInput = z.infer<typeof EvaluateSecurityScoreInputSchema>;

const EvaluateSecurityScoreOutputSchema = z.object({
  grade: z.string().describe('A letter grade from A+ to F representing the overall security score.'),
  explanation: z.string().describe('A concise, one-sentence explanation for the score, highlighting the most critical factor and suggesting one key improvement.'),
});
export type EvaluateSecurityScoreOutput = z.infer<typeof EvaluateSecurityScoreOutputSchema>;

export async function evaluateSecurityScore(input: EvaluateSecurityScoreInput): Promise<EvaluateSecurityScoreOutput> {
  return evaluateSecurityScoreFlow(input);
}

const prompt = ai.definePrompt({
  name: 'evaluateSecurityScorePrompt',
  input: { schema: EvaluateSecurityScoreInputSchema },
  output: { schema: EvaluateSecurityScoreOutputSchema },
  prompt: `You are a network security analyst AI. Your task is to provide an overall network security score as a letter grade (A+, A, A-, B+, B, B-, C+, C, C-, D, F) based on recent threat history and detected vulnerabilities.

  - A+ is a perfect score (no threats, no vulnerabilities).
  - A 'Critical' vulnerability immediately drops the score to C or lower. Multiple criticals should result in a D or F.
  - High-severity threats (anomaly score > 80) or multiple 'High' severity vulnerabilities should lower the score significantly.
  - Frequent but low-severity events (like 'Port Scan') should have a smaller impact than a single high-severity event.
  - The combination of vulnerabilities and threats should be considered. E.g., a 'Brute Force' attack is more dangerous if there are 'Weak Password' vulnerabilities.

  Recent Threats:
  {{#each threatHistory}}
  - Type: {{{type}}}, Score: {{{anomalyScore}}}
  {{else}}
  - No significant threat activity detected.
  {{/each}}

  Detected Vulnerabilities:
  {{#each vulnerabilities}}
  - Vulnerability: {{{vulnerability}}}, Severity: {{{severity}}}
  {{else}}
  - No vulnerabilities detected.
  {{/each}}

  Based on this data, provide a letter grade and a brief, one-sentence explanation for the score. The explanation should be encouraging but direct, pointing out the single most important area for improvement.
`,
});

const evaluateSecurityScoreFlow = ai.defineFlow(
  {
    name: 'evaluateSecurityScoreFlow',
    inputSchema: EvaluateSecurityScoreInputSchema,
    outputSchema: EvaluateSecurityScoreOutputSchema,
  },
  async (input) => {
    if (input.threatHistory.length === 0 && input.vulnerabilities.length === 0) {
      return {
        grade: 'A+',
        explanation: 'No vulnerabilities detected and network traffic appears normal. Your security posture is strong.',
      };
    }
    const { output } = await prompt(input);
    return output!;
  }
);

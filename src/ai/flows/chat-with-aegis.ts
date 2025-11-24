
'use server';

/**
 * @fileOverview This file defines a Genkit flow for a conversational AI security assistant.
 *
 * - chatWithAegis - An exported function that takes a user's question and the current security context to provide a helpful answer.
 * - ChatWithAegisInput - The input type for the chatWithAegis function.
 * - ChatWithAegisOutput - The return type for the chatWithAegis function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ThreatSchema = z.object({
  type: z.string(),
  anomalyScore: z.number(),
  timestamp: z.string(),
  detectionMethod: z.string(),
});

const VulnerabilitySchema = z.object({
  deviceName: z.string(),
  vulnerability: z.string(),
  severity: z.string(),
  details: z.string(),
});

const ChatWithAegisInputSchema = z.object({
  question: z.string().describe('The user\'s question for the AI assistant.'),
  threatHistory: z.array(ThreatSchema).describe('A list of recent threat events.'),
  vulnerabilities: z.array(VulnerabilitySchema).describe('A list of detected device vulnerabilities.'),
});
export type ChatWithAegisInput = z.infer<typeof ChatWithAegisInputSchema>;

const ChatWithAegisOutputSchema = z.object({
  answer: z.string().describe('A helpful and concise answer to the user\'s question, in markdown format.'),
});
export type ChatWithAegisOutput = z.infer<typeof ChatWithAegisOutputSchema>;

export async function chatWithAegis(input: ChatWithAegisInput): Promise<ChatWithAegisOutput> {
  return chatWithAegisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatWithAegisPrompt',
  input: { schema: ChatWithAegisInputSchema },
  output: { schema: ChatWithAegisOutputSchema },
  prompt: `You are Aegis AI, a friendly and expert-level cybersecurity assistant. Your goal is to answer user questions clearly and concisely based on the provided security context. Use markdown for formatting when helpful (e.g., lists, bold text).

  Current Security Context:
  
  Recent Threats:
  {{#if threatHistory.length}}
    {{#each threatHistory}}
    - {{type}} (Score: {{anomalyScore}}) detected at {{timestamp}} via {{detectionMethod}}.
    {{/each}}
  {{else}}
    - No significant threat activity detected recently.
  {{/if}}

  Detected Vulnerabilities:
  {{#if vulnerabilities.length}}
    {{#each vulnerabilities}}
    - {{vulnerability}} on '{{deviceName}}' (Severity: {{severity}}). Details: {{details}}.
    {{/each}}
  {{else}}
    - No vulnerabilities detected.
  {{/if}}

  ---
  
  User Question: "{{{question}}}"

  Based on the context above, provide a helpful and direct answer to the user's question. If the user asks for a recommendation, provide clear, actionable steps.
`,
});

const chatWithAegisFlow = ai.defineFlow(
  {
    name: 'chatWithAegisFlow',
    inputSchema: ChatWithAegisInputSchema,
    outputSchema: ChatWithAegisOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

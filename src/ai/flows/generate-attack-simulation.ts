'use server';

/**
 * @fileOverview A flow for generating simulated network attack traffic patterns.
 *
 * - generateAttackSimulation - A function to generate attack simulations.
 * - GenerateAttackSimulationInput - The input type for the generateAttackSimulation function.
 * - GenerateAttackSimulationOutput - The return type for the generateAttackSimulation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAttackSimulationInputSchema = z.object({
  attackType: z
    .enum(['DoS', 'Port Scan', 'Brute Force', 'Botnet'])
    .describe('The type of network attack to simulate.'),
  intensity: z
    .string()
    .describe(
      'The intensity of the attack (e.g., low, medium, high). Influences the traffic volume and frequency.'
    ),
  duration: z
    .string()
    .describe('The duration of the attack simulation (e.g., short, medium, long).'),
});
export type GenerateAttackSimulationInput = z.infer<typeof GenerateAttackSimulationInputSchema>;

const GenerateAttackSimulationOutputSchema = z.object({
  trafficPattern: z
    .string()
    .describe(
      'A description of the generated network traffic pattern for the specified attack type.'
    ),
  explanation: z
    .string()
    .describe(
      'An explanation of the traffic pattern and how it simulates the specified attack type.'
    ),
});
export type GenerateAttackSimulationOutput = z.infer<typeof GenerateAttackSimulationOutputSchema>;

export async function generateAttackSimulation(
  input: GenerateAttackSimulationInput
): Promise<GenerateAttackSimulationOutput> {
  return generateAttackSimulationFlow(input);
}

const generateAttackSimulationPrompt = ai.definePrompt({
  name: 'generateAttackSimulationPrompt',
  input: {schema: GenerateAttackSimulationInputSchema},
  output: {schema: GenerateAttackSimulationOutputSchema},
  prompt: `You are a network security expert tasked with simulating network attack traffic.

  Based on the provided attack type, intensity, and duration, generate a realistic network traffic pattern.

  Attack Type: {{{attackType}}}
  Intensity: {{{intensity}}}
  Duration: {{{duration}}}

  Traffic Pattern: Describe the simulated network traffic pattern. Include details about packet sizes, source and destination IPs, ports, protocols, and any specific characteristics of the attack type.
  Explanation: Explain how this traffic pattern simulates the specified attack type, including the underlying logic and reasoning.

  Ensure the traffic pattern is tailored to the specified intensity and duration.
  `,
});

const generateAttackSimulationFlow = ai.defineFlow(
  {
    name: 'generateAttackSimulationFlow',
    inputSchema: GenerateAttackSimulationInputSchema,
    outputSchema: GenerateAttackSimulationOutputSchema,
  },
  async input => {
    const { output } = await ai.generate({
      prompt: generateAttackSimulationPrompt,
      input,
    });
    return output!;
  }
);

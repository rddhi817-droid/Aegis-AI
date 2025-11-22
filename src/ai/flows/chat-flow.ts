'use server';
/**
 * @fileOverview A simple chat flow.
 *
 * - chat - A function that handles the chat process.
 * - ChatHistory - The input type for the chat function.
 * - ChatOutput - The return type for the chat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {MessageData} from 'genkit/model';

const MessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

const ChatHistorySchema = z.object({
  history: z.array(MessageSchema).describe("The previous messages in the conversation."),
  prompt: z.string().describe("The user's latest message."),
});

export type ChatHistory = z.infer<typeof ChatHistorySchema>;
export type ChatMessage = z.infer<typeof MessageSchema>;

const ChatOutputSchema = z.string().describe("The AI's response.");
export type ChatOutput = z.infer<typeof ChatOutputSchema>;

export async function chat(input: ChatHistory): Promise<ChatOutput> {
  return chatFlow(input);
}

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatHistorySchema,
    outputSchema: ChatOutputSchema,
  },
  async (input) => {
    // Construct the full prompt including history
    const fullPrompt: MessageData[] = [
      ...input.history,
      { role: 'user', content: input.prompt },
    ];
    
    const { output } = await ai.generate({
      model: 'gemini-pro',
      prompt: {
        messages: fullPrompt,
      },
    });

    return output!;
  }
);

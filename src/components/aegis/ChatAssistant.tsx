
"use client";

import { useState } from 'react';
import { runChatWithAegis } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import type { Threat, Vulnerability } from '@/lib/types';
import { Bot, Loader2, Send, User, Sparkles } from 'lucide-react';

interface ChatAssistantProps {
  threatHistory: Threat[];
  vulnerabilities: Vulnerability[];
}

interface Message {
  sender: 'user' | 'ai';
  text: string;
}

export default function ChatAssistant({ threatHistory, vulnerabilities }: ChatAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const relevantThreats = threatHistory.map(({ type, anomalyScore, timestamp, detectionMethod }) => ({ type, anomalyScore, timestamp, detectionMethod }));
      const relevantVulnerabilities = vulnerabilities.map(({ deviceName, vulnerability, severity, details }) => ({ deviceName, vulnerability, severity, details }));

      const result = await runChatWithAegis({
        question: input,
        threatHistory: relevantThreats,
        vulnerabilities: relevantVulnerabilities,
      });
      
      const aiMessage: Message = { sender: 'ai', text: result.answer };
      setMessages(prev => [...prev, aiMessage]);

    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'The AI assistant is currently unavailable.',
        variant: 'destructive',
      });
      // Restore user input on error
      setInput(input);
      setMessages(prev => prev.slice(0, -1)); // Remove the user message that failed
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-[350px] flex-col">
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                <Sparkles className="h-10 w-10 mb-4" />
                <p className="font-bold">Welcome to Aegis AI Chat</p>
                <p className="text-xs">Ask me anything about your security status. Try "Is my network safe?" or "What was the last threat?"</p>
            </div>
          )}
          {messages.map((message, index) => (
            <div key={index} className={`flex items-start gap-3 ${message.sender === 'user' ? 'justify-end' : ''}`}>
              {message.sender === 'ai' && (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <Bot className="h-5 w-5" />
                </div>
              )}
              <div className={`max-w-[75%] rounded-lg p-3 text-sm ${message.sender === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                {message.text}
              </div>
               {message.sender === 'user' && (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary">
                  <User className="h-5 w-5" />
                </div>
              )}
            </div>
          ))}
          {isLoading && (
             <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <Bot className="h-5 w-5" />
                </div>
                 <div className="max-w-[75%] rounded-lg p-3 text-sm bg-muted flex items-center">
                    <Loader2 className="h-5 w-5 animate-spin" />
                 </div>
             </div>
          )}
        </div>
      </ScrollArea>
      <div className="border-t p-4">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Aegis AI..."
            className="flex-1"
            disabled={isLoading}
            autoComplete="off"
          />
          <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span className="sr-only">Send</span>
          </Button>
        </form>
      </div>
    </div>
  );
}

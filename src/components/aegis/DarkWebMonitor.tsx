'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useUser } from '@/firebase';
import { Loader2, ShieldCheck, ShieldAlert, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const mockLeakedPasswords = [
    'password123',
    '123456',
    'qwerty',
    'admin'
];


export default function DarkWebMonitor() {
  const { user } = useUser();
  const [isLoading, setIsLoading] = useState(false);
  const [isLeaked, setIsLeaked] = useState(false);
  const [isScanned, setIsScanned] = useState(false);
  const { toast } = useToast();

  const handleScan = () => {
    setIsLoading(true);
    // Simulate a network request to a breach checking service
    setTimeout(() => {
        // In a real app, you'd check a service like Have I Been Pwned
        // For this simulation, we'll just randomly decide.
        const leaked = Math.random() > 0.5;
        setIsLeaked(leaked);
        setIsLoading(false);
        setIsScanned(true);

        toast({
            title: leaked ? 'Credentials Compromised' : 'No Leaks Found',
            description: leaked 
                ? `A password associated with your account was found in a data breach.`
                : `Your credentials appear to be secure.`,
            variant: leaked ? 'destructive' : 'default',
        });

    }, 2000);
  };

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 text-center p-6 bg-card-foreground/5 rounded-lg">
        {isScanned ? (
            isLeaked ? (
                <>
                    <ShieldAlert className="h-12 w-12 text-destructive" />
                    <div className="flex flex-col">
                        <p className="text-xl font-bold text-destructive">Credentials Leaked</p>
                        <p className="text-sm text-muted-foreground">A password associated with your account was found in a recent data breach.</p>
                    </div>
                    <Button variant="destructive" onClick={handleScan}>
                        {isLoading ? <Loader2 className="animate-spin mr-2" /> : null}
                        Re-Scan
                    </Button>
                </>

            ) : (
                <>
                    <ShieldCheck className="h-12 w-12 text-accent" />
                     <div className="flex flex-col">
                        <p className="text-xl font-bold text-accent">Secure</p>
                        <p className="text-sm text-muted-foreground">No leaked credentials found associated with your account.</p>
                    </div>
                     <Button variant="secondary" onClick={handleScan}>
                        {isLoading ? <Loader2 className="animate-spin mr-2" /> : null}
                        Scan Again
                    </Button>
                </>
            )
        ) : (
            <>
                <EyeOff className="h-12 w-12 text-muted-foreground" />
                <div className="flex flex-col">
                    <p className="text-xl font-bold">Dark Web Monitoring</p>
                    <p className="text-sm text-muted-foreground">Check if your email or password has appeared in a data breach.</p>
                </div>
                <Button onClick={handleScan} disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin mr-2" /> : null}
                    {isLoading ? 'Scanning...' : 'Run Scan'}
                </Button>
            </>
        )}

    </div>
  );
}

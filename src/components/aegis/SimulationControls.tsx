"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Bot, CloudLightning, KeyRound, Loader2, ScanLine } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import type { GenerateAttackSimulationInput } from "@/ai/flows/generate-attack-simulation";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

const attackTypes = [
  { value: "DoS", label: "DoS Attack", icon: CloudLightning },
  { value: "Port Scan", label: "Port Scan", icon: ScanLine },
  { value: "Brute Force", label: "Brute Force", icon: KeyRound },
  { value: "Botnet", label: "Botnet Activity", icon: Bot },
] as const;

const formSchema = z.object({
  attackType: z.enum(["DoS", "Port Scan", "Brute Force", "Botnet"]),
  intensity: z.enum(["low", "medium", "high"]),
  duration: z.enum(["short", "medium", "long"]),
});

type SimulationFormValues = z.infer<typeof formSchema>;

interface SimulationControlsProps {
  onSubmit: (values: GenerateAttackSimulationInput) => void;
  isLoading: boolean;
}

export default function SimulationControls({ onSubmit, isLoading }: SimulationControlsProps) {
  const form = useForm<SimulationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      attackType: "Port Scan",
      intensity: "medium",
      duration: "short",
    },
  });

  const intensityMap: { [key: string]: number[] } = { low: [0], medium: [1], high: [2] };
  const durationMap: { [key: string]: number[] } = { short: [0], medium: [1], long: [2] };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="attackType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Attack Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an attack type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {attackTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <type.icon className="h-4 w-4" />
                        <span>{type.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="intensity"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Intensity: <span className="capitalize font-semibold text-primary">{field.value}</span></FormLabel>
              <FormControl>
                <Slider
                  defaultValue={intensityMap[field.value]}
                  max={2}
                  step={1}
                  onValueChange={(value) => field.onChange(["low", "medium", "high"][value[0]])}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="duration"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Duration: <span className="capitalize font-semibold text-primary">{field.value}</span></FormLabel>
              <FormControl>
                <Slider
                  defaultValue={durationMap[field.value]}
                  max={2}
                  step={1}
                  onValueChange={(value) => field.onChange(["short", "medium", "long"][value[0]])}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <CloudLightning className="mr-2 h-4 w-4" />
          )}
          {isLoading ? "Simulating..." : "Launch Simulation"}
        </Button>
      </form>
    </Form>
  );
}

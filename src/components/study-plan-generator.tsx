"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CalendarDays, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Form, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { generateDailyStudyPlan } from "@/ai/flows/generate-daily-study-plans";

const formSchema = z.object({
  syllabus: z.string().min(20, "Please provide syllabus details."),
  upcomingExams: z.string().min(10, "Please list upcoming exams and dates."),
  studentPreferences: z.string().optional(),
});

export default function StudyPlanGenerator() {
  const [studyPlan, setStudyPlan] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      syllabus: "",
      upcomingExams: "",
      studentPreferences: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setStudyPlan("");
    try {
      const result = await generateDailyStudyPlan(values);
      setStudyPlan(result.dailyPlan);
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to generate study plan. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-primary" />
          Create Study Plan
        </CardTitle>
        <CardDescription>
          Get a tailored daily study plan based on your needs.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="syllabus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Syllabus</FormLabel>
                  <Textarea placeholder="e.g., Chapter 1: Algebra, Chapter 2: Calculus..." {...field} />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="upcomingExams"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Upcoming Exams</FormLabel>
                  <Textarea placeholder="e.g., Mid-term: Oct 25th, Final: Dec 15th" {...field} />
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="studentPreferences"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Preferences (Optional)</FormLabel>
                  <Textarea placeholder="e.g., Prefer to study in the morning, focus on Calculus." {...field} />
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading} className="w-full bg-primary hover:bg-primary/90">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                "Generate Plan"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
      {studyPlan && (
        <CardFooter className="flex-col !pt-0">
          <Separator className="my-4" />
          <div className="w-full">
            <h3 className="font-semibold text-lg mb-2">Your Daily Study Plan:</h3>
            <pre className="whitespace-pre-wrap rounded-md bg-muted p-4 text-sm text-muted-foreground font-code">
              {studyPlan}
            </pre>
          </div>
        </CardFooter>
      )}
    </>
  );
}

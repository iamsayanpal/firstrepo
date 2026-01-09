"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { HelpCircle, Loader2, CheckCircle2, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormControl,
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { createMCQsFromContent, type CreateMCQsFromContentOutput } from "@/ai/flows/create-mcqs-from-content";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

const formSchema = z.object({
  content: z.string().min(50, "Please enter at least 50 characters."),
  numQuestions: z.coerce.number().min(1).max(5),
});

type MCQ = CreateMCQsFromContentOutput["mcqs"][0];

export default function McqGenerator() {
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [userAnswers, setUserAnswers] = useState<{ [key: number]: string }>({});
  const [results, setResults] = useState<{ [key: number]: boolean } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: "",
      numQuestions: 3,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setMcqs([]);
    setUserAnswers({});
    setResults(null);
    try {
      const result = await createMCQsFromContent(values);
      setMcqs(result.mcqs);
    } catch (error: any) {
      console.error(error);
      if (error.message && error.message.includes("503 Service Unavailable")) {
        toast({
          title: "Service Overloaded",
          description: "The AI model is currently busy. Please try again in a few moments.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to generate MCQs. Please try again.",
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  }

  const handleAnswerChange = (qIndex: number, value: string) => {
    setUserAnswers((prev) => ({ ...prev, [qIndex]: value }));
    setResults(null); // Reset results when an answer is changed
  };

  const checkAnswers = () => {
    const newResults: { [key: number]: boolean } = {};
    mcqs.forEach((mcq, index) => {
      newResults[index] = userAnswers[index] === mcq.answer;
    });
    setResults(newResults);
  };

  return (
    <>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-primary" />
          Generate MCQs
        </CardTitle>
        <CardDescription>
          Create a practice quiz from your study material.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Material</FormLabel>
                  <Textarea
                    placeholder="Paste your content here..."
                    className="min-h-[150px] resize-y"
                    {...field}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="numQuestions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Number of Questions</FormLabel>
                  <Select onValueChange={(value) => field.onChange(Number(value))} defaultValue={String(field.value)}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select number of questions" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {[1, 2, 3, 4, 5].map(num => <SelectItem key={num} value={String(num)}>{num}</SelectItem>)}
                    </SelectContent>
                  </Select>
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
                "Generate Quiz"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
      {mcqs.length > 0 && (
        <CardFooter className="flex-col !pt-0">
          <Separator className="my-4" />
          <div className="w-full space-y-4">
            <h3 className="font-semibold text-lg">Generated Quiz:</h3>
            <RadioGroup onValueChange={(value) => {
              const [qIndex, answer] = value.split('||');
              handleAnswerChange(Number(qIndex), answer);
            }}>
              {mcqs.map((mcq, qIndex) => (
                <div key={qIndex} className="rounded-lg border p-4">
                  <div className="flex items-start justify-between">
                    <p className="font-medium mb-2">{qIndex + 1}. {mcq.question}</p>
                    {results && (
                        results[qIndex] ? <CheckCircle2 className="h-5 w-5 text-green-500"/> : <XCircle className="h-5 w-5 text-destructive"/>
                    )}
                  </div>
                  <div className="space-y-2">
                    {mcq.options.map((option, oIndex) => (
                      <div key={oIndex} className={cn("flex items-center space-x-3 space-y-0 rounded-md border p-3 transition-colors", 
                        results && mcq.answer === option && "border-green-500 bg-green-500/10",
                        results && userAnswers[qIndex] === option && mcq.answer !== option && "border-destructive bg-destructive/10"
                      )}>
                        <RadioGroupItem value={`${qIndex}||${option}`} id={`q${qIndex}o${oIndex}`} />
                        <Label htmlFor={`q${qIndex}o${oIndex}`} className="font-normal">{option}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </RadioGroup>
            <Button onClick={checkAnswers} className="w-full bg-accent hover:bg-accent/90">
              Check Answers
            </Button>
          </div>
        </CardFooter>
      )}
    </>
  );
}
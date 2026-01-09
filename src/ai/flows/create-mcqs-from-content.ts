'use server';
/**
 * @fileOverview A flow to create multiple-choice questions from content.
 *
 * - createMCQsFromContent - A function that handles the creation of MCQs from content.
 * - CreateMCQsFromContentInput - The input type for the createMCQsFromContent function.
 * - CreateMCQsFromContentOutput - The return type for the createMCQsFromContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CreateMCQsFromContentInputSchema = z.object({
  content: z
    .string()
    .describe('The content from which to generate multiple-choice questions.'),
  numQuestions: z
    .number()
    .min(1)
    .max(10)
    .default(3)
    .describe('The number of multiple-choice questions to generate.'),
});
export type CreateMCQsFromContentInput = z.infer<typeof CreateMCQsFromContentInputSchema>;

const CreateMCQsFromContentOutputSchema = z.object({
  mcqs: z.array(
    z.object({
      question: z.string().describe('The multiple-choice question.'),
      options: z.array(z.string()).describe('The options for the question.'),
      answer: z.string().describe('The correct answer to the question.'),
    })
  ).describe('The generated multiple-choice questions.'),
});
export type CreateMCQsFromContentOutput = z.infer<typeof CreateMCQsFromContentOutputSchema>;

export async function createMCQsFromContent(input: CreateMCQsFromContentInput): Promise<CreateMCQsFromContentOutput> {
  return createMCQsFromContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'createMCQsFromContentPrompt',
  input: {schema: CreateMCQsFromContentInputSchema},
  output: {schema: CreateMCQsFromContentOutputSchema},
  prompt: `You are an expert educator. Your task is to generate multiple-choice questions from the given content.

Content: {{{content}}}

Instructions:
1.  Generate {{{numQuestions}}} multiple-choice questions.
2.  Each question should have 4 options.
3.  One option should be the correct answer.
4.  The other three options should be plausible but incorrect.
5.  Return the questions in JSON format.

Example:
{
  "mcqs": [
    {
      "question": "What is the capital of France?",
      "options": ["London", "Paris", "Berlin", "Rome"],
      "answer": "Paris",
    },
    {
      "question": "What is the highest mountain in the world?",
      "options": ["K2", "Kangchenjunga", "Mount Everest", "Lhotse"],
      "answer": "Mount Everest",
    },
  ]
}

Now generate the questions from the content.`,
});

const createMCQsFromContentFlow = ai.defineFlow(
  {
    name: 'createMCQsFromContentFlow',
    inputSchema: CreateMCQsFromContentInputSchema,
    outputSchema: CreateMCQsFromContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

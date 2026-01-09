'use server';
/**
 * @fileOverview A flow that generates summaries from uploaded notes and syllabus.
 *
 * - generateSummariesFromNotes - A function that handles the summarization process.
 * - GenerateSummariesFromNotesInput - The input type for the generateSummariesFromNotes function.
 * - GenerateSummariesFromNotesOutput - The return type for the generateSummariesFromNotes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSummariesFromNotesInputSchema = z.object({
  documentText: z
    .string()
    .describe('The text content of the document to be summarized.'),
});
export type GenerateSummariesFromNotesInput = z.infer<typeof GenerateSummariesFromNotesInputSchema>;

const GenerateSummariesFromNotesOutputSchema = z.object({
  summary: z.string().describe('The generated summary of the document.'),
});
export type GenerateSummariesFromNotesOutput = z.infer<typeof GenerateSummariesFromNotesOutputSchema>;

export async function generateSummariesFromNotes(
  input: GenerateSummariesFromNotesInput
): Promise<GenerateSummariesFromNotesOutput> {
  return generateSummariesFromNotesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSummariesFromNotesPrompt',
  input: {schema: GenerateSummariesFromNotesInputSchema},
  output: {schema: GenerateSummariesFromNotesOutputSchema},
  prompt: `You are an expert summarizer. Please provide a concise and informative summary of the following text:\n\n{{documentText}}`,
});

const generateSummariesFromNotesFlow = ai.defineFlow(
  {
    name: 'generateSummariesFromNotesFlow',
    inputSchema: GenerateSummariesFromNotesInputSchema,
    outputSchema: GenerateSummariesFromNotesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return {
      ...output,
    };
  }
);

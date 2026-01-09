'use server';

/**
 * @fileOverview Generates a personalized daily study plan based on the student's syllabus and upcoming exams.
 *
 * - generateDailyStudyPlan - A function that generates the study plan.
 * - GenerateDailyStudyPlanInput - The input type for the generateDailyStudyPlan function.
 * - GenerateDailyStudyPlanOutput - The return type for the generateDailyStudyPlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDailyStudyPlanInputSchema = z.object({
  syllabus: z
    .string()
    .describe("The student's syllabus, including topics and exam dates."),
  upcomingExams: z
    .string()
    .describe('A list of upcoming exams with their dates.'),
  studentPreferences: z
    .string()
    .optional()
    .describe('Any student preferences for study style or topics.'),
});
export type GenerateDailyStudyPlanInput = z.infer<
  typeof GenerateDailyStudyPlanInputSchema
>;

const GenerateDailyStudyPlanOutputSchema = z.object({
  dailyPlan: z
    .string()
    .describe('A personalized daily study plan with topics to study and schedule.'),
});
export type GenerateDailyStudyPlanOutput = z.infer<
  typeof GenerateDailyStudyPlanOutputSchema
>;

export async function generateDailyStudyPlan(
  input: GenerateDailyStudyPlanInput
): Promise<GenerateDailyStudyPlanOutput> {
  return generateDailyStudyPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDailyStudyPlanPrompt',
  input: {schema: GenerateDailyStudyPlanInputSchema},
  output: {schema: GenerateDailyStudyPlanOutputSchema},
  prompt: `You are an AI study assistant. Generate a daily study plan for the student based on the following information:

Syllabus: {{{syllabus}}}
Upcoming Exams: {{{upcomingExams}}}
Student Preferences: {{{studentPreferences}}}

Prioritize topics based on upcoming exams and student preferences. Provide a detailed plan with topics to study and a suggested schedule.

Output the plan directly, do not include any preamble.`,
});

const generateDailyStudyPlanFlow = ai.defineFlow(
  {
    name: 'generateDailyStudyPlanFlow',
    inputSchema: GenerateDailyStudyPlanInputSchema,
    outputSchema: GenerateDailyStudyPlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

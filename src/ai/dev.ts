import { config } from 'dotenv';
config();

import '@/ai/flows/generate-summaries-from-notes.ts';
import '@/ai/flows/generate-daily-study-plans.ts';
import '@/ai/flows/create-mcqs-from-content.ts';
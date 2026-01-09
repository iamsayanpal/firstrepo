import Image from 'next/image';
import { Card } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import SummarizationTool from '@/components/summarization-tool';
import McqGenerator from '@/components/mcq-generator';
import StudyPlanGenerator from '@/components/study-plan-generator';
import { FileText, HelpCircle, CalendarDays } from 'lucide-react';

export default function DashboardPage() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-student');

  return (
    <div className="container mx-auto px-4 py-8">
      <section className="relative mb-12 h-64 w-full overflow-hidden rounded-lg bg-primary/10 md:h-80">
        {heroImage && (
          <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            fill
            className="object-cover"
            data-ai-hint={heroImage.imageHint}
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 p-8">
          <h1 className="text-4xl font-bold text-white md:text-5xl font-headline">
            Welcome to ScholarAI
          </h1>
          <p className="mt-2 max-w-2xl text-lg text-white/90">
            Your personal AI study buddy. Upload your notes, get summaries, create quizzes, and plan your study sessions.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <SummarizationTool />
        </Card>
        <Card className="lg:col-span-1">
          <McqGenerator />
        </Card>
        <Card className="lg:col-span-1">
          <StudyPlanGenerator />
        </Card>
      </section>
    </div>
  );
}

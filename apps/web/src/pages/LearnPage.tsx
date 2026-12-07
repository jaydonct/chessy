import { Link } from 'react-router-dom';
import { LESSONS } from '@/features/learn/lessons';
import { Card } from '@/components/ui/Card';

export default function LearnPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold">Learn</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        {LESSONS.map((lesson) => (
          <Link key={lesson.slug} to={`/learn/${lesson.slug}`} className="block">
            <Card className="h-full hover:border-accent">
              <h2 className="font-semibold">{lesson.title}</h2>
              <p className="mt-1 text-sm text-content-muted">{lesson.description}</p>
              <p className="mt-2 text-xs text-content-muted">{lesson.steps.length} step(s)</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

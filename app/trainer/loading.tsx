import { Card } from "@/components/ui/Card";

export default function TrainerLoading() {
  return (
    <div className="space-y-4 px-4 py-6">
      <div className="h-8 w-40 animate-pulse rounded-full bg-slate-200" />
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <Card
            key={idx}
            padding="md"
            className="animate-pulse space-y-2"
          >
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="h-3 w-24 rounded bg-slate-200" />
          </Card>
        ))}
      </div>
    </div>
  );
}


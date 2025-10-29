import { Skeleton } from "@acme/ui";

export function DashboardSkeleton() {
  return (
    <div className="space-y-12">
      <section className="grid gap-6 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6 shadow-glow">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-20 w-full" />
          </div>
        ))}
      </section>
      <section className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <Skeleton className="h-[340px] w-full" />
        <Skeleton className="h-[340px] w-full" />
      </section>
      <section className="grid gap-8 lg:grid-cols-2">
        <Skeleton className="h-[320px] w-full" />
        <Skeleton className="h-[320px] w-full" />
      </section>
    </div>
  );
}

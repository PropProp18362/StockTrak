import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  ChartShell
} from "@acme/ui";

const sectors = [
  {
    title: "Artificial Intelligence",
    description: "Model updates across foundational and edge deployments.",
    sentiment: "+3.4%",
    status: "Momentum",
    gradient: "from-violet-500/70 to-sky-400/70"
  },
  {
    title: "Climate Tech",
    description: "Capital rotation favoring advanced storage and capture.",
    sentiment: "+1.8%",
    status: "Accumulating",
    gradient: "from-emerald-400/70 to-cyan-300/70"
  },
  {
    title: "Space Systems",
    description: "Launch cadence accelerating ahead of institutional coverage.",
    sentiment: "+5.6%",
    status: "Breakout",
    gradient: "from-pink-400/70 to-indigo-400/70"
  }
];

const liquidityBands = [
  { label: "Mega cap", value: 72 },
  { label: "Large cap", value: 61 },
  { label: "Mid cap", value: 48 },
  { label: "Small cap", value: 34 }
];

export default function MarketsPage() {
  return (
    <div className="space-y-10">
      <section className="flex flex-col gap-4">
        <h2 className="text-3xl font-semibold text-foreground">Markets pulse</h2>
        <p className="text-muted-foreground">
          Curated venue intelligence, liquidity corridors, and sector sentiment in a premium glassmorphic shell.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <ChartShell title="Global liquidity map" description="Seven venue depth tracking the last 48 hours">
          <div className="grid h-full grid-cols-4 gap-3">
            {Array.from({ length: 12 }).map((_, index) => (
              <div
                key={index}
                className="flex flex-col justify-end gap-2 rounded-2xl border border-white/5 bg-white/5 p-2 text-[10px] uppercase tracking-[0.3em] text-slate-500 backdrop-blur-xl"
              >
                <div className="flex h-24 w-full items-end gap-1">
                  {Array.from({ length: 4 }).map((__, column) => (
                    <span
                      key={column}
                      className="w-full rounded-full bg-gradient-to-t from-primary/10 via-primary/40 to-primary/70"
                      style={{ height: `${Math.random() * 100}%` }}
                    />
                  ))}
                </div>
                Venue {index + 1}
              </div>
            ))}
          </div>
        </ChartShell>

        <Card translucent>
          <CardHeader>
            <CardTitle>Liquidity corridors</CardTitle>
            <CardDescription>Adaptive signal scoring by capitalization bands.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {liquidityBands.map((band) => (
              <div key={band.label} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{band.label}</span>
                  <span className="text-muted-foreground">{band.value}% engaged</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-primary/40 via-primary/60 to-primary"
                    style={{ width: `${band.value}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
          <CardFooter>
            <Button variant="ghost" size="sm">
              Export liquidity heatmap
            </Button>
          </CardFooter>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        {sectors.map((sector) => (
          <Card key={sector.title} translucent className="relative overflow-hidden">
            <span className={`absolute inset-x-8 top-4 h-px bg-gradient-to-r ${sector.gradient} blur-[2px]`} />
            <CardHeader>
              <CardTitle>{sector.title}</CardTitle>
              <CardDescription>{sector.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Sentiment</span>
                <span className="text-lg font-semibold text-primary">{sector.sentiment}</span>
              </div>
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.3em] text-muted-foreground">
                <span>Status</span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] text-foreground">{sector.status}</span>
              </div>
            </CardContent>
            <CardFooter className="flex items-center justify-between">
              <Button variant="ghost" size="sm">
                Add to watchlist
              </Button>
              <Button variant="accent" size="sm">
                View insights
              </Button>
            </CardFooter>
          </Card>
        ))}
      </section>
    </div>
  );
}

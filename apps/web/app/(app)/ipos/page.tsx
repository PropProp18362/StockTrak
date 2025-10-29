import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Skeleton
} from "@acme/ui";

const upcomingIPOs = [
  {
    symbol: "NEB",
    company: "Nebula Robotics",
    listingDate: "2024-11-12",
    priceRange: [28, 32],
    leadUnderwriter: "Aurora Securities",
    oversubscribed: "4.1x",
    spotlight:
      "Autonomous robotics platform with deep-tier manufacturing integrations designed for orbital industries."
  },
  {
    symbol: "LYNX",
    company: "Lynx Quantum Networks",
    listingDate: "2024-12-04",
    priceRange: [38, 46],
    leadUnderwriter: "Nova Capital",
    oversubscribed: "3.4x",
    spotlight:
      "Secure quantum communication fabric enabling sovereign-grade entanglement and key distribution."
  },
  {
    symbol: "HALO",
    company: "Halo BioSystems",
    listingDate: "2025-01-17",
    priceRange: [22, 27],
    leadUnderwriter: "Luminous Partners",
    oversubscribed: "5.6x",
    spotlight:
      "Regenerative biotech with AI-personalized therapies spanning oncology and metabolic disorders."
  }
];

export default function IposPage() {
  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h2 className="text-3xl font-semibold text-foreground">IPO runway</h2>
        <p className="text-muted-foreground">
          Track allocation windows, bookrunning velocity, and cross-market momentum before the opening print.
        </p>
      </section>

      <section className="grid gap-8 lg:grid-cols-3">
        {upcomingIPOs.map((ipo) => (
          <Card key={ipo.symbol} translucent className="relative">
            <span className="absolute inset-x-6 top-0 h-[120px] rounded-t-2xl bg-gradient-to-br from-primary/20 via-primary/25 to-sky-500/10 blur-3xl" />
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl text-foreground">{ipo.symbol}</CardTitle>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs uppercase tracking-[0.3em] text-primary">
                  {ipo.oversubscribed} demand
                </span>
              </div>
              <CardDescription>{ipo.company}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Listing date</p>
                <p className="text-lg font-semibold text-foreground">{ipo.listingDate}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">Price range</p>
                  <p className="text-base font-semibold text-foreground">
                    ${ipo.priceRange[0]} - ${ipo.priceRange[1]}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">Lead underwriter</p>
                  <p className="text-base font-semibold text-foreground">{ipo.leadUnderwriter}</p>
                </div>
              </div>
              <p className="text-muted-foreground">{ipo.spotlight}</p>
            </CardContent>
            <CardFooter className="flex items-center justify-between">
              <Button variant="ghost" size="sm">
                Allocate capital
              </Button>
              <Button variant="accent" size="sm">
                Share briefing
              </Button>
            </CardFooter>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card translucent>
          <CardHeader>
            <CardTitle>Allocation tracker</CardTitle>
            <CardDescription>Monitor bookbuilding status across syndicate partners.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xl">
                <div>
                  <p className="font-medium text-foreground">Syndicate desk {index + 1}</p>
                  <p className="text-xs text-muted-foreground">Soft circle commitments</p>
                </div>
                <span className="text-sm font-semibold text-primary">{85 - index * 6}%</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card translucent>
          <CardHeader>
            <CardTitle>Historical performance</CardTitle>
            <CardDescription>Premium lookback of 30 major offerings and their performance arcs.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-48 w-full" />
            <p className="text-xs text-muted-foreground">
              Blend first day return, volume velocity, and six-week post listing drift to calibrate sizing.
            </p>
          </CardContent>
          <CardFooter>
            <Button variant="ghost" size="sm">
              Open alpha model
            </Button>
          </CardFooter>
        </Card>
      </section>
    </div>
  );
}

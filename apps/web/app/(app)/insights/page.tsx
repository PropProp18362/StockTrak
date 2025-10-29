import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@acme/ui";

import { InsightsFeed } from "../../../components/insights-feed";

const narratives = [
  {
    title: "Macro velocity",
    description: "Liquidity corridors, rate expectations, and cross-asset overlays recalibrated every hour."
  },
  {
    title: "Equity radar",
    description: "Sector and factor blends with personalized alpha overlays tuned to your risk budget."
  },
  {
    title: "IPO flow",
    description: "Track allocation heat, oversubscription velocity, and post-listing drift scenarios."
  }
];

export default function InsightsPage() {
  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h2 className="text-3xl font-semibold text-foreground">Insights engine</h2>
        <p className="text-muted-foreground">
          Narrative intelligence, cross-asset models, and premium storytelling tuned for decisive action.
        </p>
      </section>

      <InsightsFeed />

      <section className="grid gap-6 lg:grid-cols-3">
        {narratives.map((narrative) => (
          <Card key={narrative.title} translucent>
            <CardHeader>
              <CardTitle>{narrative.title}</CardTitle>
              <CardDescription>{narrative.description}</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Crafted with adaptive storytelling layers, each deck mixes data visualization, generative commentary, and next-step callouts to accelerate conviction.
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}

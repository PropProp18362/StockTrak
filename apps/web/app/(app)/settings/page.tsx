import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from "@acme/ui";

const preferences = [
  {
    title: "Realtime alerts",
    description: "Receive push alerts when capital allocation shifts beyond your guardrails.",
    id: "realtime-alerts"
  },
  {
    title: "Priority allocations",
    description: "Surface allocation slots and bookbuild invites in a dedicated command lane.",
    id: "priority-allocations"
  },
  {
    title: "Research drops",
    description: "Get a curated digest when analyst notes hit the premium channel.",
    id: "research-drops"
  }
];

const devices = [
  { name: "Bloomberg Terminal", location: "London HQ", lastSeen: "Active now" },
  { name: "Aurora Mobile", location: "New York", lastSeen: "2 hours ago" },
  { name: "Command Deck", location: "Singapore", lastSeen: "Yesterday" }
];

export default function SettingsPage() {
  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h2 className="text-3xl font-semibold text-foreground">Settings</h2>
        <p className="text-muted-foreground">
          Fine tune your premium experience, alert thresholds, and collaborative surfaces.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card translucent>
          <CardHeader>
            <CardTitle>Experience</CardTitle>
            <CardDescription>Control the tone, cadence, and channels for your insights.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 text-sm">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.3em] text-muted-foreground" htmlFor="theme">
                Theme
              </label>
              <select
                id="theme"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-foreground shadow-[0_18px_44px_-30px_rgba(88,86,214,0.45)] backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-primary/60"
                defaultValue="system"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">System</option>
              </select>
            </div>
            <div className="space-y-3">
              <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Notifications</span>
              <div className="space-y-3">
                {preferences.map((preference) => (
                  <label
                    key={preference.id}
                    htmlFor={preference.id}
                    className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-white/20 hover:bg-white/10"
                  >
                    <span className="mt-1 inline-flex h-5 w-5 items-center justify-center rounded border border-white/40 bg-white/10">
                      <input id={preference.id} type="checkbox" defaultChecked className="accent-primary" />
                    </span>
                    <span>
                      <span className="font-medium text-foreground">{preference.title}</span>
                      <p className="text-xs text-muted-foreground">{preference.description}</p>
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.3em] text-muted-foreground" htmlFor="digest">
                Digest cadence
              </label>
              <input
                id="digest"
                type="range"
                min="1"
                max="5"
                defaultValue="2"
                className="w-full accent-primary"
              />
            </div>
          </CardContent>
        </Card>

        <Card translucent>
          <CardHeader>
            <CardTitle>Trusted devices</CardTitle>
            <CardDescription>Session intelligence and posture for every authenticated surface.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {devices.map((device) => (
              <div
                key={device.name}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-4 backdrop-blur-xl"
              >
                <div>
                  <p className="font-medium text-foreground">{device.name}</p>
                  <p className="text-xs text-muted-foreground">{device.location}</p>
                </div>
                <p className="text-xs text-primary">{device.lastSeen}</p>
              </div>
            ))}
          </CardContent>
          <div className="flex items-center justify-end gap-3 border-t border-white/10 bg-white/5 px-6 py-4 backdrop-blur-xl">
            <Button variant="ghost" size="sm">
              Review sessions
            </Button>
            <Button variant="accent" size="sm">
              Secure all
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
}

import Link from "next/link";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@acme/ui";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card translucent className="max-w-md text-center">
        <CardHeader>
          <CardTitle>We couldn&apos;t find that view</CardTitle>
          <CardDescription>
            The premium vista you&apos;re looking for has been archived. Navigate back to keep the flow alive.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center gap-3">
          <Button variant="ghost" asChild>
            <Link href="/insights">View insights</Link>
          </Button>
          <Button variant="accent" asChild>
            <Link href="/dashboard">Return to dashboard</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

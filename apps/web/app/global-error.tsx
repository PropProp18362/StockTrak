"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@acme/ui";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <Card translucent className="max-w-md text-center">
          <CardHeader>
            <CardTitle>Something felt off</CardTitle>
            <CardDescription>We logged the issue and are recalibrating the experience.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <p>Digest: {error.digest ?? "N/A"}</p>
            <div className="flex items-center justify-center gap-3">
              <Button variant="accent" size="sm" onClick={reset}>
                Try again
              </Button>
              <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")}>
                Back to dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </body>
    </html>
  );
}

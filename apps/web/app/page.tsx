"use client";

import { useCallback } from "react";
import { Button } from "@acme/ui";
import { clientConfig } from "@acme/config";

export default function HomePage() {
  const config = clientConfig();
  const openHealth = useCallback(() => {
    window.open("/api/health", "_blank", "noopener,noreferrer");
  }, []);

  return (
    <main className="container">
      <section className="hero">
        <h1>Welcome to the Acme Web App</h1>
        <p>
          The frontend is powered by Next.js 14 and shares UI primitives and configuration helpers
          via the monorepo packages.
        </p>
        <Button onClick={openHealth}>Check health endpoint</Button>
      </section>
      <section className="details">
        <h2>Current configuration</h2>
        <pre>{JSON.stringify(config, null, 2)}</pre>
      </section>
    </main>
  );
}

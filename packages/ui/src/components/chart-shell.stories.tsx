import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "./button";
import { ChartShell } from "./chart-shell";

const meta: Meta<typeof ChartShell> = {
  title: "Components/ChartShell",
  component: ChartShell,
  args: {
    title: "Market pulse",
    description: "Seven day trend with premium highlights"
  }
};

export default meta;

type Story = StoryObj<typeof ChartShell>;

export const Default: Story = {
  render: (args) => (
    <ChartShell
      {...args}
      action={
        <Button variant="ghost" size="sm">
          Export
        </Button>
      }
    >
      <div className="flex h-full items-end gap-4">
        {[38, 60, 42, 68, 80, 72, 94].map((value, index) => (
          <div key={value} className="flex flex-1 flex-col items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Day {index + 1}</span>
            <div className="flex h-full w-full items-end rounded-full bg-white/10 p-1">
              <div className="w-full rounded-full bg-gradient-to-b from-primary/80 to-primary/40" style={{ height: `${value}%` }} />
            </div>
          </div>
        ))}
      </div>
    </ChartShell>
  )
};

import type { Meta, StoryObj } from "@storybook/react";

import { Skeleton } from "./skeleton";

const meta: Meta<typeof Skeleton> = {
  title: "Components/Skeleton",
  component: Skeleton,
  args: {
    className: "h-16 w-full"
  }
};

export default meta;

type Story = StoryObj<typeof Skeleton>;

export const Default: Story = {};

export const CardPlaceholder: Story = {
  render: () => (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-white/10 p-6">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-5 w-40" />
      <div className="grid grid-cols-3 gap-3">
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
    </div>
  )
};

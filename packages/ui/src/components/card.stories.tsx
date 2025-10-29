import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "./button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";

const meta: Meta<typeof Card> = {
  title: "Components/Card",
  component: Card,
  args: {
    translucent: true
  }
};

export default meta;

type Story = StoryObj<typeof Card>;

export const Overview: Story = {
  render: (args) => (
    <Card {...args}>
      <CardHeader>
        <CardTitle>Daily performance</CardTitle>
        <CardDescription>Track the momentum of your portfolio with premium analytics.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-muted-foreground">Net Asset Value</p>
            <p className="text-2xl font-semibold text-foreground">$2.8M</p>
          </div>
          <div>
            <p className="text-muted-foreground">Today&apos;s Gain</p>
            <p className="text-2xl font-semibold text-emerald-400">+4.3%</p>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button variant="accent">Explore insights</Button>
      </CardFooter>
    </Card>
  )
};

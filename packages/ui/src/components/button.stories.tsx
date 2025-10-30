import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "./button";

const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  args: {
    children: "Trade now"
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "subtle", "outline", "ghost", "accent"]
    },
    size: {
      control: "select",
      options: ["sm", "md", "lg", "icon"]
    }
  }
};

export default meta;

type Story = StoryObj<typeof Button>;

export const Primary: Story = {};

export const Accent: Story = {
  args: {
    variant: "accent",
    children: "Lightning trade"
  }
};

export const Outline: Story = {
  args: {
    variant: "outline",
    children: "View analytics"
  }
};

import type { Meta, StoryObj } from "@storybook/react";
import { FilterChip } from "./filter-chip";

const meta: Meta<typeof FilterChip> = {
  title: "UI/FilterChip",
  component: FilterChip,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "active"],
    },
    size: {
      control: "select",
      options: ["sm", "md", "lg"],
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "Technology",
  },
};

export const Active: Story = {
  args: {
    variant: "active",
    children: "Technology",
  },
};

export const Small: Story = {
  args: {
    size: "sm",
    children: "Tech",
  },
};

export const Large: Story = {
  args: {
    size: "lg",
    children: "Technology Sector",
  },
};

export const Multiple: Story = {
  render: () => (
    <div className="flex gap-2">
      <FilterChip>Technology</FilterChip>
      <FilterChip active>Healthcare</FilterChip>
      <FilterChip>Finance</FilterChip>
      <FilterChip>Energy</FilterChip>
      <FilterChip>Consumer</FilterChip>
    </div>
  ),
};
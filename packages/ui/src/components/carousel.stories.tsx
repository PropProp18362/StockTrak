import type { Meta, StoryObj } from "@storybook/react";
import { Carousel } from "./carousel";
import { Card, CardContent, CardHeader, CardTitle } from "./card";

const meta: Meta<typeof Carousel> = {
  title: "UI/Carousel",
  component: Carousel,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    autoPlay: {
      control: "boolean",
    },
    interval: {
      control: "number",
    },
    showDots: {
      control: "boolean",
    },
    showArrows: {
      control: "boolean",
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const sampleSlides = [
  <Card key="1" translucent>
    <CardHeader>
      <CardTitle>Slide 1</CardTitle>
    </CardHeader>
    <CardContent>
      <p>This is the first slide with some content.</p>
    </CardContent>
  </Card>,
  <Card key="2" translucent>
    <CardHeader>
      <CardTitle>Slide 2</CardTitle>
    </CardHeader>
    <CardContent>
      <p>This is the second slide with different content.</p>
    </CardContent>
  </Card>,
  <Card key="3" translucent>
    <CardHeader>
      <CardTitle>Slide 3</CardTitle>
    </CardHeader>
    <CardContent>
      <p>This is the third slide with yet more content.</p>
    </CardContent>
  </Card>,
];

export const Default: Story = {
  args: {
    children: sampleSlides,
    className: "w-96 h-64",
  },
};

export const WithAutoPlay: Story = {
  args: {
    children: sampleSlides,
    autoPlay: true,
    interval: 3000,
    className: "w-96 h-64",
  },
};

export const WithoutDots: Story = {
  args: {
    children: sampleSlides,
    showDots: false,
    className: "w-96 h-64",
  },
};

export const WithoutArrows: Story = {
  args: {
    children: sampleSlides,
    showArrows: false,
    className: "w-96 h-64",
  },
};

export const Minimal: Story = {
  args: {
    children: sampleSlides,
    autoPlay: false,
    showDots: false,
    showArrows: false,
    className: "w-96 h-64",
  },
};
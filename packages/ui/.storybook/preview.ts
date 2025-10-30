import type { Preview } from "@storybook/react";

import "../src/styles.css";

const preview: Preview = {
  parameters: {
    backgrounds: {
      default: "Aurora",
      values: [
        { name: "Aurora", value: "hsl(var(--color-background))" },
        { name: "Dark", value: "#050816" }
      ]
    },
    controls: {
      expanded: true
    }
  },
  initialGlobals: {
    backgrounds: { value: "Aurora" }
  }
};

export default preview;

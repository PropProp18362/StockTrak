import type { ButtonHTMLAttributes, DetailedHTMLProps } from "react";
import React from "react";

export type ButtonVariant = "primary" | "secondary";

type BaseButtonProps = DetailedHTMLProps<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>;

export interface ButtonProps extends BaseButtonProps {
  variant?: ButtonVariant;
}

const baseStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: "0.75rem",
  padding: "0.625rem 1.5rem",
  fontSize: "0.95rem",
  fontWeight: 600,
  cursor: "pointer",
  border: "none",
  transition: "background-color 150ms ease, color 150ms ease"
};

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    backgroundColor: "#2563eb",
    color: "#ffffff"
  },
  secondary: {
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    color: "#ffffff"
  }
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, style, variant = "primary", type = "button", ...props },
  ref
) {
  const composedStyle = {
    ...baseStyle,
    ...variantStyles[variant],
    ...style
  } as React.CSSProperties;

  return <button ref={ref} type={type} className={className} style={composedStyle} {...props} />;
});

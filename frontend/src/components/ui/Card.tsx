import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "interactive";
  padding?: "none" | "sm" | "md" | "lg";
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = "default",
  padding = "md",
  className = "",
  ...props
}) => {
  const variantStyles = {
    default: "bg-bg-card border border-border",
    elevated: "bg-bg-elevated border border-border shadow-panel",
    interactive: "bg-bg-card border border-border hover:border-accent/40 hover:bg-bg-card-hover transition-all cursor-pointer",
  };

  const paddingStyles = {
    none: "",
    sm: "p-3",
    md: "p-4 sm:p-5",
    lg: "p-6 sm:p-8",
  };

  return (
    <div
      className={`rounded-card ${variantStyles[variant]} ${paddingStyles[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

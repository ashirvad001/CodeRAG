import React from "react";

export type BadgeVariant = "default" | "accent" | "success" | "warning" | "error" | "outline";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: "sm" | "md";
  className?: string;
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "default",
  size = "md",
  className = "",
  icon,
}) => {
  const variantStyles: Record<BadgeVariant, string> = {
    default: "bg-bg-secondary text-text-secondary border border-border",
    accent: "bg-accent/15 text-indigo-300 border border-accent/30",
    success: "bg-success/15 text-green-400 border border-success/30",
    warning: "bg-warning/15 text-amber-400 border border-warning/30",
    error: "bg-error/15 text-red-400 border border-error/30",
    outline: "bg-transparent text-text-secondary border border-border",
  };

  const sizeStyles = {
    sm: "text-[11px] px-1.5 py-0.5 gap-1",
    md: "text-xs px-2 py-0.5 gap-1.5",
  };

  return (
    <span
      className={`inline-flex items-center font-mono font-medium rounded ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {icon}
      {children}
    </span>
  );
};

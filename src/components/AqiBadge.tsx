import React from "react";
import { getAqiCategory } from "@/constants/aqi";

interface AqiBadgeProps {
  aqi: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export const AqiBadge: React.FC<AqiBadgeProps> = ({ aqi, className = "", size = "md" }) => {
  const category = getAqiCategory(aqi);

  const sizeClasses = {
    sm: "px-2.5 py-0.5 text-xs font-medium",
    md: "px-3 py-1 text-sm font-semibold",
    lg: "px-4 py-1.5 text-base font-bold",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border shadow-sm ${sizeClasses[size]} ${className}`}
      style={{
        backgroundColor: category.bgColor,
        borderColor: category.borderColor,
        color: category.textColor,
      }}
      role="status"
      aria-label={`Air Quality Index: ${aqi}, Category: ${category.label}`}
    >
      <span aria-hidden="true" className="text-base select-none">
        {category.icon}
      </span>
      <span>{category.label}</span>
      <span className="opacity-75 font-mono text-xs">({aqi})</span>
    </span>
  );
};

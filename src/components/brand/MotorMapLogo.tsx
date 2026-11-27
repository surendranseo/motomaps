import React from "react";

interface MotorMapLogoProps {
  variant?: "main" | "compact" | "icon" | "mobile" | "dark" | "icon-dark";
  className?: string;
}

export function MotorMapLogo({ variant = "compact", className = "" }: MotorMapLogoProps) {
  if (variant === "icon") {
    return (
      <img
        src="/brand/logo-icon.svg"
        alt="MotorMap"
        className={className || "h-9 w-9 object-contain"}
      />
    );
  }
  if (variant === "icon-dark") {
    return (
      <img
        src="/brand/logo-icon-dark.svg"
        alt="MotorMap"
        className={className || "h-10 w-10 object-contain"}
      />
    );
  }
  if (variant === "dark") {
    return (
      <img
        src="/brand/logo-dark.svg"
        alt="MotorMap — Find. List. Connect."
        className={className || "h-14 w-auto object-contain"}
      />
    );
  }
  if (variant === "main") {
    return (
      <img
        src="/brand/logo-main.svg"
        alt="MotorMap — Find. List. Connect."
        className={className || "h-12 w-auto object-contain"}
      />
    );
  }
  if (variant === "mobile") {
    return (
      <img
        src="/brand/logo-mobile.svg"
        alt="MotorMap"
        className={className || "h-8 w-auto object-contain"}
      />
    );
  }
  return (
    <img
      src="/brand/logo-compact.svg"
      alt="MotorMap"
      className={className || "h-9 w-auto object-contain"}
    />
  );
}

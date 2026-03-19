"use client";

import { motion, HTMLMotionProps } from "framer-motion";
import React from "react";

interface CardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: React.ReactNode;
  variant?: "default" | "elevated" | "glass";
  padding?: "sm" | "md" | "lg";
}

const cardVariants = {
  default: "bg-white shadow-card",
  elevated: "bg-white shadow-elevated",
  glass: "bg-white/70 backdrop-blur-md shadow-soft",
};

const paddings = {
  sm: "p-3",
  md: "p-4",
  lg: "p-6",
};

export function Card({
  children,
  variant = "default",
  padding = "md",
  className = "",
  ...props
}: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`
        rounded-3xl
        ${cardVariants[variant]}
        ${paddings[padding]}
        ${className}
      `}
      {...props}
    >
      {children}
    </motion.div>
  );
}

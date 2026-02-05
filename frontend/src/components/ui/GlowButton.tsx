import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/utils";

type Props = React.ComponentPropsWithoutRef<"button"> & {
  variant?: "primary" | "secondary";
};

export function GlowButton({ className, variant = "primary", ...props }: Props) {
  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "group relative inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold",
        "shadow-glow transition",
        variant === "primary"
          ? "bg-gradient-to-r from-cyan-400 via-sky-400 to-purple-400 text-slate-950"
          : "bg-white/6 text-white border border-white/10 hover:border-white/20",
        className
      )}
      {...(props as any)}
    >
      <span className="absolute -inset-[1px] rounded-xl opacity-0 blur-md transition-opacity bg-gradient-to-r from-cyan-400/40 via-sky-400/40 to-purple-400/40 group-hover:opacity-100" />
      <span className="relative">{props.children}</span>
    </motion.button>
  );
}

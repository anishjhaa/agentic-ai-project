import React from "react";
import { motion } from "framer-motion";

export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden bg-[#060714]"
    >
      {/* Top vivid fuchsia-violet-cyan aurora */}
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.32, 0.45, 0.32],
        }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-48 left-1/2 h-[560px] w-[960px] -translate-x-1/2 rounded-full bg-gradient-to-r from-fuchsia-600/30 via-violet-600/30 to-cyan-500/25 blur-[130px]"
      />

      {/* Bottom-left electric indigo-violet orb */}
      <motion.div
        animate={{
          x: [0, 35, 0],
          y: [0, -25, 0],
        }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-44 -left-28 h-[460px] w-[460px] rounded-full bg-gradient-to-tr from-violet-600/25 to-fuchsia-500/20 blur-[135px]"
      />

      {/* Bottom-right neon cyan-teal orb */}
      <motion.div
        animate={{
          x: [0, -35, 0],
          y: [0, 25, 0],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-40 -right-28 h-[460px] w-[460px] rounded-full bg-gradient-to-tl from-cyan-500/25 to-indigo-500/20 blur-[135px]"
      />

      {/* Crisp subtle dot matrix */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(196, 181, 253, 0.35) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Soft depth vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(4,5,14,0.75)_100%)]" />
    </div>
  );
}

export default AmbientBackground;

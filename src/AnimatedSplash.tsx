import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const AnimatedSplash = ({ onFinish }: { onFinish: () => void }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Progress simulation (0% to 100% over 3 seconds)
    const duration = 3000;
    const steps = 100;
    const intervalTime = duration / steps;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, intervalTime);

    // Trigger finish after full duration
    const timer = setTimeout(() => {
      onFinish();
    }, duration);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [onFinish]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black overflow-hidden">
      {/* Background Gradient */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(circle at center, #111827, #000000)",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5 }}
      />

      {/* Floating particles */}
      {[...Array(30)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-white/10 blur-sm"
          style={{
            width: `${Math.random() * 4 + 2}px`,
            height: `${Math.random() * 4 + 2}px`,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
          }}
          animate={{
            y: ["0%", "-20%", "0%"],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{
            duration: Math.random() * 5 + 5,
            repeat: Infinity,
            delay: Math.random() * 2,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Glowing Circle with Dynamic Text */}
      <motion.div
        className="relative z-10 flex items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 via-fuchsia-600 to-pink-500 shadow-2xl border-[3px] border-white/20 px-10 py-8"
        animate={{
          scale: [1, 1.05, 1],
          boxShadow: [
            "0 0 20px rgba(255,255,255,0.1)",
            "0 0 40px rgba(255,255,255,0.25)",
            "0 0 20px rgba(255,255,255,0.1)",
          ],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <motion.span
          className="text-white text-3xl md:text-4xl font-bold tracking-wide text-center"
          animate={{
            opacity: [1, 0.9, 1],
            letterSpacing: ["0.05em", "0.1em", "0.05em"],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          VegaPunk&apos;s Agent
        </motion.span>
      </motion.div>

      {/* Tagline */}
      <motion.h2
        className="absolute bottom-20 text-center text-base md:text-lg text-white/80 font-medium tracking-wider"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: [30, 0, 10, 0], opacity: 1 }}
        transition={{
          duration: 3,
          ease: "easeInOut",
          repeat: Infinity,
        }}
      >
        Navigating the Depths of Intelligence...
      </motion.h2>

      {/* Progress Percentage */}
      <motion.div
        className="absolute bottom-10 text-white text-sm font-mono tracking-wide"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 1 }}
      >
        Loading... {progress}%
      </motion.div>
    </div>
  );
};

export default AnimatedSplash;

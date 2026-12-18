"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type EncryptedTextProps = {
  text: string;
  className?: string;
  revealDelayMs?: number;
  charset?: string;
  flipDelayMs?: number;
  encryptedClassName?: string;
  revealedClassName?: string;
};

const DEFAULT_CHARSET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-={}[];:,.<>/?";

export function EncryptedText({
  text,
  className,
  revealDelayMs = 50,
  charset = DEFAULT_CHARSET,
  flipDelayMs = 50,
  encryptedClassName,
  revealedClassName,
}: EncryptedTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const reducedMotion = useReducedMotion();
  const [frame, setFrame] = useState({ revealed: text.length, display: text });

  useEffect(() => {
    if (!isInView || reducedMotion || !text) return;
    const alphabet = charset || DEFAULT_CHARSET;
    const start = performance.now();
    let lastFlip = -Infinity;
    let previousCount = -1;
    let scrambled = text;
    let animationFrame: number;

    const update = (now: number) => {
      const revealed = Math.min(text.length, Math.floor((now - start) / Math.max(1, revealDelayMs)));
      const shouldFlip = now - lastFlip >= Math.max(0, flipDelayMs);
      if (shouldFlip) {
        scrambled = text.split("").map(char =>
          char === " " ? char : alphabet.charAt(Math.floor(Math.random() * alphabet.length)),
        ).join("");
        lastFlip = now;
      }
      if (shouldFlip || revealed !== previousCount) {
        setFrame({ revealed, display: text.slice(0, revealed) + scrambled.slice(revealed) });
        previousCount = revealed;
      }
      if (revealed < text.length) animationFrame = requestAnimationFrame(update);
    };

    animationFrame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationFrame);
  }, [isInView, reducedMotion, text, revealDelayMs, flipDelayMs, charset]);

  if (!text) return null;
  return (
    <motion.span ref={ref} className={cn(className)} aria-label={text}>
      {text.split("").map((char, index) => {
        const revealed = reducedMotion || index < frame.revealed;
        return (
          <span key={index} aria-hidden="true" className={revealed ? revealedClassName : encryptedClassName}>
            {revealed ? char : frame.display[index] ?? char}
          </span>
        );
      })}
    </motion.span>
  );
}

export default EncryptedText;

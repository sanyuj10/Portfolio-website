"use client";

import type { MotionValue } from "motion/react";
import {
  motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll,
  useSpring, useTransform, useVelocity,
} from "motion/react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function wrap(min: number, max: number, value: number) {
  const range = max - min;
  return range > 0 ? (((value - min) % range + range) % range) + min : min;
}

const ScrollVelocityContext = createContext<MotionValue<number> | null>(null);

function useVelocityFactor() {
  const { scrollY } = useScroll();
  const smoothVelocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  return useTransform(smoothVelocity, (value) =>
    Math.sign(value) * Math.min(5, Math.abs(value) / 200),
  );
}

export function ScrollVelocityContainer({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  const velocityFactor = useVelocityFactor();
  return (
    <ScrollVelocityContext.Provider value={velocityFactor}>
      <div className={cn("relative w-full", className)} {...props}>{children}</div>
    </ScrollVelocityContext.Provider>
  );
}

interface ScrollVelocityRowProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  baseVelocity?: number;
  direction?: 1 | -1;
  scrollReactivity?: boolean;
}

function ScrollVelocityRowImpl({
  children, baseVelocity = 5, direction = 1, className, velocityFactor,
  scrollReactivity = true, ...props
}: ScrollVelocityRowProps & { velocityFactor: MotionValue<number> }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const blockRef = useRef<HTMLDivElement>(null);
  const [numCopies, setNumCopies] = useState(1);
  const baseX = useMotionValue(0);
  const unitWidth = useMotionValue(0);
  const currentDirection = useRef<number>(direction);
  const inView = useRef(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    const block = blockRef.current;
    if (!container || !block || reduced) return;

    const measure = () => {
      const width = block.getBoundingClientRect().width;
      unitWidth.set(width);
      setNumCopies(width ? Math.max(3, Math.ceil(container.clientWidth / width) + 2) : 1);
    };
    const resize = new ResizeObserver(measure);
    resize.observe(container);
    resize.observe(block);
    measure();

    const observer = new IntersectionObserver(([entry]) => {
      inView.current = entry.isIntersecting;
    });
    observer.observe(container);
    return () => {
      resize.disconnect();
      observer.disconnect();
      inView.current = false;
    };
  }, [reduced, unitWidth]);

  const x = useTransform([baseX, unitWidth], ([offset, width]) =>
    -wrap(0, Number(width), Number(offset)),
  );

  useAnimationFrame((_, delta) => {
    if (reduced || !inView.current || document.hidden) return;
    const velocity = scrollReactivity ? velocityFactor.get() : 0;
    if (Math.abs(velocity) > 0.1) currentDirection.current = velocity < 0 ? -direction : direction;
    const width = unitWidth.get();
    if (!width) return;
    const speed = width * baseVelocity / 100 * (1 + Math.min(5, Math.abs(velocity)));
    baseX.set(wrap(0, width, baseX.get() - currentDirection.current * speed * Math.min(delta, 64) / 1000));
  });

  if (reduced) {
    return <div className={cn("sv-row sv-static", className)} {...props}>{children}</div>;
  }

  return (
    <div className={cn("sv-row w-full overflow-hidden whitespace-nowrap", className)} ref={containerRef} {...props}>
      <motion.div className="sv-track inline-flex items-center will-change-transform" style={{ x }}>
        {Array.from({ length: numCopies }, (_, index) => (
          <div className="sv-copy inline-flex shrink-0 items-center" key={index}
            aria-hidden={index > 0 ? true : undefined} ref={index === 0 ? blockRef : null}>
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

function ScrollVelocityRowLocal(props: ScrollVelocityRowProps) {
  const velocityFactor = useVelocityFactor();
  return <ScrollVelocityRowImpl {...props} velocityFactor={velocityFactor} />;
}

export function ScrollVelocityRow(props: ScrollVelocityRowProps) {
  const sharedVelocity = useContext(ScrollVelocityContext);
  return sharedVelocity
    ? <ScrollVelocityRowImpl {...props} velocityFactor={sharedVelocity} />
    : <ScrollVelocityRowLocal {...props} />;
}

export default ScrollVelocityRow;

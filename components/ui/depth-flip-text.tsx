"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface DepthFlipTextProps {
  text: string;
  scrollSection: HTMLElement;
}

export default function DepthFlipText({ text, scrollSection }: DepthFlipTextProps) {
  const contentRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const content = contentRef.current;
    const frame = content?.parentElement;
    if (!content || !frame) return;

    const fit = () => {
      if (!content.offsetWidth) return;
      const scale = Math.min(1, frame.clientWidth / content.offsetWidth);
      content.style.setProperty("--wordmark-fit", String(scale));
    };
    const observer = new ResizeObserver(fit);
    observer.observe(content);
    observer.observe(frame);
    fit();

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const cubes = content.querySelectorAll<HTMLElement>(".depth-flip-cube");
      const timeline = gsap.timeline({ paused: true });
      timeline.fromTo(cubes, { "--cube-angle": "0deg" }, {
        "--cube-angle": "90deg",
        duration: 0.57,
        ease: "power2.inOut",
        stagger: 0.034,
      });

      const trigger = ScrollTrigger.create({
        trigger: scrollSection,
        animation: timeline,
        start: "top top",
        end: () => "+=" + Math.round(scrollSection.offsetHeight * 0.72),
        scrub: true,
      });
      return () => trigger.kill();
    }, content);

    return () => {
      media.revert();
      observer.disconnect();
    };
  }, [text, scrollSection]);

  return (
    <span className="hero-wordmark-fit depth-flip" ref={contentRef}>
      {Array.from(text, (letter, index) => (
        <span className="depth-flip-char" aria-hidden="true" key={index}>
          <span className="depth-flip-cube">
            <span className="depth-flip-front">{letter === " " ? "\u00a0" : letter}</span>
            <span className="depth-flip-back">{letter === " " ? "\u00a0" : letter}</span>
          </span>
        </span>
      ))}
    </span>
  );
}

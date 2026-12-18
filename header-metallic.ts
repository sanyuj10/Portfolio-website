import { MetallicShaderMount } from "@/components/ui/metallic-surface";

const chromeUniforms = {
  colorBack: "#000000",
  colorTint: "#ffffff",
  repetition: 4,
  softness: 0.5,
  angle: 45,
  scale: 8,
  distortion: 0,
  shiftRed: 0.3,
  shiftBlue: 0.3,
};

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
export function mountMetallicSurface(surface: HTMLElement) {
  const host = surface.parentElement;
  if (!host) return;
  const renderer = new MetallicShaderMount(surface, chromeUniforms, 0);
  let pulseUntil = 0;
  const updateSpeed = () => {
    renderer.setSpeed(reducedMotion.matches || document.hidden ? 0 : performance.now() < pulseUntil ? 2.4 : host.matches(":hover, :focus-within") ? 1 : 0.6);
  };
  const events = ["pointerenter", "pointerleave", "focusin", "focusout"];
  const onHover = () => requestAnimationFrame(updateSpeed);
  for (const event of events) host.addEventListener(event, onHover);
  let timer = 0;
  const onClick = () => {
    if (reducedMotion.matches) return;
    pulseUntil = performance.now() + 300;
    updateSpeed();
    window.clearTimeout(timer);
    timer = window.setTimeout(updateSpeed, 305);
  };
  host.addEventListener("click", onClick);
  reducedMotion.addEventListener("change", updateSpeed);
  document.addEventListener("visibilitychange", updateSpeed);
  updateSpeed();
  return () => {
    window.clearTimeout(timer);
    for (const event of events) host.removeEventListener(event, onHover);
    host.removeEventListener("click", onClick);
    reducedMotion.removeEventListener("change", updateSpeed);
    document.removeEventListener("visibilitychange", updateSpeed);
    renderer.dispose();
  };
}

document.querySelectorAll<HTMLElement>("header .header-metallic-surface").forEach(mountMetallicSurface);

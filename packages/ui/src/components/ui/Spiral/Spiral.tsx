// Evolutility-UI-React :: ui/Spiral/Spiral.tsx
// Spiral (from the Evoluteur blog) that spins while the mouse is over it,
// then finishes its turn and eases to a stop.
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useEffect, useRef } from "react";

import "./Spiral.scss";

const SPEED = 180; // - degrees per second while hovered

const path =
  "M50.00,8.00 L42.50,9.12 L35.39,11.55 L28.92,15.19 L23.27,19.89 L18.61,25.48 L15.08,31.75 L12.78,38.48 L11.74,45.44 L11.98,52.39 L13.45,59.11 L16.09,65.38 L19.78,71.00 L24.37,75.80 L29.70,79.65 L35.56,82.43 L41.75,84.08 L48.07,84.58 L54.29,83.93 L60.21,82.19 L65.65,79.43 L70.44,75.78 L74.43,71.39 L77.52,66.40 L79.62,61.01 L80.69,55.41 L80.73,49.79 L79.76,44.32 L77.85,39.20 L75.07,34.58 L71.55,30.60 L67.43,27.37 L62.86,24.98 L58.01,23.48 L53.04,22.90 L48.13,23.23 L43.43,24.43 L39.11,26.43 L35.28,29.14 L32.07,32.44 L29.55,36.21 L27.79,40.30 L26.83,44.57 L26.66,48.86 L27.27,53.03 L28.60,56.95 L30.59,60.50 L33.14,63.56 L36.15,66.05 L39.49,67.91 L43.05,69.11 L46.68,69.62 L50.27,69.46 L53.70,68.67 L56.85,67.29 L59.63,65.41 L61.96,63.10 L63.78,60.46 L65.05,57.60 L65.76,54.64 L65.91,51.67 L65.52,48.81 L64.63,46.13 L63.30,43.74 L61.60,41.70 L59.61,40.05 L57.42,38.84 L55.11,38.08 L52.78,37.78 L50.51,37.91 L48.38,38.45 L46.45,39.34 L44.80,40.54 L43.45,41.97 L42.44,43.56 L41.77,45.25 L41.46,46.96 L41.48,48.62 L41.80,50.17 L42.39,51.56 L43.20,52.75 L44.17,53.70 L45.26,54.39 L46.39,54.83 L47.51,55.02 L48.58,54.97 L49.54,54.71 L50.36,54.28 L51.01,53.73 L51.48,53.10 L51.76,52.43";

const Spiral = ({ className = "" }: { className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let deg = 0;
    let raf: number | null = null;
    let last = 0;
    const set = (transition: string) => {
      el.style.transition = transition;
      el.style.transform = `rotate(${deg}deg)`;
    };
    const step = (time: number) => {
      if (!last) last = time;
      deg += (SPEED * (time - last)) / 1000;
      last = time;
      set("none");
      raf = requestAnimationFrame(step);
    };
    const onEnter = () => {
      last = 0;
      raf = requestAnimationFrame(step);
    };
    // - finish the turn (no spinning back), eases to a stop
    const onLeave = () => {
      if (raf !== null) cancelAnimationFrame(raf);
      raf = null;
      deg = Math.ceil(deg / 360) * 360;
      set("transform 0.6s ease-out");
    };
    // - back to a small angle (the value doesn't grow forever)
    const onEnd = (e: TransitionEvent) => {
      if (e.propertyName !== "transform") return;
      deg = deg % 360;
      set("none");
    };
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    el.addEventListener("transitionend", onEnd);
    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      el.removeEventListener("transitionend", onEnd);
    };
  }, []);

  return (
    <div ref={ref} className={"evo-spiral " + className} aria-hidden="true">
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <path
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

export default Spiral;

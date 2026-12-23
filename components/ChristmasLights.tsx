"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { memo, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { strand } from "@/lib/christmasLights";
import LightPlug from "./LightPlug";
import styles from "./ChristmasLights.module.css";

const COLORS = [
  "#ff2246", "#ff971e", "#ffdc43", "#0bfa88", "#338aff",
  "#bf5aff", "#ff325c", "#ffae29", "#12eaca", "#616dff",
];

const Bulbs = memo(function Bulbs({ shape }: { shape: ReturnType<typeof strand> }) {
  const id = useId();
  return (
    <svg className={styles.strand} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-metal`}>
          <stop stopColor="#121213" />
          <stop offset=".22" stopColor="#757579" />
          <stop offset=".44" stopColor="#38383b" />
          <stop offset=".85" stopColor="#151516" />
          <stop offset="1" stopColor="#49494b" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2=".85" y2="1">
          <stop stopColor="#0d0d0f" />
          <stop offset=".38" stopColor="#25262b" />
          <stop offset=".7" stopColor="#121214" />
          <stop offset="1" stopColor="#555459" />
        </linearGradient>
        {COLORS.map((color, i) => (
          <radialGradient key={color} id={`${id}-halo-${i}`}>
            <stop stopColor={color} />
            <stop offset=".04" stopColor={color} stopOpacity=".68" />
            <stop offset=".095" stopColor={color} stopOpacity=".24" />
            <stop offset=".22" stopColor={color} stopOpacity=".075" />
            <stop offset=".38" stopColor={color} stopOpacity=".022" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
        ))}
        <g id={`${id}-hook`}>
          <rect x="-3.5" y="-5" width="7" height="11" rx="2.5" fill="#060606" stroke="#49494a" />
          <rect x="-2.5" y="-4.8" width="5" height="9.6" rx="2" fill={`url(#${id}-metal)`} />
          <path d="M-1.8-4h3.1" stroke="#dfdedc" strokeLinecap="round" />
          <path d="M-2 3.5h4" stroke="#111" strokeLinecap="round" />
        </g>
        <path id={`${id}-lens`} d="M-2.6 3Q-3.5 8.9-1 11.4Q0 12.7 1 11.4Q3.5 8.9 2.6 3Z" />
        <g id={`${id}-off`}>
          <use href={`#${id}-lens`} fill={`url(#${id}-glass)`} stroke="#68686c" strokeWidth=".65" />
          <path d="M-1 3.6v4.1l1.8-.8V3.6" stroke="#636165" strokeWidth=".55" fill="none" />
          <path d="M-1.8 5v2.3M1 10l.7-1.5" stroke="#b4b3b3" strokeWidth=".75" strokeLinecap="round" />
        </g>
        <g id={`${id}-cap`}>
          <rect x="-3.3" y="-2.5" width="6.6" height="6.5" rx="1.3" fill={`url(#${id}-metal)`} stroke="#09090a" strokeWidth=".9" />
          <path d="M-2.6 2.6h5.2" stroke="#09090a" />
          <path d="M-2.6-1.6H2" stroke="#98989d" strokeWidth=".5" />
        </g>
      </defs>

      <path className={styles.cable} d={shape.wire} />
      <path className={styles.braid} d={shape.wire} />
      {shape.hooks.map(({ x, y }, i) => <use key={i} href={`#${id}-hook`} x={x} y={y} />)}
      {shape.bulbs.map(({ x, y, angle }, i) => {
        const color = i % COLORS.length;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`} className={styles.bulb}>
            <use href={`#${id}-off`} />
            <g
              className={styles.light}
              style={{
                color: COLORS[color],
                "--delay": `${Math.round(110 * (1 - x / shape.width))}ms`,
              } as CSSProperties}
            >
              <circle cy="8" r="102" fill={`url(#${id}-halo-${color})`} />
              <use href={`#${id}-lens`} fill="currentColor" />
              <ellipse cy="7.3" rx="1.7" ry="3.5" fill="white" opacity=".4" />
              <ellipse cy="7.8" rx="1" ry="2.6" fill="#fffbea" />
              {i % 4 === 1 && (
                <path
                  className={styles.glint}
                  style={{ animationDelay: `-${(i * 0.37) % 4}s` }}
                  d="M0-3 .7 7 9 8 .7 8.6 0 19-.7 8.6-9 8-.7 7Z"
                  fill="white"
                />
              )}
            </g>
            <use href={`#${id}-cap`} />
            <rect className={styles.glass} x="-9" y="-5" width="18" height="21" fill="transparent" />
          </g>
        );
      })}
    </svg>
  );
});

export default function ChristmasLights({ scrollRef }: { scrollRef: RefObject<HTMLDivElement | null> }) {
  const root = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [on, setOn] = useState(false);
  // About's Back button sits outside the mobile scroller. Anchor to the page
  // edge, then move with the introduction so the lights never cover later text.
  const { scrollY } = useScroll({ container: scrollRef });
  const y = useTransform(scrollY, [0, 180], [0, -180]);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);
  const shape = useMemo(() => width ? strand(width) : null, [width]);

  return (
    <motion.div
      ref={root}
      className={styles.lights}
      data-lit={on}
      style={{ y }}
      onFocus={(event) => {
        if (scrollRef.current && event.target.matches(":focus-visible")) scrollRef.current.scrollTop = 0;
      }}
    >
      {shape && (
        <>
          <Bulbs shape={shape} />
          <LightPlug key={shape.plug.scale} on={on} setOn={setOn} geometry={shape.plug} />
        </>
      )}
    </motion.div>
  );
}

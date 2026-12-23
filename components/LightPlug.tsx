"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useEffect, useId, useRef, type PointerEvent } from "react";
import { dragPlug, FEED_X, plugPose, SEATED, type PlugGeometry } from "@/lib/christmasLights";
import styles from "./ChristmasLights.module.css";

type Grab = {
  id: number;
  x: number;
  y: number;
  plugX: number;
  docked: boolean;
  startedOn: boolean;
};

type Props = {
  on: boolean;
  setOn: (on: boolean) => void;
  geometry: PlugGeometry;
};

const swing = { type: "spring", stiffness: 82, damping: 3.6, restDelta: 0.15 } as const;

export default function LightPlug({ on, setOn, geometry }: Props) {
  const { scale, centerY, drop } = geometry;
  const controlHeight = 26 + drop + 32;
  const id = useId();
  const reduce = useReducedMotion();
  const grab = useRef<Grab | null>(null);
  const dragged = useRef(false);
  const x = useMotionValue(on ? SEATED.x : FEED_X);
  const y = useMotionValue(on ? 0 : drop);
  const turn = useMotionValue(on ? 1 : 0);
  const pose = useTransform(() => plugPose(geometry, x.get(), y.get(), turn.get()));
  const height = useTransform(pose, (p) => p.height);
  const angle = useTransform(pose, (p) => p.angle);
  const cable = useTransform(pose, (p) => p.cable);

  useEffect(() => {
    if (reduce || x.get() !== FEED_X) return;
    const motion = animate(x, FEED_X, { ...swing, velocity: -190 });
    return () => motion.stop();
  }, [reduce, x]);

  function settle(connected: boolean, snap = false) {
    if (reduce) {
      x.jump(connected ? SEATED.x : FEED_X);
      y.jump(connected ? 0 : drop);
      turn.jump(connected ? 1 : 0);
      setOn(connected);
    } else if (connected) {
      const duration = snap ? 0.08 : 0.28;
      const guide = { duration: duration * 0.72, ease: "easeInOut" } as const;
      animate(turn, 1, guide);
      animate(y, 0, guide);
      animate(x, SEATED.x, { duration, ease: "easeInOut", onComplete: () => setOn(true) });
    } else {
      setOn(false);
      // Let the pins slide out before the plug drops. Carry the hand's
      // velocity into the swing, with a limit for abrupt touch releases.
      const delay = x.get() === SEATED.x ? 0.06 : 0;
      const velocity = Math.max(-240, Math.min(240, x.getVelocity()));
      const release = { type: "spring", stiffness: 380, damping: 32, delay } as const;
      animate(turn, 0, release);
      animate(y, drop, release);
      animate(x, FEED_X, { ...swing, velocity });
    }
  }

  function start(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    x.stop();
    y.stop();
    turn.stop();
    dragged.current = false;
    grab.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      plugX: x.get(),
      docked: on,
      startedOn: on,
    };
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const press = grab.current;
    if (!press || press.id !== event.pointerId) return;
    const dx = event.clientX - press.x;
    const dy = event.clientY - press.y;
    if (!dragged.current && Math.hypot(dx, dy) < 5) return;
    dragged.current = true;
    const to = dragPlug(press.plugX + dx / scale, (press.startedOn ? 0 : drop) + dy / scale, drop);
    if (to === SEATED) {
      if (!press.docked) settle(true, true);
      press.docked = true;
      return;
    }
    if (press.docked) x.stop();
    press.docked = false;
    x.set(to.x);
    y.jump(to.y);
    turn.jump(to.turn);
    setOn(false);
  }

  function end(event: PointerEvent<HTMLButtonElement>) {
    const press = grab.current;
    if (!press || press.id !== event.pointerId) return;
    grab.current = null;
    if (event.type !== "pointerup") settle(press.startedOn);
    else if (dragged.current && !press.docked) settle(false);
  }

  return (
    <button
      type="button"
      role="switch"
      aria-label="Christmas lights"
      aria-checked={on}
      title={on ? "Unplug the lights" : "Drag or tap to plug in the lights"}
      className={styles.control}
      style={{ top: centerY - 26 * scale, width: 154 * scale, height: controlHeight * scale }}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onClick={(event) => {
        // Ignore the click after a captured drag, but always accept keyboard activation.
        if (!event.detail || !dragged.current) settle(!on);
      }}
    >
      <svg viewBox={`-154 -26 154 ${controlHeight}`} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-rubber`} x2="0" y2="1">
            <stop stopColor="#151518" />
            <stop offset=".11" stopColor="#47474c" />
            <stop offset=".25" stopColor="#5a5a5e" />
            <stop offset=".45" stopColor="#29292d" />
            <stop offset=".8" stopColor="#101012" />
            <stop offset="1" stopColor="#242427" />
          </linearGradient>
          <linearGradient id={`${id}-pins`} x2="0" y2="1">
            <stop stopColor="#85837e" />
            <stop offset=".3" stopColor="#fffbe5" />
            <stop offset=".65" stopColor="#98958e" />
            <stop offset="1" stopColor="#43403c" />
          </linearGradient>
          <linearGradient id={`${id}-case`} x2="0" y2="1">
            <stop stopColor="#5e5e62" />
            <stop offset=".06" stopColor="#28292d" />
            <stop offset=".2" stopColor="#38393d" />
            <stop offset=".65" stopColor="#19191c" />
            <stop offset=".97" stopColor="#101012" />
            <stop offset="1" stopColor="#37373b" />
          </linearGradient>
        </defs>

        <motion.path d={cable} className={styles.cable} />
        <motion.path d={cable} className={styles.braid} />
        <motion.g style={{ x, y: height, rotate: angle, originX: 31 / 60 }}>
          {[-5, 5].map((dy) => (
            <g key={dy} transform={`translate(0 ${dy})`}>
              <rect x="14" y="-1.75" width="15" height="3.5" rx="1" fill={`url(#${id}-pins)`} />
              <circle cx="26" r=".8" fill="#3f3e38" />
            </g>
          ))}
          <g fill={`url(#${id}-rubber)`} stroke="#09090b" strokeWidth=".9">
            <rect x="-31" y="-4" width="17" height="8" rx="2" />
            <path d="M-20-4Q-16-11-4-11H14V11H-4Q-16 11-20 4Z" />
            <rect x="12" y="-12" width="4" height="24" rx="1.2" />
          </g>
          <path d="M-28-4v8m3-8v8m3-8v8M-13-8V8m3-17V9m3-19v20m3-20v20" stroke="#0c0c0e" strokeWidth="1.5" />
          <path className={styles.arrow} d="M2.5-3 6 0 2.5 3" fill="none" strokeWidth="1.2" strokeLinecap="round" />
        </motion.g>

        <g>
          <rect x="-35" y="-17" width="14" height="34" rx="4" fill={`url(#${id}-rubber)`} stroke="#050506" />
          <rect x="-46" y="-13" width="16" height="26" rx="3" fill={`url(#${id}-case)`} stroke="#4b4b50" strokeWidth=".8" />
          {[-5, 5].map((dy) => (
            <rect key={dy} x="-46" y={dy - 2.5} width="9" height="5" rx="1" fill="#050507" stroke="#535357" strokeWidth=".8" />
          ))}
          <rect x="-28" y="-25" width="40" height="50" rx="5" fill={`url(#${id}-case)`} stroke="#55555a" strokeWidth=".8" />
          <path d="M-24-23v46" stroke="#08080a" />
          <path d="M-23-23v46" stroke="#ffffff" strokeOpacity=".13" />
          <rect x="-15" y="-6" width="5" height="12" rx="2.5" fill="#080809" stroke="#474749" />
          <rect className={styles.pilot} x="-13.5" y="-4" width="2" height="8" rx="1" />
        </g>
      </svg>
    </button>
  );
}

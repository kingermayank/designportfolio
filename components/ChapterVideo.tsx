"use client";

import { useEffect, useRef, useState } from "react";
import type { CaseMedia } from "@/lib/caseStudies";
import { videoAssetUrl } from "@/lib/videoAssetUrl";
import { FloatingVideoControl } from "./DeferredVideo";
import styles from "./ChapterVideo.module.css";

type Props = {
  src: string;
  poster?: string;
  chapters: NonNullable<CaseMedia["chapters"]>;
};

export default function ChapterVideo({ src, poster, chapters }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const intent = useRef<"auto" | "play" | "pause">("auto");

  useEffect(() => {
    const player = video.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let frame = 0;

    function sync() {
      const auto = intent.current === "auto" && !motion.matches;
      if (visible && !document.hidden && (auto || intent.current === "play")) {
        void player.play().catch(() => {});
      } else {
        player.pause();
      }
    }

    // Follow the media clock so progress stops during buffering and seeking.
    function update() {
      cancelAnimationFrame(frame);
      const time = player.currentTime;
      const next = chapters.findIndex((chapter) => chapter.start > time);
      const index = next === -1 ? chapters.length - 1 : next - 1;
      const start = chapters[index].start;
      const end = chapters[index + 1]?.start ?? player.duration;
      const progress = end > start ? (time - start) / (end - start) : 0;
      controls.current?.style.setProperty("--elapsed", String(progress));
      setActive(index);
      if (!player.paused) frame = requestAnimationFrame(update);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.25;
      sync();
    }, { threshold: 0.25 });
    observer.observe(player);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    player.addEventListener("playing", update);
    player.addEventListener("seeked", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      player.removeEventListener("playing", update);
      player.removeEventListener("seeked", update);
      cancelAnimationFrame(frame);
    };
  }, [chapters]);

  function play(start?: number) {
    const player = video.current!;
    intent.current = "play";
    if (start !== undefined) player.currentTime = start;
    void player.play().catch(() => setPlaying(false));
  }

  function toggle() {
    if (video.current!.paused) return play();
    intent.current = "pause";
    video.current!.pause();
  }

  return (
    <div className={styles.player}>
      <video
        ref={video}
        src={videoAssetUrl(src)}
        poster={poster}
        preload="none"
        muted
        playsInline
        loop
        aria-label="Warpbnb teleportation previews"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <div className={styles.controls} ref={controls} role="group" aria-label="Replay a ride">
        {chapters.map(({ title, start }, index) => (
          <button
            key={title}
            type="button"
            aria-current={index === active ? "true" : undefined}
            className={styles.chapter}
            onClick={() => play(start)}
          >
            {title}
            <span className={styles.track} aria-hidden="true">
              <span style={{ transform: `scaleX(${index === active ? "var(--elapsed, 0)" : index < active ? 1 : 0})` }} />
            </span>
          </button>
        ))}
      </div>
      <FloatingVideoControl playing={playing} togglePlayback={toggle} />
    </div>
  );
}

"use client";

import type { EngComponent } from "@/lib/workLenses";
import DeferredVideo from "@/components/DeferredVideo";

export default function EngCardPreview({ item }: { item: EngComponent }) {
  return (
    <span className="engCardMedia" style={{ background: item.shade }}>
      <DeferredVideo
        src={item.cardVideo ?? item.src}
        poster={item.thumb}
        activation="visible"
      />
    </span>
  );
}

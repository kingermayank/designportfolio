"use client";

import localFont from "next/font/local";
import SearchFieldStandalone from "@/components/labs/SearchFieldStandalone";

const figtree = localFont({
  src: "../../public/fonts/Figtree-Variable.ttf",
  weight: "300 900",
  display: "swap",
});

export default function WarpSearchLab() {
  return (
    <main className={`labWarpSearch ${figtree.className}`}>
      <div className="labWarpSearchInner">
        <SearchFieldStandalone />
      </div>
    </main>
  );
}

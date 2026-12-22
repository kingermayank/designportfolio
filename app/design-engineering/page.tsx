import GridCanvas from "@/components/GridCanvas";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Design Engineering",
  description:
    "Explore Mayank Kinger’s design engineering work, from design systems and prototypes to Club NYC, BuckMe and the GTA 6 Interactive Map.",
  path: "/design-engineering",
});

export default function DesignEngineeringPage() {
  return (
    <main className="stage">
      <div className="window">
        <GridCanvas initialLens="engineering" />
      </div>
    </main>
  );
}

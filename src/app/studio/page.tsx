import { Suspense } from "react";
import { Studio } from "@/components/studio/Studio";
export const metadata = { title: "Studio" };
export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <main id="main" className="pending-scene">
          Opening Studio…
        </main>
      }
    >
      <Studio />
    </Suspense>
  );
}

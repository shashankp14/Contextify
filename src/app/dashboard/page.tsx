import { Suspense } from "react";
import { Dashboard } from "@/components/dashboard/Dashboard";
export const metadata = { title: "Dashboard" };
export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main id="main" className="pending-scene">
          Opening dashboard…
        </main>
      }
    >
      <Dashboard />
    </Suspense>
  );
}

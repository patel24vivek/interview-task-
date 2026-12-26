import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/server/auth/session";
import { DashboardClient } from "../_components/DashboardClient";

async function DashboardGate() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }
  return <DashboardClient user={user} />;
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-14 text-sm text-slate-500 sm:px-6 lg:px-8">
          Loading dashboard...
        </div>
      }
    >
      <DashboardGate />
    </Suspense>
  );
}

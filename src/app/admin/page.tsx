import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/server/auth/session";

async function AdminEntryRedirect() {
  const user = await getSessionUser();
  if (user) {
    redirect("/admin/dashboard");
  }
  redirect("/admin/login");
  return null;
}

export default function AdminIndexPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-14 text-sm text-slate-500 sm:px-6 lg:px-8">
          Redirecting to admin portal...
        </div>
      }
    >
      <AdminEntryRedirect />
    </Suspense>
  );
}

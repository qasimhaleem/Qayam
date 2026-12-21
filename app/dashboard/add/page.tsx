"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import HostelEditorForm from "@/components/dashboard/HostelEditorForm";
import type { WardenDTO } from "@/lib/types";

export default function AddHostelPage() {
  const router = useRouter();
  const [warden, setWarden] = useState<WardenDTO | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const headers: HeadersInit = token
      ? { Authorization: `Bearer ${token}` }
      : {};

    fetch("/api/auth/me", { headers })
      .then((res) => res.json())
      .then((data) => {
        if (!data.success || !data.data) {
          router.replace("/login");
          return;
        }
        setWarden(data.data);
        setReady(true);
      })
      .catch(() => router.replace("/login"));
  }, [router]);

  return (
    <DashboardShell warden={warden}>
      {ready ? (
        <HostelEditorForm wardenName={warden?.name || ""} />
      ) : (
        <div className="p-10 rounded-2xl bg-surface border border-border text-center text-sm text-ink-muted animate-pulse">
          Preparing form...
        </div>
      )}
    </DashboardShell>
  );
}

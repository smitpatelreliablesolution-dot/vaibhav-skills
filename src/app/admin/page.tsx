"use client";

import React, { Component, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { AdminLoginView } from "@/components/admin/AdminLoginView";
import {
  getClientAdminToken,
  getServerAdminToken,
  subscribeAdminToken,
} from "@/components/admin/admin-session";

interface BoundaryState {
  hasError: boolean;
}

class AdminChunkErrorBoundary extends Component<
  { children: React.ReactNode },
  BoundaryState
> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] bg-weave-grid px-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <h2 className="text-base font-bold text-[#0A2540]">
              Unable to Load Admin Workspace
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              A script chunk failed to download over the network. Please reload to reconnect cleanly.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#0A2540] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0071BC]"
            >
              Reload Admin Portal
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AdminWorkspaceSkeleton() {
  return (
    <div className="flex min-h-screen w-full bg-[#F8FAFC]">
      <div className="hidden w-72 shrink-0 bg-[#0A2540] lg:block" />
      <div className="flex-1 p-6 sm:p-8">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div className="h-6 w-48 animate-pulse rounded bg-slate-200" />
            <div className="h-8 w-28 animate-pulse rounded bg-slate-200" />
          </div>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white" />
        </div>
      </div>
    </div>
  );
}

const AdminWorkspace = dynamic(
  () => import("@/components/admin/AdminWorkspace").then((m) => m.AdminWorkspace),
  {
    ssr: false,
    loading: () => <AdminWorkspaceSkeleton />,
  }
);

export default function AdminPortalPage() {
  const [signedInUser, setSignedInUser] = useState<{
    email: string;
    role?: "OWNER" | "ADMIN" | "EDITOR";
  } | null>(null);

  const storedToken = useSyncExternalStore(
    subscribeAdminToken,
    getClientAdminToken,
    getServerAdminToken
  );

  if (!storedToken) {
    return (
      <AdminChunkErrorBoundary>
        <AdminLoginView onSuccess={(user) => setSignedInUser(user)} />
      </AdminChunkErrorBoundary>
    );
  }

  return (
    <AdminChunkErrorBoundary>
      <AdminWorkspace token={storedToken} initialUser={signedInUser} />
    </AdminChunkErrorBoundary>
  );
}

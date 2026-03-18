"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../auth-context";
import { useMemo, useState } from "react";
import ChatTab from "./ChatTab";
import DocumentAnalysisTab from "./DocumentAnalysisTab";
import RecordedEntitiesTab from "./RecordedEntitiesTab";

type TabKey = "chat" | "docs" | "api" | "entities";

const tabs: Array<{ key: TabKey; label: string; icon: string }> = [
  { key: "chat", label: "Chat", icon: "💬" },
  { key: "docs", label: "Document Analysis", icon: "📄" },
  { key: "api", label: "API Support", icon: "🧩" },
  { key: "entities", label: "Recorded Entities", icon: "📍" },
];

function TabContent({ tab }: { tab: TabKey }) {
  const content = useMemo(() => {
    switch (tab) {
      case "chat":
        return <ChatTab />;
      case "docs":
        return <DocumentAnalysisTab />;
      case "api":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-slate-900">API Support</h2>
            <p className="text-slate-700">
              Connect CanonGeo to your systems using our API. Get started with a
              ready-to-use API key and sample requests.
            </p>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-slate-500">API key</p>
              <div className="mt-3 flex items-center gap-3">
                <code className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">abcd-1234-efgh-5678</code>
                <button className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500">
                  Regenerate
                </button>
              </div>
            </div>
          </div>
        );
      case "entities":
        return <RecordedEntitiesTab />;
      default:
        return null;
    }
  }, [tab]);

  return <div className="flex flex-1 min-h-0 flex-col w-full h-full">{content}</div>;
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("chat");
  const [collapsed, setCollapsed] = useState(false);
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex items-center justify-center">
        <div className="text-slate-900">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect in useEffect
  }

  const sidebarWidth = collapsed ? "w-20" : "w-64";
  const labelVisibility = collapsed ? "hidden" : "block";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 text-slate-900 h-screen">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 px-6 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-2xl font-black text-emerald-700">
              C
            </span>
            <div>
              <p className="text-lg font-semibold text-slate-900">CanonGeo Dashboard</p>
              <p className="text-xs text-slate-500">Welcome back, {user.username}!</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside
          className={`fixed left-0 top-0 z-20 flex h-screen flex-col ${sidebarWidth} border-r border-slate-800 bg-slate-950 text-slate-100 shadow-lg transition-all duration-150`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 p-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-2xl font-black text-white">
                C
              </span>
              <span className={`text-sm font-semibold text-white ${labelVisibility}`}>
                CanonGeo
              </span>
            </div>
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? "▶" : "◀"}
            </button>
          </div>

          <nav className="flex flex-1 flex-col gap-1 overflow-auto p-4">
            {tabs.map((tab) => {
              const active = tab.key === activeTab;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  title={tab.label}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-emerald-500/15 text-emerald-200 shadow-sm"
                      : "text-slate-200 hover:bg-emerald-500/10"
                  }`}
                >
                  <span className="text-base" aria-hidden="true">
                    {tab.icon}
                  </span>
                  <span className={`${labelVisibility}`}>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-slate-800 p-4">
            <button
              onClick={handleLogout}
              className="flex items-center justify-center rounded-xl px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/10 w-full"
            >
              <span className="text-base">⬅️</span>
              <span className={`${labelVisibility} ml-2`}>Sign out</span>
            </button>
          </div>
        </aside>

        <main
          className={`flex-1 flex flex-col overflow-hidden transition-all duration-150 ${
            collapsed ? "ml-20" : "ml-64"
          } h-[calc(100vh-80px)] w-full`}
        >
          <div className="flex flex-1 min-h-0 w-full h-full px-8 py-8">
            <TabContent tab={activeTab} />
          </div>
        </main>
      </div>
    </div>
  );
}

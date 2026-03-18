"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./auth-context";
import Link from "next/link";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 flex items-center justify-center">
        <div className="text-slate-900">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 text-slate-900">
      <header className="sticky top-0 z-20 mx-auto flex max-w-7xl items-center justify-between gap-6 bg-white/80 px-6 py-5 shadow-sm shadow-slate-200 backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-2xl font-black text-emerald-700">
            C
          </span>
          <div>
            <p className="text-lg font-semibold tracking-tight text-slate-900">
              CanonGeo
            </p>
            <p className="text-xs text-slate-500">Smart Geospatial Agent</p>
          </div>
        </div>

        <nav className="flex items-center gap-3 text-sm text-slate-700">
          <Link
            href="#features"
            className="rounded-full px-4 py-2 transition hover:bg-slate-100"
          >
            Features
          </Link>
          <Link
            href="#how-it-works"
            className="rounded-full px-4 py-2 transition hover:bg-slate-100"
          >
            How it works
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-slate-200 bg-white px-5 py-2 font-semibold text-slate-900 shadow-sm transition hover:bg-slate-50"
          >
            Login
          </Link>
        </nav>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-20 px-6 pb-24">
        <section className="grid gap-12 rounded-3xl bg-white/80 p-10 shadow-sm shadow-slate-200 backdrop-blur md:grid-cols-2 md:items-center">
          <div className="space-y-8">
            <p className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-700" />
              AI-driven geospatial insights
            </p>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              Ask questions about locations, automatically extract entities, and
              visualize results in one dashboard.
            </h1>
            <p className="max-w-xl text-lg text-slate-700">
              CanonGeo helps you turn text into actionable maps and location
              intelligence. Get instant search results across datasets, extract
              place names, addresses, coordinates and display them with
              interactive visualizations.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-7 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-200 transition hover:bg-emerald-500"
              >
                Get started
              </Link>
              <a
                href="#features"
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-7 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Learn more
              </a>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-slate-50 p-8 shadow-lg shadow-slate-200">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(52,211,153,0.25),transparent_55%)]" />
            <div className="relative grid gap-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <p className="text-sm font-medium text-emerald-700">Query</p>
                <p className="mt-4 text-lg font-semibold text-slate-900">
                  "Show me all coffee shops near downtown with outdoor seating"
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                  <span className="rounded-full bg-slate-100 px-3 py-1">geo‑query</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1">Named Entity</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1">Address Parser</span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <p className="text-sm font-medium text-emerald-700">Results</p>
                <div className="mt-4 space-y-3 text-slate-700">
                  <div className="flex items-start gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                    <p>
                      14 locations found within <span className="font-semibold">1.2km</span>
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                    <p>
                      Found <span className="font-semibold">28</span> place names and
                      coordinates.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <p className="text-sm font-medium text-emerald-700">Dashboard</p>
                <p className="mt-4 text-sm text-slate-700">
                  Visualize results on a map, filter by category, and export data
                  as CSV or GeoJSON.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="space-y-10">
          <div className="flex flex-col gap-4 text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Features
            </p>
            <h2 className="text-3xl font-semibold text-slate-900 sm:text-4xl">
              Everything you need for intelligent geospatial analysis
            </h2>
            <p className="mx-auto max-w-2xl text-base text-slate-700">
              CanonGeo combines natural language understanding with geospatial
              intelligence so teams can discover insights faster without writing
              code.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <article className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm shadow-slate-100">
              <h3 className="text-lg font-semibold text-slate-900">Natural language queries</h3>
              <p className="mt-3 text-sm text-slate-700">
                Ask questions in plain English and get structured location results,
                extraction details, and map visualizations.
              </p>
            </article>

            <article className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm shadow-slate-100">
              <h3 className="text-lg font-semibold text-slate-900">Entity extraction</h3>
              <p className="mt-3 text-sm text-slate-700">
                Detect addresses, place names, coordinates, landmarks, and transport
                hubs with high accuracy.
              </p>
            </article>

            <article className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm shadow-slate-100">
              <h3 className="text-lg font-semibold text-slate-900">Unified dashboard</h3>
              <p className="mt-3 text-sm text-slate-700">
                Track queries, manage saved locations, and combine multiple data
                sources in one place.
              </p>
            </article>
          </div>
        </section>

        <section id="how-it-works" className="space-y-10">
          <div className="flex flex-col gap-4 text-center">
            <h2 className="text-3xl font-semibold text-slate-900 sm:text-4xl">
              How CanonGeo works
            </h2>
            <p className="mx-auto max-w-2xl text-base text-slate-700">
              From raw text to location insights—CanonGeo lets you connect the dots
              using AI and geospatial data.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm shadow-slate-100">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-700">
                1
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Send text input</h3>
              <p className="text-sm text-slate-700">
                Paste your notes, descriptions or reports and let CanonGeo analyze
                the locations mentioned.
              </p>
            </div>

            <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm shadow-slate-100">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-700">
                2
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Extract places</h3>
              <p className="text-sm text-slate-700">
                Quickly identify place names, addresses, coordinates, and POIs from
                any input.
              </p>
            </div>

            <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm shadow-slate-100">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-700">
                3
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Visualize & act</h3>
              <p className="text-sm text-slate-700">
                View results on a map, export detailed reports, or share insights
                with your team.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

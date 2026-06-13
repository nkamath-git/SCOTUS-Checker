"use client";

import { useState, useCallback } from "react";
import { Search, Scale } from "lucide-react";
import { Case, SearchResult } from "@/lib/types";
import CaseCard from "@/components/CaseCard";

export default function Home() {
  const [query, setQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchCases = useCallback(async (cursor?: string) => {
    setLoading(true);
    setError("");
    try {
      const sp = new URLSearchParams();
      if (cursor) {
        sp.set("cursor", cursor);
      } else {
        if (query) sp.set("q", query);
        if (dateFrom) sp.set("dateFrom", dateFrom);
        if (dateTo) sp.set("dateTo", dateTo);
      }
      const res = await fetch(`/api/cases?${sp}`);
      if (!res.ok) throw new Error("Request failed");
      setResult(await res.json());
    } catch {
      setError("Failed to load cases. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [query, dateFrom, dateTo]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <Scale size={28} className="text-amber-400" />
            <h1 className="text-2xl font-bold tracking-tight">SCOTUS Case Browser</h1>
          </div>
          <p className="text-slate-400 text-sm">
            Search Supreme Court of the United States opinions via CourtListener
          </p>
        </div>
      </header>

      <div className="bg-white border-b border-slate-200 px-4 py-5">
        <form
          onSubmit={(e) => { e.preventDefault(); fetchCases(); }}
          className="max-w-4xl mx-auto space-y-3"
        >
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search cases, parties, keywords..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-medium rounded-lg text-sm transition-colors"
            >
              {loading ? "Searching…" : "Search"}
            </button>
          </div>

          <div className="flex flex-wrap gap-2 items-center text-sm text-slate-500">
            <span>Date range:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <span>to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </form>
      </div>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

        {result && (
          <>
            <p className="text-slate-500 text-sm mb-4">
              {result.cases.length === 0 ? "No cases found." : `Showing ${result.cases.length} cases`}
            </p>
            <div className="space-y-3">
              {result.cases.map((c: Case) => <CaseCard key={c.id} case={c} />)}
            </div>

            {(result.prevCursor || result.nextCursor) && (
              <div className="flex justify-center gap-3 mt-8">
                {result.prevCursor && (
                  <button onClick={() => fetchCases(result.prevCursor!)} className="px-4 py-2 border border-slate-300 rounded-md text-sm hover:bg-slate-100">
                    Previous
                  </button>
                )}
                {result.nextCursor && (
                  <button onClick={() => fetchCases(result.nextCursor!)} className="px-4 py-2 border border-slate-300 rounded-md text-sm hover:bg-slate-100">
                    Next
                  </button>
                )}
              </div>
            )}
          </>
        )}

        {!result && !loading && (
          <div className="text-center py-20 text-slate-400">
            <Scale size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">Search by keyword or filter by date to browse SCOTUS opinions.</p>
          </div>
        )}
      </main>
    </div>
  );
}

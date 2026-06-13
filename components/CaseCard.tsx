import Link from "next/link";
import { ExternalLink, Calendar, Hash } from "lucide-react";
import { Case } from "@/lib/types";

const STATUS_STYLES = {
  decided: "bg-green-100 text-green-800",
  pending: "bg-amber-100 text-amber-800",
  unknown: "bg-slate-100 text-slate-600",
};

export default function CaseCard({ case: c }: { case: Case }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <Link
            href={`/cases/${c.id}`}
            className="text-slate-900 font-semibold text-base hover:text-amber-600 transition-colors line-clamp-2"
          >
            {c.caseName}
          </Link>

          <div className="flex flex-wrap gap-2 mt-2">
            <span className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_STYLES[c.status]}`}>
              {c.status === "decided" ? "Decided" : "Pending"}
            </span>
          </div>

          <div className="flex flex-wrap gap-4 mt-2 text-xs text-slate-500">
            {c.docketNumber && (
              <span className="flex items-center gap-1">
                <Hash size={11} />
                {c.docketNumber}
              </span>
            )}
            {c.dateDecided && (
              <span className="flex items-center gap-1">
                <Calendar size={11} />
                Decided {new Date(c.dateDecided).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
              </span>
            )}
            {!c.dateDecided && c.dateFiled && (
              <span className="flex items-center gap-1">
                <Calendar size={11} />
                Filed {new Date(c.dateFiled).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
              </span>
            )}
          </div>

          {c.summary && (
            <p className="mt-2 text-sm text-slate-600 line-clamp-2">{c.summary}</p>
          )}
        </div>

        <a
          href={c.absoluteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-400 hover:text-amber-500 transition-colors flex-shrink-0 mt-1"
          title="View on CourtListener"
        >
          <ExternalLink size={16} />
        </a>
      </div>
    </div>
  );
}

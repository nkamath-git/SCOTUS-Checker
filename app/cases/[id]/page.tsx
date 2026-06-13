import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Hash, ExternalLink, Scale, Users, BookOpen } from "lucide-react";
import { getCase } from "@/lib/courtlistener";
import { OPINION_TYPE_LABELS } from "@/lib/courts";
import { Opinion } from "@/lib/types";

interface Props {
  params: Promise<{ id: string }>;
}

const DIRECTION_STYLES = {
  Conservative: "bg-red-50 text-red-700",
  Liberal: "bg-blue-50 text-blue-700",
  Unspecifiable: "bg-slate-100 text-slate-600",
};

const OPINION_BORDER = {
  lead: "border-amber-300",
  combined: "border-amber-300",
  concurrence: "border-blue-300",
  dissent: "border-red-300",
  other: "border-slate-300",
};

function fmt(date: string) {
  return new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6">
      <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">{title}</h2>
      <div className="text-sm text-slate-700 leading-relaxed">{children}</div>
    </div>
  );
}

export default async function CasePage({ params }: Props) {
  const { id } = await params;
  const c = await getCase(id);
  if (!c) notFound();

  const voteLabel =
    c.votesMajority != null && c.votesMinority != null
      ? `${c.votesMajority}–${c.votesMinority}`
      : null;

  const leadOpinions = c.opinions.filter((o) => o.type === "lead" || o.type === "combined");
  const concurrences = c.opinions.filter((o) => o.type === "concurrence");
  const dissents = c.opinions.filter((o) => o.type === "dissent");
  const others = c.opinions.filter((o) => o.type === "other");

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white py-5 px-4">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <Scale size={20} className="text-amber-400" />
          <span className="font-bold tracking-tight">SCOTUS Case Browser</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-amber-600 mb-6">
          <ArrowLeft size={14} /> Back to search
        </Link>

        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

          {/* Title */}
          <h1 className="text-xl font-bold text-slate-900 leading-snug">
            {c.caseNameFull || c.caseName}
          </h1>
          {c.caseNameFull && c.caseNameFull !== c.caseName && (
            <p className="text-sm text-slate-500 mt-0.5">{c.caseName}</p>
          )}

          {/* Status + decision row */}
          <div className="flex flex-wrap gap-2 mt-3">
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${c.status === "decided" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
              {c.status === "decided" ? "Decided" : "Pending"}
            </span>
            {c.decisionDirection && (
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${DIRECTION_STYLES[c.decisionDirection]}`}>
                {c.decisionDirection}
                {voteLabel ? ` · ${voteLabel}` : ""}
              </span>
            )}
            {voteLabel && !c.decisionDirection && (
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                {voteLabel}
              </span>
            )}
            {c.precedentialStatus && (
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                {c.precedentialStatus}
              </span>
            )}
          </div>

          {/* Metadata */}
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm mt-5">
            <dt className="text-slate-500">Court</dt>
            <dd className="text-slate-900">Supreme Court of the United States</dd>

            {c.docketNumber && (
              <>
                <dt className="text-slate-500 flex items-center gap-1"><Hash size={12} /> Docket</dt>
                <dd className="text-slate-900 font-mono text-xs">{c.docketNumber}</dd>
              </>
            )}
            {c.dateFiled && (
              <>
                <dt className="text-slate-500 flex items-center gap-1"><Calendar size={12} /> Filed</dt>
                <dd className="text-slate-900">{fmt(c.dateFiled)}</dd>
              </>
            )}
            {c.dateDecided && (
              <>
                <dt className="text-slate-500 flex items-center gap-1"><Calendar size={12} /> Decided</dt>
                <dd className="text-slate-900">{fmt(c.dateDecided)}</dd>
              </>
            )}
            {c.citationCount > 0 && (
              <>
                <dt className="text-slate-500">Cited by</dt>
                <dd className="text-slate-900">{c.citationCount} cases</dd>
              </>
            )}
          </dl>

          {/* Judges */}
          {c.judges && (
            <Section title="Judges">
              <p className="flex gap-2"><Users size={14} className="text-slate-400 mt-0.5 shrink-0" />{c.judges}</p>
            </Section>
          )}

          {/* Attorneys */}
          {c.attorneys && (
            <Section title="Attorneys">
              <p className="whitespace-pre-line">{c.attorneys}</p>
            </Section>
          )}

          {/* Background / posture */}
          {(c.posture || c.proceduralHistory) && (
            <Section title="Background">
              <p className="whitespace-pre-line">{c.posture || c.proceduralHistory}</p>
            </Section>
          )}

          {/* Syllabus */}
          {c.syllabus && (
            <Section title="Syllabus">
              <p className="whitespace-pre-line">{c.syllabus}</p>
            </Section>
          )}

          {/* Disposition */}
          {c.disposition && (
            <Section title="Disposition">
              <p>{c.disposition}</p>
            </Section>
          )}

          {/* Opinions */}
          {c.opinions.length > 0 && (
            <div className="mt-6">
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                <BookOpen size={13} /> Opinions
              </h2>
              <div className="space-y-4">
                {[...leadOpinions, ...concurrences, ...dissents, ...others].map((op: Opinion) => (
                  <div key={op.id} className={`border-l-4 pl-4 ${OPINION_BORDER[op.type]}`}>
                    <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
                      {OPINION_TYPE_LABELS[op.type] ?? "Opinion"}
                      {op.author && ` — ${op.author}`}
                      {op.perCuriam && " (Per Curiam)"}
                    </p>
                    {op.excerpt ? (
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line line-clamp-6">
                        {op.excerpt}
                      </p>
                    ) : (
                      <p className="text-sm text-slate-400 italic">Full text not available</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Link out */}
          <div className="mt-8 pt-5 border-t border-slate-100">
            <a
              href={c.absoluteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <ExternalLink size={14} />
              View full opinion on CourtListener
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}

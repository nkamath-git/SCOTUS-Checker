import axios from "axios";
import https from "https";
import { Case, CaseDetail, Opinion, SearchParams, SearchResult } from "./types";
import { SCDB_DIRECTION } from "./courts";

const BASE = "https://www.courtlistener.com/api/rest/v4";

const httpsAgent = new https.Agent({ keepAlive: true });

function authHeaders(): Record<string, string> {
  const token = process.env.COURTLISTENER_API_KEY;
  return {
    Accept: "application/json",
    ...(token ? { Authorization: `Token ${token}` } : {}),
  };
}

const ax = { headers: authHeaders(), httpsAgent };

// ── CourtListener shapes ────────────────────────────────────────────────────

interface CLSubOpinionRef {
  resource_uri: string;
  id: number;
}

interface CLCluster {
  id: number;
  case_name: string;
  case_name_full: string;
  docket: string;
  date_filed: string | null;
  date_decided: string | null;
  syllabus: string;
  summary: string;
  posture: string;
  procedural_history: string;
  disposition: string;
  attorneys: string;
  judges: string;
  scdb_decision_direction: number | null;
  scdb_votes_majority: number | null;
  scdb_votes_minority: number | null;
  citation_count: number;
  precedential_status: string;
  absolute_url: string;
  sub_opinions: CLSubOpinionRef[];
}

interface CLOpinion {
  id: number;
  type: string;
  author_str: string;
  per_curiam: boolean;
  plain_text: string;
  html_with_citations: string;
}

interface CLDocket {
  docket_number: string;
}

interface CLPage {
  next: string | null;
  previous: string | null;
  results: CLCluster[];
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function mapOpinionType(raw: string): Opinion["type"] {
  if (raw.includes("020lead")) return "lead";
  if (raw.includes("010combined")) return "combined";
  if (raw.includes("030concurr")) return "concurrence";
  if (raw.includes("040dissent")) return "dissent";
  return "other";
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function toCase(cl: CLCluster, docketNumber = ""): Case {
  return {
    id: String(cl.id),
    caseName: cl.case_name,
    docketNumber,
    dateFiled: cl.date_filed,
    dateDecided: cl.date_decided,
    status: cl.date_decided ? "decided" : "pending",
    summary: cl.syllabus || cl.summary || "",
    absoluteUrl: `https://www.courtlistener.com${cl.absolute_url}`,
  };
}

async function fetchDocketNumber(docketUrl: string): Promise<string> {
  try {
    const res = await axios.get<CLDocket>(docketUrl, { ...ax, timeout: 5000 });
    return res.data.docket_number ?? "";
  } catch {
    return "";
  }
}

async function fetchOpinion(ref: CLSubOpinionRef): Promise<Opinion | null> {
  try {
    const res = await axios.get<CLOpinion>(ref.resource_uri, { ...ax, timeout: 8000 });
    const op = res.data;
    const rawText = op.plain_text || stripHtml(op.html_with_citations || "");
    return {
      id: String(op.id),
      type: mapOpinionType(op.type),
      author: op.author_str || (op.per_curiam ? "Per Curiam" : ""),
      perCuriam: op.per_curiam,
      excerpt: rawText.substring(0, 1200).trimEnd(),
    };
  } catch {
    return null;
  }
}

// ── Public API ───────────────────────────────────────────────────────────────

export async function searchCases(params: SearchParams, cursor?: string): Promise<SearchResult> {
  let url: string;
  let requestParams: Record<string, string | number> | undefined;

  if (cursor) {
    url = cursor;
  } else {
    url = `${BASE}/clusters/`;
    requestParams = { docket__court: "scotus", page_size: 12 };
    if (params.query) requestParams.q = params.query;
    if (params.dateFrom) requestParams["date_filed__gte"] = params.dateFrom;
    if (params.dateTo) requestParams["date_filed__lte"] = params.dateTo;
  }

  const res = await axios.get<CLPage>(url, { params: requestParams, ...ax, timeout: 35000 });
  const { next, previous, results } = res.data;

  return {
    cases: results.map((cl) => toCase(cl)),
    nextCursor: next ?? null,
    prevCursor: previous ?? null,
  };
}

export async function getCase(id: string): Promise<CaseDetail | null> {
  try {
    const [clRes, docketNumberLater] = await Promise.all([
      axios.get<CLCluster>(`${BASE}/clusters/${id}/`, { ...ax, timeout: 12000 }),
      Promise.resolve(""), // placeholder; fetch docket below
    ]);

    const cl = clRes.data;
    void docketNumberLater;

    const [docketNumber, opinions] = await Promise.all([
      fetchDocketNumber(cl.docket),
      Promise.all((cl.sub_opinions ?? []).slice(0, 6).map(fetchOpinion)).then((ops) =>
        ops.filter((o): o is Opinion => o !== null)
      ),
    ]);

    return {
      ...toCase(cl, docketNumber),
      caseNameFull: cl.case_name_full || cl.case_name,
      posture: cl.posture || "",
      proceduralHistory: cl.procedural_history || "",
      syllabus: cl.syllabus || "",
      disposition: cl.disposition || "",
      attorneys: cl.attorneys || "",
      judges: cl.judges || "",
      decisionDirection: cl.scdb_decision_direction
        ? SCDB_DIRECTION[cl.scdb_decision_direction] ?? null
        : null,
      votesMajority: cl.scdb_votes_majority,
      votesMinority: cl.scdb_votes_minority,
      citationCount: cl.citation_count ?? 0,
      precedentialStatus: cl.precedential_status || "",
      opinions,
    };
  } catch {
    return null;
  }
}

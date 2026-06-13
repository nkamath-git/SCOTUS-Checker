export interface Case {
  id: string;
  caseName: string;
  docketNumber: string;
  dateFiled: string | null;
  dateDecided: string | null;
  status: "decided" | "pending" | "unknown";
  summary: string;
  absoluteUrl: string;
}

export interface Opinion {
  id: string;
  type: "lead" | "concurrence" | "dissent" | "combined" | "other";
  author: string;
  perCuriam: boolean;
  excerpt: string;
}

export interface CaseDetail extends Case {
  caseNameFull: string;
  posture: string;
  proceduralHistory: string;
  syllabus: string;
  disposition: string;
  attorneys: string;
  judges: string;
  decisionDirection: "Conservative" | "Liberal" | "Unspecifiable" | null;
  votesMajority: number | null;
  votesMinority: number | null;
  citationCount: number;
  precedentialStatus: string;
  opinions: Opinion[];
}

export interface SearchParams {
  query: string;
  dateFrom: string;
  dateTo: string;
}

export interface SearchResult {
  cases: Case[];
  nextCursor: string | null;
  prevCursor: string | null;
}

# SCOTUS Case Browser

A web app for searching and reading Supreme Court of the United States opinions, powered by the [CourtListener](https://www.courtlistener.com) API.

## Features

- **Search** SCOTUS opinions by keyword
- **Filter by date range** to browse any era of the Court
- **Case detail pages** with:
  - Full case name, docket number, filing and decision dates
  - Decision direction (Conservative / Liberal) and vote count (e.g. 6–3)
  - Judges panel and attorneys
  - Procedural background, syllabus, and disposition
  - All opinions — majority, concurrences, and dissents — with excerpts and author attribution
  - Link to the full opinion on CourtListener
- **Pagination** through result sets via cursor-based navigation

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, TypeScript) |
| Styling | Tailwind CSS |
| HTTP client | Axios with persistent HTTPS keep-alive |
| Data source | CourtListener REST API v4 |

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Add your CourtListener API key

Create a free account at [courtlistener.com](https://www.courtlistener.com), then copy your API token from your profile page.

Create a `.env.local` file in the project root:

```
COURTLISTENER_API_KEY=your_token_here
```

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Note:** The first search after a cold server start may take 10–30 seconds while the initial connection to CourtListener is established. Subsequent searches are fast (~400ms).

## Project Structure

```
app/
  page.tsx              # Search page (keyword + date range)
  cases/[id]/page.tsx   # Case detail page
  api/
    cases/route.ts      # Search API route
    cases/[id]/route.ts # Single case API route
components/
  CaseCard.tsx          # Search result card
lib/
  courtlistener.ts      # CourtListener API client
  types.ts              # TypeScript types
  courts.ts             # Constants (opinion type labels, SCDB direction)
```

## Data Notes

- Coverage: all SCOTUS opinions indexed by CourtListener (thousands of cases spanning 1754–present)
- SCDB (Supreme Court Database) vote counts and decision direction are available for cases from 1946 onward
- Opinion full text availability varies by era; older cases may show "Full text not available"



# Firecrawl Integration for In-App Dork Results

## Overview
Add Firecrawl-powered scraping so users can execute Google dork queries and view results directly in the app, alongside the existing "open in new tab" flow.

## Prerequisites
- Link the existing Firecrawl connector to this project (connection already exists in workspace)

## Changes

### 1. Link Firecrawl Connector
Use the `standard_connectors--connect` tool with `connector_id: firecrawl` to make `FIRECRAWL_API_KEY` available as an edge function secret.

### 2. Create Edge Function: `firecrawl-search`
- `supabase/functions/firecrawl-search/index.ts`
- Accepts `{ query }` from the client, calls Firecrawl's `/v1/search` endpoint
- Returns search results (title, URL, description, optional markdown content)
- Includes CORS headers

### 3. Create API Client: `src/lib/api/firecrawl.ts`
- Wrapper around `supabase.functions.invoke('firecrawl-search', ...)`
- Types for search results

### 4. Update Dork Engine UI (`DorkEngine.tsx`)
- Add a "Scan" button (magnifying glass icon) next to each Google dork's copy/external-link buttons
- Clicking "Scan" calls Firecrawl search with the generated dork query
- Results appear in an expandable panel below the dork item showing:
  - Result title + URL (clickable)
  - Description snippet
  - Optional "View Content" toggle to show scraped markdown
- Loading spinner during search
- Error state if Firecrawl isn't connected (with helpful message)

### 5. Add Results Workspace Page (`src/pages/ResultsWorkspace.tsx`)
- New route `/results` with sidebar link
- Stores scraped results in localStorage
- Table view of all past scrape results grouped by target
- Click to expand and view full markdown content
- Clear/export functionality

### 6. Install `react-markdown` + `remark-gfm`
For rendering scraped markdown content.

## Technical Details
- Firecrawl connector does NOT use the gateway (`uses connector gateway: false`), so the API key is used directly in the edge function via `Deno.env.get('FIRECRAWL_API_KEY')`
- Only the search endpoint is needed initially; scrape can be added later for deep-diving individual URLs
- Results cached in localStorage to avoid redundant API calls


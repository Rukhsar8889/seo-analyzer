# SEOScope

SEOScope is an open-source technical SEO starter for small teams. It provides page-level checks, saved audit history, homepage link exploration, competitor on-page comparisons, and Google autocomplete ideas.

It is not a Semrush data-index replacement. It does not provide global keyword volume, CPC, backlink indexes, or proprietary authority scores. Search volume and backlink data are not invented or randomized.

## What works in this branch

- Public-page HTML audit: title, description, H1/H2 counts, image alt coverage, word count, response time, and a simple 0–100 heuristic score.
- Signed-in audit history stored per user, with a dashboard trend based only on saved scans.
- Google autocomplete suggestions by selected country; no volume or CPC estimates.
- Homepage link explorer reports the real internal and external anchors found on the submitted homepage.
- Competitor comparison uses the same on-page checks and labels its score as a heuristic.
- Outbound site fetches reject private or local IP ranges and do not follow redirects.
- The browser API base is configurable using `VITE_API_BASE_URL`.

## Local setup

Requirements: Ruby and PostgreSQL supported by the Rails app, Node.js 22 or newer, and npm.

1. Copy `seo-analyzer-api/.env.example` to `seo-analyzer-api/.env` and set the database credentials plus a long `SECRET_KEY_BASE`.
2. Start PostgreSQL and run the Rails setup:
   ```sh
   cd seo-analyzer-api
   bundle install
   bin/rails db:prepare
   bin/rails server -b 0.0.0.0
   ```
3. In a second terminal:
   ```sh
   cd seoscope-frontend
   cp .env.example .env.local
   npm ci
   npm run dev
   ```
4. Open the Vite URL, create an account, and run a scan.

The frontend needs `VITE_API_BASE_URL=http://localhost:3000/api/v1` for local development. The API needs `FRONTEND_ORIGINS=http://localhost:5173`. Do not commit secrets.

## Deploy

Deploy the Rails API and the Vite frontend as separate services. For Vercel, set the project root to `seoscope-frontend` and configure `VITE_API_BASE_URL` to the HTTPS Rails API base ending in `/api/v1`. Set `FRONTEND_ORIGINS` on Rails to the exact frontend origin(s), comma separated. Configure PostgreSQL and the Rails production environment variables on the API host. Run database migrations before serving traffic.

## Data and score limits

The built-in score is a transparent page-content heuristic, not a Google ranking score or a Core Web Vitals measurement. “Response time” is the time to fetch the HTML response from the API host; it does not measure the visitor's full browser load. The homepage link explorer only scans one page. Search Console integration, full-site crawling, richer performance data, and third-party keyword/backlink datasets need separate integration work and access.

## Checks

GitHub Actions builds the frontend and runs the Rails test suite against PostgreSQL. There is no claim of a production deployment from this repository branch.

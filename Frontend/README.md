# SyncSort — Frontend

React + Tailwind frontend for SyncSort, a Gmail inbox triage tool. Pairs with the
Express/MongoDB backend you already have.

## Stack

- React 18 + Vite
- Tailwind CSS (custom "postal sorting" theme — see `tailwind.config.js`)
- React Router v6
- Recharts (donut / pie / bar charts)
- Axios
- lucide-react (icons)

## Setup

```bash
npm install
cp .env.example .env   # then set VITE_API_BASE_URL to your backend URL
npm run dev
```

Build for production with `npm run build` (outputs to `dist/`).

## ⚠️ One backend change this frontend needs

`GET /auth/google/callback` currently responds with `res.json({ token, user })`.
Since Google redirects the user's *browser* straight to that URL, the person
would just see raw JSON — the React app never gets a chance to store the token.

This frontend expects the callback to **redirect to the frontend** instead, with
the token (and basic profile info) as query params:

```js
// in server.js, replace the res.json(...) at the end of /auth/google/callback with:
const params = new URLSearchParams({
  token,
  name: user.name,
  email: user.email,
  picture: user.picture || '',
});
res.redirect(`${process.env.FRONTEND_URL}/auth/callback?${params.toString()}`);
```

Add `FRONTEND_URL=http://localhost:5173` to your backend `.env`. Full details
and the rest of the backend review are in `BACKEND_REVIEW.md`.

## Project structure

```
src/
  api/            Axios client + one module per resource (dashboard.js, emails.js, auth.js)
  context/        AuthContext (token/user in localStorage) and ToastContext
  components/
    layout/       Sidebar, Topbar, MobileNav, PageHeader, Layout shell
    common/       StatCard, StatusStamp, LoadingState, ErrorState, EmptyState, ConfirmDialog
    charts/       CleanupDonutChart, CategoryPieChart, TopSendersBarChart,
                   SenderStackedBarChart, ScoreBreakdownChart
  pages/          Login, AuthCallback, Dashboard, SenderAnalysis, SenderReview,
                   EmailDetail, CleanupCandidates, NotFound
```

Each page owns its own data fetching (no global store) — kept intentionally
simple since each page maps to one backend endpoint or two at most.

## Pages → endpoints

| Page | Route | Backend endpoint(s) |
|---|---|---|
| Login | `/login` | `GET /auth/google` (redirect) |
| AuthCallback | `/auth/callback` | reads `?token=` from the redirect above |
| Dashboard | `/dashboard` | `GET /api/dashboard`, `GET /api/dashboard-db`, sync buttons hit `GET /api/first-sync` / `GET /api/sync-new` |
| Sender analysis | `/senders` | `GET /api/sender-analysis` |
| Sender review | `/senders/:sender` | `GET /api/review/:sender`, `POST /api/trash-selected`, `POST /api/trash-sender` |
| Email detail | `/emails/:id` | `GET /api/email/:id`, `POST /api/trash-selected` |
| Cleanup candidates | `/cleanup` | `GET /api/cleanup-candidates`, `POST /api/trash-sender` |

## Design notes

Theme is a calm "mail-sorting facility" metaphor rather than a generic SaaS
blue dashboard: ink-navy sidebar, warm paper background, and a rotated
rubber-stamp badge (`StatusStamp`) used everywhere a Candidate / Review / Safe
status appears, so the visual language stays consistent from the dashboard
table down to a single email's detail page.

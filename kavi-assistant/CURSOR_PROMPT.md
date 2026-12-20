Add the Kavi assistant (animated chatbot) to my existing React + Vite + TypeScript portfolio.

1. Copy the folder `KaviAssistant/` from this zip (`src/components/KaviAssistant/`) into `src/components/`.
2. Render `<KaviAssistant apiBase={import.meta.env.VITE_API_URL ?? ''} />` once at the root layout (in App.tsx, outside <Routes>) so it appears on every public page. Do NOT render it on `/admin` routes.
3. Do not add dependencies. Do not change the existing API, admin panel or data layer.
4. Check that GET /api/about, /projects, /skills, /experience, /education, /contact (singular) are what the component calls (see `knowledge.ts` loadKnowledge). If my backend field names differ, adjust only the mapping in `knowledge.ts`.
5. Make sure it does not clash with existing fixed elements at the bottom-right (back-to-top button, WhatsApp button). Move those left or up if needed.
6. Run `npm run build` and fix any TypeScript errors in the new files only.

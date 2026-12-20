# Kavi: animated portfolio assistant

An original animated character that answers questions about your profile, projects, skills, experience, education and CV.
No AI service or API key is needed. Answers come from your own data (`/api/*`), with a built-in fallback copy.

## Add to your React + Vite + TS site
1. Copy `src/components/KaviAssistant/` into your project's `src/components/`.
2. In `App.tsx` (or your layout), render it once, outside the routes so it shows on every page:
   ```tsx
   import { KaviAssistant } from './components/KaviAssistant';
   <KaviAssistant apiBase={import.meta.env.VITE_API_URL ?? ''} />
   ```
3. Run `npm run build`. No extra packages are needed (React 18 only).

Props: `apiBase`, `knowledge` (pass your own data), `teaser` (bubble text, `''` hides it), `defaultOpen`.

## Add to any plain HTML page
```html
<link rel="stylesheet" href="kavi-assistant.standalone.css">
<script src="kavi-assistant.standalone.js"></script>
```
Optional config before the script: `window.KAVI_CONFIG = { apiBase: "https://your-api" }`.

## Where the answers come from
- `knowledge.ts` `loadKnowledge()` reads `/api/about, /projects, /skills, /experience, /education, /contact`. Edit these in your admin panel and the bot updates.
- If the API is unreachable, `defaultKnowledge` (a copy of the data at build time) is used.
- CV answers use the `cv` block and your `resumeLink`. Update `defaultKnowledge.cv` when your CV changes.
- `brain.ts` holds the intents. It declines private topics (age, salary, address).

## Note on the API
`/api/experience` has no Galileo Ventures entry, so once the API loads, the bot will not mention it. Add it in your admin panel.

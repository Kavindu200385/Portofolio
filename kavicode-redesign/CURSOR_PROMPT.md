# Prompt to paste into Cursor (Claude) inside your Portofolio repo

I'm redesigning my portfolio. The finished design is in the folder `kavicode-redesign/` (one `index.html` plus a `media/` folder). I want it live at kavicode.vercel.app on Vercel.

Please do this:
1. Copy `kavicode-redesign/media/*` into `public/media/`.
2. Replace the current home page with the design in `kavicode-redesign/index.html`. Keep the exact look, copy, hero video, stacked project cards and animations (no Three.js needed). Two options, pick the safer one for this repo:
   - A (fastest): serve it as a static page. Put it at `public/index.html` (or rewrite `/` to it in `vercel.json`), keep `/cv.pdf` working, and make sure the React router doesn't swallow `/`.
   - B (port): convert it into React + TypeScript components (Hero, Story, About, Work, Journey, Skills, Contact, ProjectModal) and keep the same visuals.
3. Keep my existing `/projects` route working, or redirect it to `/#work`.
4. Keep the hero data from `/api/hero` only if the backend is still used. Otherwise remove that call.
5. Run `npm run build`, fix any errors, and tell me what to commit.

Don't change any text, project data or links unless I ask.

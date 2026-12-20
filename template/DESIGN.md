# Klozon · Portal design

The site uses Astro SSR for live pages, static HTML and Markdown for the manual, and small client-side scripts for interactions. The site API owns bilingual home copy, section headings and navigation labels. The route tree is reviewed in Git. Keep public navigation readable when the API is unavailable.

- Use `src/layouts/Shell.astro` with a localized title, description, locale and the path without the English prefix. Chinese lives at the root. Use the same stable path under /en.
- Anchor the visual identity in the supplied horizontal wordmark and rounded triangular symbol, a white canvas, navy type, blue accents, sans-serif headings, functional diagrams and ruled sections. Shared colour and spacing are in `src/styles/portal.css`. Reuse --ink, --paper, --muted, --line, --soft, --accent and --font-mono. The system theme applies until a visitor explicitly changes it.
- Use .wrap for a 1200px maximum line grid, .story for a narrower technical article, .action for accessible calls to action. Keep large type short. Data-heavy sections use a visible index and rows.
- Preserve the motion preference, text alternatives, visible focus, language links and keyboard access. Treat demo commands as text. Label simulations and keep the live site entirely separate from operator credentials.
- New destinations need both translations, metadata, an entry in the sitemap source and a link from a relevant product or guide. Preview templates only from integrity-checked builds. Never synthesize adoption metrics or substitute dummy page records.
- Check 360, 390, 768, 1280 and 1440px in Chrome. Capture the actual production build after every substantial design change. See the verification report and scripts/browser.mjs.

Home pairs an interactive shared-record example with an agent setup prompt. Keep the example separate from live data, approvals and client code. Use --display for editorial headings, --accent for links, --control and --on-control for primary actions, --stage for demos. Marketplace entries come from the verified catalog. Show availability separately from technical compatibility. Do not invent prices, licenses, ratings or customer counts. Preview changes to both editorial records in an isolated workspace before local approval.

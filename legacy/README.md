# Legacy single-file prototypes

These two zero-build, single-file HTML artifacts were the **original** versions of this
project. They are the source the `app/` Next.js build was ported from, kept here as a
historical reference and data-provenance record. **They are not maintained** — all work
happens in [`../app/`](../app/).

- **`Jobs Report_9503.html`** — *The Replaceability Index*: the macro labor-market report
  (98-occupation database, Chart.js charts, editorial prose). → became the **Market** page.
- **`ai-ml-career-hub.html`** — *AI/ML Career Hub*: personal skill assessment, salary
  explorer, roadmap, projects, and resource library. → became the **Plan**, **Salary**,
  and **Library** pages.

Every dataset in these files was ported into [`../app/prisma/seed.ts`](../app/prisma/seed.ts)
(occupations, skills, resources, paths, salary bands, cities, employers, projects, roadmap
steps). The scoring math and color helpers were ported into
[`../app/src/lib/scoring.ts`](../app/src/lib/scoring.ts); non-queried editorial prose into
[`../app/src/lib/content.ts`](../app/src/lib/content.ts).

Open either file directly in a browser to see the original.

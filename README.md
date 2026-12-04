# Computer Networks Exercises

This site holds the 89 exercises from chapters 1 to 6 of the course slides for *Computer Networks* (8th edition). You practise them chapter by chapter. The site marks a multiple-choice question as soon as you pick an option. For an open question, you read the answer and grade yourself. The site collects every question you got wrong into a separate set, so you can do those questions again.

The site has two tabs. The 学习 (study) tab shows every question with its answer and a full explanation, chapter by chapter. The 练习 (practice) tab is where you answer the questions, and it shows the same explanation after each answer. Every explanation has at least one figure.

The project uses Vite, React, TypeScript and Tailwind 4. The site takes its look from the design system of journal.mahiro.uk (`src/styles/oyama-tokens.css`), and it uses the same icons.

- The folder `src/data/chapters/` holds the questions, with one file for each chapter. Each question keeps the number, the source and the slide pages that the original PDF gives.
- The file `src/components/figures.tsx` draws the ten figures as SVG. We redrew them in the design system.
- The folder `src/data/explain/` holds the explanations, with one file for each chapter. An explanation is a list of blocks: paragraphs, lists, tables and figures.
- The file `src/components/diagrams.tsx` draws the figures of the explanations from data. It draws sequence diagrams, header layouts, binary rows, line charts, layer stacks, ranges on an axis, waveforms and chains of devices.
- The browser stores your record in localStorage under the key `network-review.v1`.
- A QR code carries your record to another device. The home page's 导出 (export) page shows the code. The other device reads it with the system camera, or the site's 导入 (import) page scans it with the camera. The file `src/lib/transfer.ts` packs the record of all 89 questions into 31 characters.

## Running it

This command installs the packages and starts the site on your machine:

```bash
npm install && npm run dev
```

## Deploying it

This command builds the site and publishes it to Cloudflare Workers:

```bash
npm run deploy
```

A file named `.domain` in the project root gives the site a custom domain. You write one domain on each line. Git ignores this file. Without it, the command publishes the site to workers.dev only.

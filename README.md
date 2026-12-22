# TechTrajectory

![Node.js 22](https://img.shields.io/badge/Node.js-22-43853D?logo=nodedotjs&logoColor=white)
![Next.js 15](https://img.shields.io/badge/Next.js-15-111827?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Zod 4](https://img.shields.io/badge/Zod-4-3E67B1)
![D3](https://img.shields.io/badge/D3-scale%20%2B%20array-F9A03C?logo=d3dotjs&logoColor=white)
[![Next.js CI](https://github.com/BasuGM/Tech-Trajectory/actions/workflows/nextjs.yml/badge.svg)](https://github.com/BasuGM/Tech-Trajectory/actions/workflows/nextjs.yml)

**Watch technology evolve.** TechTrajectory is a static, interactive history of computing, storage, networks, AI, mobile networks and solar energy.

- **Play a complete story.** Open on the fastest supercomputer and let the year, value and scale square advance together.
- **Inspect every series.** Drag the playhead, switch chart views, and export the observations behind a metric.
- **Compare and experiment.** Line up two to four annual series, race transfer times, step through iMac panels, or plot dated AI models.

![TechTrajectory hero illustration with nested scale squares growing from 1993 to 2026](docs/images/hero.jpg)

**Home.** The landing page opens with the supercomputer scale story and then points to highlights, categories, experiments and Compare.

## Quick start

Use Node.js 22 or later. Python 3 serves the static export locally.

```sh
npm ci
npm run dev
```

Open [TechTrajectory in development](http://127.0.0.1:3000). Build and preview the production export with these commands.

```sh
npm run build
npm run serve
```

Open [the static preview](http://127.0.0.1:8080/). The build writes the site to `out/`. Use a static host with directory indexes for the trailing-slash routes. Charts, fonts and the dataset are bundled for offline use after the build.

## Screens

![Home page with the supercomputer question on the left and a growing scale square for 2012](docs/images/home.png)

**Home.** The hero asks how much faster the fastest supercomputer became. Area is proportional to performance, and the dark square keeps the 1993 starting value in view.

![Explore catalogue listing internet series with miniature line charts and category filters](docs/images/explore.png)

**Explore.** Filter the 34 series by category or name. Each card shows coverage, unit and a miniature chart drawn from the file.

![Metric explorer for fastest supercomputer performance with a logarithmic line chart paused in 2010](docs/images/metric.png)

**Metric explorer.** Switch among line, scale, doubling, bars, before/after and table views. Playback, Cinema Mode, range selectors and CSV or JSON export stay on the same page.

![Compare page plotting India and World internet penetration on shared years from 2005](docs/images/compare.png)

**Compare.** Choose two to four annual series. Matching units stay absolute. Different units switch to indexed growth or separate scales, and missing overlap is explained rather than ranked.

![Transfer race comparing ideal times for a 1000 MB file across HDD, SATA SSD, NVMe SSD and DDR5](docs/images/transfer.png)

**Transfer race.** Ideal seconds equal file megabytes divided by the advertised or theoretical rate. Playback is slowed so the finish can be watched; the labels keep the true elapsed times.

![Methodology page listing dataset coverage, partial-year notes and the formulas used on the site](docs/images/methodology.png)

**Methodology.** Coverage, formulas, estimates and source links all resolve through the same JSON file. 2026 is marked partial wherever it appears.

## Stack

| Area | Tools |
| --- | --- |
| Application | Next.js App Router, React, Node.js |
| Language and styling | TypeScript, CSS custom properties, Figtree, Inter |
| Charts and playback | D3-scale, D3-array, SVG, `requestAnimationFrame` |
| Data validation | Zod, checked-in `TechTrajectory.json` |
| Testing and delivery | ESLint, Vitest, GitHub Actions, GitHub Pages |

## Architecture

The site never fetches extra history. The pinned JSON file is the only factual source. Zod validates it at load time, adapters describe valid views for each series, and the playback engine drives every chart from the same observation index.

```mermaid
flowchart LR
  json["TechTrajectory.json"] --> schema["Zod schema"]
  schema --> load["Validated dataset"]
  load --> adapters["Series adapters"]
  adapters --> pages["Home, Explore, Compare, Experiments"]
  adapters --> charts["SVG chart views"]
  adapters --> player["Playback engine"]
  player --> charts
  pages --> export["Static export in out/"]
```

```mermaid
flowchart TD
  start["Visitor opens a metric"] --> first["Start at the first observation"]
  first --> play{"Reduced motion?"}
  play -->|No| tick["Advance with requestAnimationFrame"]
  play -->|Yes| hold["Hold the final observation"]
  tick --> view["Update year, value and chart"]
  hold --> view
  view --> drag["Visitor drags the playhead or changes view"]
  drag --> view
  view --> inspect["Table, sources, CSV or JSON export"]
```

```mermaid
flowchart LR
  push["Push to main"] --> ci["Next.js CI"]
  ci --> root["Build at origin root"]
  ci --> pagesPath["Build at /Tech-Trajectory"]
  push --> deploy["Pages workflow"]
  deploy --> artifact["Upload out/"]
  artifact --> live["basugm.github.io/Tech-Trajectory"]
```

## Data

`src/data/TechTrajectory.json` is version 1.0.0 with a cutoff of 2026-12-22. Totals below are the file's declared coverage.

| Collection | Count | What the site does with it |
| --- | --- | --- |
| Series | 34 series, 1,231 points | Annual lines, scatter samples, scale squares and tables |
| AI models | 899 records | Dated timeline; sparse fields stay visible |
| Displays | 5 iMac panels | Resolution playground, including both 2009 panels |
| Transfer examples | 13 entries | Ideal transfer race |
| Sources | 32 entries | Methodology links and attribution |

The same file is published at [`/data/TechTrajectory.json`](public/data/TechTrajectory.json). Design notes live in [`docs/DESIGN-todoist.md`](docs/DESIGN-todoist.md). The product brief is [`docs/TechTrajectory-Overview.md`](docs/TechTrajectory-Overview.md).

### Method assumptions

- Missing years stay missing. The site does not interpolate.
- Multiplier and CAGR require two positive endpoints. A zero baseline supports absolute change only.
- Percentage series prefer percentage-point change.
- Processor samples keep every decimal date. They are not collapsed into one point per year.
- Transfer times are idealised independent comparisons. They ignore overhead and destination limits.
- Storage affordability uses the source's constant dollars and a visitor-chosen budget.
- 2026 is a partial year wherever it appears.

## Verification

```sh
npm run lint
npm run typecheck
npm run test
npm run build
npm run check:export
```

`npm run check` runs the same sequence. Vitest covers dataset integrity, growth calculations and compare overlap. The export check confirms that the home, Explore, Compare, Experiments and Methodology routes exist and that the published JSON still declares 34 series and 899 models.

## GitHub Actions and Pages

[Next.js CI](.github/workflows/nextjs.yml) runs lint, type checks, unit tests, the static build and the export check on pushes and pull requests to `main`. It verifies both origin-root and Pages project-path builds.

[Deploy TechTrajectory to Pages](.github/workflows/pages.yml) builds `out/` with GitHub Pages' configured base path and deploys it through the `github-pages` environment. It runs on pushes to `main` and can also be run manually from that branch. The repository's Pages source is set under **Settings → Pages → Build and deployment → Source → GitHub Actions**. [GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

To preview the project-site export locally, pass the same path to the build and server.

```sh
NEXT_PUBLIC_BASE_PATH=/Tech-Trajectory npm run build
NEXT_PUBLIC_BASE_PATH=/Tech-Trajectory npm run serve
```

Open [the project-site preview](http://127.0.0.1:8080/Tech-Trajectory/). For an origin-root export, omit the variable from both commands. Set `TECHTRAJECTORY_PORT` to choose a different local preview port.

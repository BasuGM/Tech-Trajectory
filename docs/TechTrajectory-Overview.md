# TechTrajectory
## Watch technology evolve

Build a static, interactive history of technology. Visitors should be able to watch a complete story without touching a control, drag back to a moment that surprised them, and switch views to understand the size of the change.

## Project inputs

- **TechTrajectory-Overview.md** defines the product, interactions and acceptance tests.
- **DESIGN-todoist.md** governs typography, colours, spacing, surfaces and control states. Use original TechTrajectory branding and illustrations. Preserve the reference file and its attribution.
- **TechTrajectory.json** is the sole source of observations, dates, products, specifications, units and citations. Its actual contents take precedence over examples in this brief. Never fetch additional datasets or create sample history to fill a gap. Use computed values and explicitly labelled user inputs only.

## Opening experience

Open with the question **How much faster did the fastest supercomputer get?** Give the chart the larger half of the hero. Start at the first observation of `fastest-supercomputer-world` and let the year, performance and relative scale advance together over 20 seconds. Show a small square for the starting value. Draw the current square from the same corner, with area proportional to performance. Zoom out smoothly, keeping a scale marker and a labelled inset of the original when it becomes too small to see.

The supplied series moves from 124 GFLOP/s in 1993 to 2,198,400,000 GFLOP/s in 2026, roughly **17.7 million times** the starting performance. Compute that result at runtime. Mark 2026 as partial. At the end, hold the comparison and offer Replay, Inspect the data and Try transistor count. Let the visitor drag the playhead back and switch to a line chart without losing the year.

## Content inventory

Version 1.0.0 contains 34 series with 1,231 points, 899 AI model records, five iMac displays, 13 transfer examples and 32 source entries. Calculate all displayed totals from the file. Different records have different coverage.

| Collection | Supported experience | Limits |
|---|---|---|
| Computing | Transistors, fastest supercomputer, frequency, logical cores, typical power and single-thread performance | The four processor sample series have approximate decimal dates and multiple points per year. Preserve every point. |
| Memory and storage | RAM, flash, magnetic disk and SSD price history, plus transfer race | Keep price units and constant-dollar base years. Speed examples have no annual history. |
| Internet | Internet users, penetration, broadband and landline subscriptions | India and World only. Subscription counts do not measure bandwidth. |
| AI | Publications, investment, survey adoption and dated model records | Model fields are sparse. Retain estimates and reporting basis. |
| Mobile | Total subscriptions and subscriptions per 100 people | No handset specifications. Rates can exceed 100. |
| Energy | Installed solar capacity and module prices | No battery series. |
| Displays | Five selected iMac panels in the resolution experiment | Product examples only, including two 2009 panels. No industry adoption claims. |

Expose six historical categories. Surface displays as an experiment. Omit unsupported pages, empty tiles and disabled marketing links. Exclude historical PC reconstructions, general software history, latency races, internet download history, model rankings by company, forecasts and currency conversion.

## Navigation and pages

Use a sticky 72px desktop header with an original ascending-line mark, TechTrajectory wordmark, Explore, Compare, Experiments and Methodology. Place search on the right. Search locally across metric names, models and experiments. On compact screens use a labelled menu and search button. Keep the footer short with sources, JSON download and a return to Explore.

### Home · /

1. Split hero with the live supercomputer story, concise copy and one red Explore action. Stack copy above the stage on mobile. Keep playback visible without opening settings.
2. Show three source-backed highlights for transistor growth, worldwide connectivity and storage price decline. Include both endpoint years. Link each to its metric.
3. Present six category tiles in a three-column desktop grid with original lightweight SVG illustrations, actual metric counts and compact previews. Use two columns on tablets and one on narrow phones.
4. Alternate a mint transfer race with an off-white India versus World internet story. Reuse the full experiment components with fewer visible controls. Deep links retain selections.
5. Feature the AI model timeline with an accessible search field. Finish with a brief source note and a peach closing band inviting visitors to compare two series.

### Explore · /explore and /explore/[category]

Use a short heading, search, pastel category tabs and a responsive catalogue. Cards show name, actual coverage, unit, miniature chart and a Compare action when compatible. Use a scatter preview for processor samples. Category pages lead with one relevant full-size visualisation, followed by every matching metric and related experiments. Provide a clear filters action for empty searches. Deep-link all 34 series using their exact IDs.

### Metric explorer · /explore/[category]/[metric]

Use breadcrumbs, title, definition, unit and source above a wide stage. Place view tabs above the chart, playback below and optional settings in a drawer. Target a 480–600px desktop stage and 280–400px phone stage. Keep the current value and actual observation date visible. Add a distraction-free Cinema view with Escape to close and focus restoration.

Below the stage show start and end values, change, applicable growth statistics, two draggable observation selectors, a sortable data table and source links. Export the current selection as CSV or JSON with units and source IDs. Offer related metrics from the file.

### Compare · /compare

Start with India and World internet penetration over shared years. Accept two to four annual series. Support absolute values for matching definitions and units, indexed growth for positive shared baselines, and synchronised small charts for different units. Include a common timeline, directly labelled traces and a summary table. Offer presets for internet users, mobile subscriptions, storage prices and solar capacity. Never force a ranking when metrics are incompatible or the overlap is empty. Explain the conflict and provide a compatible preset.

### Experiments · /simulations and /simulations/[slug]

Use a gallery of five working experiments. On desktop allocate roughly 70% to the stage and 30% to inputs. On phones place essential controls immediately below the stage, then expandable settings. Include replay, reset, a short interpretation and source details.

| Experiment | Data and interaction |
|---|---|
| Scale of growth | Reuse the hero with positive annual series. Drag to pan, use explicit zoom controls, locate the starting square and switch datasets. Preserve area ratios. |
| Transfer race | Select two to six entries from transferExamples. Drag a logarithmic file-size slider or enter decimal MB. Animate progress to completion, showing true elapsed times and an explicit playback acceleration. Ideal seconds equal file MB divided by rateMBps. Distinguish theoretical 64-bit RAM bandwidth from advertised drive reads. These are idealised independent comparisons. |
| Resolution playground | Step through all five displays in chronological order, preserving both 2009 records. Compare two panels with a draggable divider, a common pixel scale, a magnifier and exact pixel counts. Explain that pixel dimensions differ from physical size. |
| AI model timeline | Reveal dated points over time. Plot publication date against positive trainingFlop on a log axis. Optionally encode parameters by area with a legend and separate missing-size marker. Search, pin and inspect models. Show excluded counts and computeBasis. Keep all records searchable in a table. |
| Storage affordability | Animate falling price and purchasing power together. Select a storage series and drag a budget in the source's constant dollars. Affordable TB equals budget divided by positive price per TB. Label the assumed budget and price year. |

### Methodology · /methodology

Describe coverage, point formats, units, formulas, estimates and missing observations. Resolve series, display and transfer source IDs through sources. Resolve AI fields through aiSources. Show attribution and clickable original URLs. Include the complete original JSON download and limitations. Keep the partial-year notice visible wherever relevant.

## Reusable visualisation and playback rules

Build a shared player, dataset adapters and interchangeable chart renderers. Each adapter describes valid views, units, temporal domain, observation keys and source information. Avoid one-off controls for individual datasets.

- Annual data supports lines, tables and applicable scale views. Use a fixed 100-cell grid with fractional fill for internet penetration. Use scatter plots for processor samples. For undated races, the playhead represents elapsed simulation time.
- Use one active autoplay stage at a time. Start once when about 60% visible, pause offscreen or when the tab is hidden, and resume only if the user did not pause or intervene. End on the final frame. Loop only by choice.
- Include Play/Pause, Replay, previous/next observation, draggable timeline, range handles, speed from 0.25× to 5× and Cinema. Use compact controls on phones. Provide keyboard equivalents, visible focus, touch support and accessible names.
- Dragging pauses playback and immediately updates the view. Release leaves it paused. Hover inspects, click pins, Escape clears. Avoid intercepting page scrolling. Preserve the selected date, range and speed across compatible views. On dataset change, clamp to valid dates and explain any reset.
- Drive animation with elapsed time and requestAnimationFrame. Stop inactive loops. Interpolate visual motion only. Show exact observations with dates, mark gaps and avoid displaying invented annual values. For irregular records preserve relative time and provide discrete stepping through ties.
- Reduced motion starts paused with an informative static view. Provide data tables and text summaries. Announce deliberate changes and completion without reading every frame aloud.

## Data integrity

- Parse series.points as pairs. Retain decimal sample coordinates and original precision. Never silently round dates into annual aggregates. Annual comparisons use shared observed years only.
- Multiplier = end / start. Percentage change = (end / start − 1) × 100. CAGR = ((end / start) raised to (1 / elapsed years) − 1) × 100. Use positive endpoints and positive time spans for CAGR. Omit undefined statistics. For percentages prefer percentage-point change. A zero baseline supports absolute change only.
- Use a fixed scale during playback unless camera movement is explicitly part of the lesson. Log scales require positive values. Separate total work in FLOP from speed in GFLOP/s. Never present training examples as tokens or infer missing model properties.
- Check field availability before rendering controls. No fabricated milestones, unsupported conclusions, stock numbers or remote data dependencies.

## Visual polish is a release requirement

Follow DESIGN-todoist.md. Use warm #FEFDFC pages, #25221E headings, #6F6C69 body copy, white surfaces, subtle hairlines and #FFF6F0 closing bands. Reserve #E34432 with a peach lower edge for one primary action per view. Use pastel fills for selected tabs, distinct keyboard focus rings and legible chart colours with labels or patterns. Check contrast in every state.

- **Spacing and padding** — Centre content at 1200px, with large visualisations up to 1440px. Use fluid gutters around 20px mobile, 32px tablet and 48–64px desktop. Allow 96–128px between major desktop sections and 56–80px on mobile. Align titles, plot edges, toolbars and captions. Use 24–32px card padding, 16–20px on phones, 10px card corners and 15px interactive tile corners.
- **Fonts** — Use licensed Graphik 600 if supplied, otherwise a locally bundled close fallback such as Inter Tight 600. Use Inter for body and UI, tabular numerals for changing values. Aim for 55px desktop display text, 38–44px section headings, 16–18px body and 14–15px captions. Scale down fluidly. Reserve width for changing labels so animations do not shift the layout.
- **Animation** — Keep hover feedback near 150ms, tabs near 200ms, dataset transitions around 400–600ms and historical stories around 20–30 seconds. Use restrained easing for transitions and linear elapsed time for playback. Preserve legibility at every frame. Avoid excessive motion, heavy shadows and nested card grids.
- **Responsive detail** — Test long model names, large exponents and narrow date labels. Collapse settings into a sheet. Provide at least 44px touch targets. Contain wide tables within their own scroller. Ensure sticky navigation never covers controls.

## Implementation and acceptance

Recommended stack is Next.js App Router with static export, TypeScript, local fonts, Zod data validation, D3 scales, SVG for charts and Canvas for dense plots if useful. Use existing project conventions when available. Generate valid routes at build time. No backend or paid APIs. Keep transient frame updates local to the active stage.

1. Validate the JSON, IDs, references and optional fields. Test calculations, mixed units, zero baselines, ties, empty overlap and missing AI properties.
2. Test autoplay to the last point, manual pauses, replay, seeking backwards, range changes, background tabs, dataset swaps and reduced motion.
3. Verify the hero endpoint ratio, India’s zero baseline, both 2009 panels, transfer finish times and model field attribution. Confirm every visible navigation item, export, filter and preset works.
4. Inspect screenshots at 375, 768, 1024 and 1440px. Review initial, midpoint, paused and final states. Fix clipping, misaligned baselines, text jumps, collisions and overflow. Check keyboard-only navigation.
5. Run type checks, lint, tests and production build. Report checks performed, any failures and genuine coverage limitations.

## Copy-ready starter prompt

Read TechTrajectory-Overview.md, DESIGN-todoist.md and TechTrajectory.json in full before implementation. Build TechTrajectory as a responsive, static interactive website. Use the overview for scope, DESIGN-todoist.md for the visual system and TechTrajectory.json as the sole factual data source. Inspect its structure and coverage first. Keep every requirement within the available JSON. Omit unsupported features and never invent observations, products, dates or missing values.

Make the supercomputer growth story the first working experience. Build a reusable playback engine that runs from the first observation to the last automatically, supports mouse dragging, touch and keyboard input, and preserves time when changing views. Reuse it across the catalogue, comparisons and five experiments. Make the scale of growth clear through proportional visuals, precise labels and a memorable final comparison.

Visual polish is a release requirement. Pay particular attention to spacing, padding, font selection, type hierarchy, numerical alignment, chart readability and smooth purposeful animation. Inspect desktop and mobile layouts at multiple playback states, fix issues and run functional, accessibility and production-build checks. Implement the full supported experience and report what was verified.

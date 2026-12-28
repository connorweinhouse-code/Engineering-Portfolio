# connor-weinhouse.netlify.app

My engineering portfolio: a static site in plain HTML, CSS and JavaScript, with no framework and no build step.

![Opening screen: a long exposure of the Aero Theatre in Santa Monica with my name below it](docs/rev-j.jpg)

## The idea: a long exposure of who I am

I take photographs where traffic draws the lines. You leave the shutter open, and what was only passing through stays in the picture. This site treats my projects the same way.

1. **The page opens on one of my photographs.** As you scroll, its light trails lift off the street.
2. **The trails become a timeline.** Each one is a project, as long as the time it took. White is ongoing, red is finished.
3. **One path of light runs down the rest of the page.** It follows your scroll through the margins, crosses only in the gaps, and links the main moments.

![The same trails, rearranged into a timeline of projects from 2022 to 2026](docs/rev-j-timeline.jpg)

## Structure

```
index.html          the full portfolio: all page content and case files
recruiter.html      recruiter view: one scannable page, prints on one sheet
css/site.css        design tokens first, then styles in page order
css/recruiter.css   screen and print styles for the recruiter view
js/projects.js      project dates, fields, milestones and previews
js/site.js          opening, timeline, path of light, filters, links, fire demo
fonts/              Bricolage Grotesque and Instrument Sans (SIL Open Font License)
img/  media/        photos, renders, figures and video
docs/               screenshots used in this README
```

## How the main parts work

**Opening.** `SRC` in `site.js` holds lines traced by hand from the photo, in the photo's own pixels. They are mapped to wherever the photo is cropped on the current screen, then moved point by point to each project's place on the chart. Scroll position decides every frame, so it runs backward too.

**Path of light.** Blocks marked `data-side="l"` or `data-side="r"` tell the path which margin to use. `site.js` fits one smooth SVG line through them and refits it whenever the page changes height, such as when a case file opens. On phones it stays in the left margin.

**Case files.** These are native `<details>` elements. A link to a section inside a closed case file opens it first. Links from older versions of the site still work.

**Wildfire demo.** A small cellular automaton on a canvas. A cell can ignite from any of its eight neighbors, with odds set by vegetation, wind and slope. It runs on invented terrain and is a simplified version of the [model in my paper](https://arxiv.org/abs/2510.09708), not the calibrated one.

**Recruiter view.** `recruiter.html` is a separate page with its own address, so it can be shared directly. It has no animation, and its print styles fit it on one Letter or A4 sheet. It repeats facts from `index.html`, so update both when something changes.

## Design choices

- **Every photograph gets its own presentation:** white print borders for a snapshot and a high-contrast night frame, a dark mat for a photo that would melt into the page, corner marks for the portrait.
- **One spacing scale** (`--sec`, `--step`, `--in`) sets the gaps between sections, between projects and inside them.

- **Color comes from the photograph:** street shadow, warm white headlights, amber, taillight red, and one cool blue streak.
- **No invented camera settings.** The image files carry no exposure data, so the captions don't claim any.
- **Reduced motion is a full version,** not a broken one. The photo, the finished timeline and the whole path are simply there.
- **Fonts are stored in the repo,** so the page makes no requests to other sites.

## Add a project

1. Add an entry to `PROJECTS` in `js/projects.js`.
2. Give it a starting line in `FROM` in `js/site.js`, or let it use the default.
3. Add an `<article class="project">` with the same `id` in `index.html`.

`NOW` at the top of `projects.js` sets the right edge of the timeline.

## Run and deploy

Open `index.html` in a browser, or run `python3 -m http.server` and visit `localhost:8000`.

The site is hosted on Netlify as static files. There is no build command, and the publish directory is the repo root.

## History

The commit history keeps the earlier designs, starting with one styled as a set of engineering drawings.

| Version | Date | What changed |
| --- | --- | --- |
| Rev D | September 2026 | Technical-drawing design |
| Rev F | December 2026 | Restaurant ordering system and software field added |
| Rev G | December 2026 | Long-exposure redesign |
| Rev H | December 2026 | Detailed start page: labeled trail chart, project previews, side panel, field guide |
| Rev J | December 2026 | Rebuilt around my own light trail photographs |
| Rev K | December 2026 | Layout and photo presentation pass, recruiter view added |

![Rev F, the technical-drawing design](docs/rev-f.jpg)

I built this site with AI coding tools. The direction, the content, the photographs and the projects are mine.

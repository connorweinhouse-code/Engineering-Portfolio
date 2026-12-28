# connor-weinhouse.netlify.app

My engineering portfolio: a static site in plain HTML, CSS and JavaScript, with no framework and no build step.

![The current design: projects drawn as light trails](docs/rev-g.jpg)

## The idea

I take long-exposure photographs where traffic draws the lines. The site does the same with my projects. Each one is a light trail across the top of the page:

- **Length** is how long the project ran.
- **Color** is its status: warm white like headlights for ongoing, red like taillights for finished.
- **The slider** sets how long the shutter stays open, from late 2022 to now.

The same dates draw the line above every project, so the picture at the top and the list below always agree.

## Structure

```
index.html          all page content and case files
css/site.css        design tokens first, then styles in page order
js/projects.js      project dates, fields and one-line facts
js/site.js          trails, filters, links into case files, theme, fire demo
fonts/              Bricolage Grotesque and Instrument Sans (SIL Open Font License)
img/  media/        photos, renders, figures and video
docs/               screenshots used in this README
```

## How the main parts work

**Light trails.** `site.js` turns each project's start and end month into an SVG path along one shared curve. Paths are recalculated for the screen width, and each trail is a real link, so it works with a keyboard and a screen reader.

**Case files.** These are native `<details>` elements. A link to a section inside a closed case file opens it first. Links from older versions of the site still work.

**Wildfire demo.** A small cellular automaton on a canvas. A cell can ignite from any of its eight neighbors, with odds set by vegetation, wind and slope. It runs on invented terrain and is a simplified version of the [model in my paper](https://arxiv.org/abs/2510.09708), not the calibrated one.

**Accessibility.** The site has visible keyboard focus and a dark mode, and it turns off motion for visitors who ask for less.

## Design choices

- **Dark at the top, light for reading.** The header, photos and contact section use a blue-hour palette. Case files sit on a light background because they are long.
- **Technical detail where it explains something.** The order-flow diagram, the test data and the fire demo are there to show how a project works.
- **Fonts are stored in the repo,** so the page makes no requests to other sites.

## Add a project

1. Add a line to `PROJECTS` in `js/projects.js`.
2. Add an `<article class="project">` with the same `id` in `index.html`.

The trail, the date line and the filter counts update themselves. `NOW` at the top of `projects.js` sets the right edge of the timeline.

## Run and deploy

Open `index.html` in a browser, or run `python3 -m http.server` and visit `localhost:8000`.

The site is hosted on Netlify as static files. There is no build command, and the publish directory is the repo root.

## History

The commit history keeps the earlier design, which was styled as a set of engineering drawings.

| Version | Date | What changed |
| --- | --- | --- |
| Rev D | September 2026 | Technical-drawing design |
| Rev F | December 2026 | Restaurant ordering system and software field added |
| Rev G | December 2026 | Long-exposure redesign |

![Rev F, the technical-drawing design](docs/rev-f.jpg)

I built this site with AI coding tools. The direction, the content and the projects are mine.

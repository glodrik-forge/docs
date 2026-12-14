# :books: Glodrik documentation

Source for [docs.glodrik.com](https://docs.glodrik.com), the documentation of the
[Glodrik Ansible automation platform](https://github.com/glodrik-forge/glodrik). The site is built with
[Blume](https://useblume.dev).

## :computer: Preview locally

Use Node.js 22.19 or later. Run these commands from this repository's root.

```sh
npm ci
npm run dev
```

Open the address it prints. Pages reload when you save. `npm run build` creates the static site in `dist/`, and
`npm run check` checks the configuration, links and anchors.

## :pencil2: Edit the docs

| What | Where |
| --- | --- |
| Home page | [`docs/index.md`](docs/index.md) |
| Get started, concepts, using Glodrik, administration | [`docs/get-started/`](docs/get-started/), [`docs/concepts/`](docs/concepts/), [`docs/use/`](docs/use/), [`docs/administration/`](docs/administration/) |
| CLI, `glodrik.report` collection, API reference | [`docs/cli/`](docs/cli/), [`docs/collection/`](docs/collection/), [`docs/api/`](docs/api/) |
| Release notes | Taken from the GitHub releases of Glodrik and its collections at build time; the overview is [`docs/release-notes/`](docs/release-notes/) |
| Section order | [`docs/meta.ts`](docs/meta.ts) |
| Site settings | [`blume.config.ts`](blume.config.ts) |

A page is a Markdown file with a `title` and a `description` in its front matter. Every page has an
"Edit on GitHub" link. Submit changes as pull requests: the [Docs workflow](.github/workflows/pages.yml) builds
them and checks links. Changes for what's released go to `main`, which is the site. Docs for features that aren't
released yet go to `next`, which becomes `main` after the release. Report wrong, missing or unclear docs through the
[issue chooser](https://github.com/glodrik-forge/docs/issues/new/choose).

## :robot: AI attribution

[AIA Primarily AI, New content, Human-initiated, Reviewed, Claude Opus 5.5, GPT-6.2 Sol v1.0](https://aiattribution.github.io/)

This documentation is written with AI. Human authors decide what is written, and review and approve every change.

## :page_facing_up: License

Copyright © 2026 René Koch.

- The documentation's text and images are [CC BY 4.0](LICENSES/CC-BY-4.0.txt). Attribute reuses to René Koch and
  link to the original page.
- The site's code and configuration are under the [MIT License](LICENSES/MIT.txt).
- All rights reserved for the Glodrik logo and favicon, including where they appear in screenshots.

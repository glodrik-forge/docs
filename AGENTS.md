# AGENTS.md: the Glodrik documentation

Rules for anyone, human or agent, changing docs.glodrik.com. Where things are is in [`README.md`](README.md).

- Pages are Markdown in `docs/`, one folder per section; a folder's `meta.ts` names it, `docs/meta.ts` orders the
  sections. Blume builds the site; edit the sources, never `dist/` or `.blume/`.
- Write for people who use or run Glodrik: plain, short, task first. Describe what the software does, checked
  against the release the page is for, not what it should do. Don't explain the obvious.
- Prefer plain Markdown. Use Blume's MDX components only where Markdown can't do it, so the pages stay portable.
- Examples and screenshots use made-up data, never real host names, addresses, accounts or e-mail addresses.
  No purple, violet or lilac.
- Text and images are CC BY 4.0, code and configuration MIT, the logo and favicon all rights reserved
  (`REUSE.toml`). New files get their license there or in their own lines; `reuse lint` checks it.
- Release notes come from the GitHub releases of Glodrik and the collection (`blume.config.ts`), pre-releases
  left out; the workflow rebuilds the site daily to pick up new ones. Don't write them by hand.
- `main` is the site and describes the latest release. Docs for what's in Glodrik's or the collection's `main` but
  not released yet go to `next` (pull requests against `next`); maintainers merge `next` into `main` after the
  release, and `main` into `next` now and then. A page for a new feature says from which version it's there.
- Release notes come from the GitHub releases of Glodrik and the collection (`blume.config.ts`); the workflow
  rebuilds the site daily to pick up new ones. Don't write them by hand.
- Developer docs stay in the [Glodrik repository](https://github.com/glodrik-forge/glodrik) (its `AGENTS.md` and
  component READMEs). This repository is for users and administrators.
- Dependencies are pinned in `package.json` and `package-lock.json`; Renovate updates them and the GitHub Actions
  (`renovate.json`). Keep that form.
- Check: `npm run build && npm run check` (doctor, then all links and anchors) and look at the changed pages with
  `npm run dev`, in light and dark mode and on a narrow window too.

# GitHub repository operations

How the repository page is set up, and what a maintainer does for a release.

## The repository page

The README is the first page most visitors see, so it follows a few rules:

- The logo, buttons and clips are files in `artifacts/readme/`, because GitHub removes CSS
  from Markdown. [Visual assets](ASSETS.md#readme-clips) explains how to make them again.
- Every clip has a still version for reduced motion. Clips of the app also have a tall
  version for phones.
- Look at a change on GitHub in light mode, in dark mode and on a phone before you merge.
- Keep the root folder short, because GitHub lists it above the README. The code of
  conduct, governance and support pages are in `.github/`, where GitHub still finds them.

## Public metadata

Use the following repository description:

> Questions that get two people talking in English, Polish or Japanese. Free and open
> source, with pair activities, A1–C1 lessons and live class rooms. No accounts, no tracking.

Recommended topics:

```text
language-learning
education
conversation-practice
english
polish
japanese
react
typescript
cloudflare-workers
durable-objects
open-source
```

Use `artifacts/ask-and-talk-github-banner.jpg` as the repository social preview.
The image is 1280 × 640. Upload it under **Settings → General → Social preview**;
GitHub has no API for it.

## Recommended repository settings

- visibility: **Public**;
- default branch: `main`;
- issues: enabled;
- discussions: enabled for teaching ideas and community help;
- wiki: disabled because maintained documentation lives in the repository;
- default workflow permissions: read-only;
- pull requests required before merging to `main`;
- CI check required on protected changes;
- stale review dismissal enabled;
- force pushes and branch deletion disabled;
- Dependabot alerts and security updates enabled;
- CodeQL default setup enabled;
- private vulnerability reporting enabled.

GitHub secret scanning runs automatically for public repositories. Never bypass
push protection to publish a real credential.

## Community workflow

Use issue forms to route work by outcome:

- bug reports for reproducible defects;
- topic cards for focused curriculum proposals;
- feature proposals for product, contributor, deployment, or platform changes;
- private vulnerability reports for security or privacy concerns.

For substantial functions, link the issue to the proposal checklist in
`docs/OPEN_PLATFORM.md` and record one of the governance states: exploring,
accepted direction, ready for implementation, or implemented. Useful labels
should describe the affected surface, such as `content`, `translation`,
`accessibility`, `worker`, `documentation` or `platform-format`, rather than
implying a delivery date.

Use Discussions for teaching practices, curriculum ideas that are not yet
scoped, contributor questions, and deployment experience. Move a discussion to
an issue when the problem, smallest useful outcome, and acceptance evidence are
clear. Never place active room codes, student information, credentials, or
private vulnerability details in either surface.

## Maintainer release sequence

Every merge to `main` deploys the public site through Cloudflare Workers Builds, so a
release names a version that is already live.

1. Run `npm ci && npm run check` and `npx wrangler deploy --dry-run`.
2. In one pull request, set the version in `package.json`, give the “Unreleased” notes in
   `CHANGELOG.md` a version and date, and update `AGENTS.md`.
3. Merge it, and wait until the Workers build for that commit succeeds.
4. Run `npm run smoke:deployment -- https://your-address`.
5. Check CI, CodeQL and dependency alerts.
6. Push an annotated `vX.Y.Z` tag and publish a GitHub release with the changelog text.

The [release checklist](RELEASE_CHECKLIST.md) has the full list of things to test.

## Secrets

The public site needs no GitHub secrets, because Cloudflare builds it. A fork that deploys
with GitHub Actions needs two, described in the
[deployment guide](DEPLOYMENT.md#github-actions-deployment). Never put them in repository
variables, workflow files, `.env`, `.dev.vars`, screenshots, issues, logs or `VITE_*` values.

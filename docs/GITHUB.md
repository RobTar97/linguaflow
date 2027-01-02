# GitHub repository operations

This repository is designed to be understandable from its landing page and safe
to accept contributions.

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

Use `artifacts/linguaflow-github-banner.jpg` as the repository social preview.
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
should describe the affected surface—such as `content`, `accessibility`,
`localization`, `worker`, `documentation`, or `platform-format`—rather than
implying a delivery date.

Use Discussions for teaching practices, curriculum ideas that are not yet
scoped, contributor questions, and deployment experience. Move a discussion to
an issue when the problem, smallest useful outcome, and acceptance evidence are
clear. Never place active room codes, student information, credentials, or
private vulnerability details in either surface.

## Maintainer release sequence

1. Run `npm ci && npm run check`.
2. Run `npx wrangler deploy --dry-run`.
3. Update `CHANGELOG.md` and package version.
4. Merge through the protected `main` branch.
5. Create and push an annotated `vX.Y.Z` tag.
6. Verify CI, CodeQL, and dependency alerts.
7. Deploy through the protected `production` environment.
8. Run the production smoke test.
9. Publish GitHub release notes from the matching tag.

## Secrets

Only these deployment values belong in **Settings → Secrets and variables →
Actions → Secrets**:

- `CLOUDFLARE_API_TOKEN`;
- `CLOUDFLARE_ACCOUNT_ID`.

They must not be placed in repository variables, workflow YAML literals,
`.env`, `.dev.vars`, screenshots, issues, logs, or `VITE_*` values.

After storing both secrets, create the non-sensitive Actions variable
`CLOUDFLARE_DEPLOY_ENABLED=true`. This explicit switch prevents new forks and
unconfigured repositories from attempting a production deployment.

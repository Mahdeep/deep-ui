# Manual publication — owner approval required

Nothing in this task creates a remote repository, pushes Git history, deploys a public site or publishes to npm.

Launch preparation now includes a fresh **local-only** Git repository in the standalone directory, on `main`, with no enclosing history and no configured remote. Its commit uses the owner's configured Git identity: review the author name/email before any public push. Local repository preparation does not imply source-license approval, successful browser acceptance or permission to publish.

## Prepare a source repository

1. Review PROVENANCE and VALIDATION, complete rights-holder review and approve publication.
2. Use the prepared standalone repository, or copy **only its public contents** into a new empty folder if relocating it. Never copy enclosing `.git` history, sibling folders, backups, logs, credentials or `node_modules`. A source ZIP contains no Git metadata.
3. From that new standalone folder, inspect the file list and start fresh history:

   ```sh
   git init -b main
   git add .
   git status --short
   git commit -m "Release Deep UI 0.1.0"
   ```

   Generated `_site`, local `artifacts` and dependencies are ignored. Sources and `dist` are committed. This fresh initialization is already prepared locally; do not rerun it unnecessarily. No remote/push command has been executed.
4. Create the approved repository in the hosting UI, review its visibility, then configure that repository as a remote and push manually. Never push an enclosing application's history.
5. Set `docs/config.json` → `repositoryUrl` to the approved HTTPS repository URL, or provide `DEEP_UI_REPOSITORY_URL` while building docs. Empty configuration shows an honest “Repository URL not configured” label, not a fake source link.
6. Attach `artifacts/deep-ui-0.1.0.zip` to a release if desired. The ZIP includes corresponding readable sources and license notices alongside compressed assets and the built static documentation.

## GitHub Pages

### Suggested repository settings after approval

- Suggested name: `deep-ui`; default branch: `main`. Use the description/topics and draft v0.1.0 notes in GITHUB-RELEASE. No repository or registry-name availability is asserted.
- Keep a review repository private until public disclosure and contributor rights are approved. Create fresh standalone history; do not import an enclosing repository. Preserve the existing license instead of generating an unrelated license in the hosting UI.
- Actions default workflow permission: read repository contents. The existing deployment job explicitly grants only `pages: write` and `id-token: write`; no personal token or npm credential is needed for Pages.
- Pages source: **GitHub Actions**; artifact directory: **`_site`**. Configure the `github-pages` environment with required reviewers where supported.
- Leave **`DEEP_UI_PAGES_ENABLED` unset/false** until deployment is approved. Opting in permits validated `main` pushes to deploy; manual dispatch also requires its approval checkbox. Pull requests do not deploy.
- Keep **`DEEP_UI_PUBLICATION_APPROVED`** unset/false until the owner explicitly approves public publication and source licensing. Keep **`DEEP_UI_BROWSER_ACCEPTED`** unset/false until the manual/browser acceptance checklist succeeds. Pages setup, upload and deployment require all three variables to equal `true`; enabling Pages alone is insufficient.
- Set `docs/config.json` to the chosen approved HTTPS repository URL. The workflow can supply that URL from repository context, and all site assets remain relative for `/deep-ui/` hosting.

### Deployment behavior

The workflow is prepared using the [official custom Pages workflow model](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). It has not been run on GitHub.

- Enable Pages with **GitHub Actions** as its source only after repository approval.
- Set repository Actions variable **`DEEP_UI_PAGES_ENABLED=true`** to explicitly opt into deployment. Without it, validation can run but deployment is skipped.
- Once all three gates are approved, pushes to `main` deploy after build/check/test. Manual workflow runs additionally require the `approved` checkbox. Pull requests never deploy. Do not treat this task request or an automated scan as owner approval or browser acceptance.
- Use the `github-pages` environment's required reviewers for an additional hosted approval gate if desired.
- Actions builds `_site`, supplies the repository URL from its approved repository context and uploads only `_site`. No backend, secrets or external documentation service is required.
- All asset paths are relative and checked against a `/deep-ui/` base. Repository sites and custom-domain root sites use the same output.

## Future npm publication

This package is intentionally **`private: true`**. There is no registry release. First choose and verify a suitable package name, configure approved repository/author metadata, resolve licensing review and run `npm run release` plus `npm pack --dry-run`.

`files` limits the prospective package to `dist`, developer `src`, README, CHANGELOG, license notices and selected API/review Markdown documents. Node/npm also includes package metadata. Documentation-site sources, tests, development tools, dependencies and workflows are excluded from the runtime tarball. `npm pack` is local packaging, not publication.

Only after separate publication approval should an owner remove the private flag, review access/tag/version settings and publish manually. This task does not supply credentials or execute a publish command.

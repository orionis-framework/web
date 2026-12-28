# Orionis Framework Web

Official bilingual landing page for Orionis Framework.

## Runtime

Use Node.js 24 LTS (>=24.15.0). Node.js 22 (>=22.22.2) and Node.js >=26 are also supported.
Install the locked dependencies with `npm ci` and start development with `npm run dev`.
Run `npm run build` followed by `npm run preview` to browse the static export at `http://127.0.0.1:4173`. The preview serves the exported 404 page for missing browser routes. Override the address with `HOST` and `PORT` or with `npm run preview -- --host <host> --port <port>`.

## Dependency Compatibility

TypeScript 7 provides `tsc`; the official TypeScript 6 compatibility package supplies the API required by Next.js and ESLint.
ESLint 10 uses the official Next.js Core Web Vitals and React Hooks plugins directly, alongside TypeScript ESLint, ESLint React, import-x, and the maintained jsx-a11y-x accessibility plugin. This keeps the lint toolchain current without incompatible legacy plugin peers.
Run `npm run format:check`, `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` to validate changes.
Run `npm audit --audit-level=low` after `npm ci` to check the locked dependency tree with the same threshold as the Pages build. `minimatch` is overridden to `^11.0.3` to address GHSA-g3hv-75wg-m249 while the lint dependencies still request v10. ESLint loads the CommonJS entry of `eslint-plugin-import-x` because its ESM entry imports the removed `makeRe` API; the affected `no-internal-modules` rule is not enabled. Remove this workaround when upstream supports minimatch v11.
The reviewed install scripts for `@parcel/watcher`, `@swc/core`, and `unrs-resolver` are explicitly denied. Supported platforms use their packaged native binaries; optional source-build/download fallbacks are unnecessary for this project.
After building, run `npm run check:links` to verify exported pages, assets, and anchors. Run `npm run check:links:external` to also check external destinations over HTTP and confirm that links to sections of the official documentation land on existing anchors.
Vitest covers code-tab navigation and copying, the ASGI/RSGI selector, project statistics (including partial API failures), and accessible lifecycle navigation without WebGL in both languages.

If Dependabot reports a removed manifest or an old package version, compare the alert with `package.json` and `package-lock.json` on `master`. Check that the repository dependency graph is enabled, then select **Refresh Dependabot alerts** to rescan the manifests. [Repository dependency graph](https://github.com/orionis-framework/web/network/dependencies) · [GitHub troubleshooting guide](https://docs.github.com/en/code-security/reference/supply-chain-security/troubleshoot-dependabot/dependency-graph-errors#my-dependencies-dont-look-right-what-can-i-do)

## Landing Page

The English and Spanish routes are `/en/` and `/es/`. The landing follows the official Orionis API and documentation design tokens.
The Three.js hero shows the Orionis processor and six modules on a graphite circuit board. The processor assembles during bootstrap. Signals travel along the board in the site's cyan for requests and gold for responses. Visitors can rotate the board, separate its layers, zoom from 72% to 185%, pause playback and select any of the five lifecycle stages. The geometry and textures are generated locally. Rendering stops while paused, offscreen, or in a hidden tab, with a lower frame rate and pixel ratio on small screens.
The viewer reserves its layout until the first frame. Reduced motion pauses autoplay. Browsers without WebGL display a local image of the board and retain the manual lifecycle controls.
The capability content is based on the framework package READMEs. Code examples adapt the framework's component templates. Every generator command shown or copied uses `uv run orionis` from the application directory.
The examples cover HTTP controllers, the outbound HTTP client, realtime hubs, WebSockets, SSE, ORM, cache, jobs, MCP servers, commands, middleware, mail, tests, migrations, and facades. The Inertia section connects a Python route with Vue, React and Svelte components in the editor. Its animation pauses outside the viewport and respects reduced motion. The outbound example requires a `catalog` profile for an allowed HTTPS origin that accepts HTTP QUERY. The landing links to the configuration and testing guide in each language. The ORM query runs inside an async function in a configured Orionis application with a database.
The OpenAPI section shows a public `POST /quote` operation and its success and validation responses. The examples are static and send no requests. In an Orionis 1.17.0 application, add `docs="/docs"` to the existing `withRouting()` call, copy the route to `routes/api.py` and start the app with `uv run orionis serve`. Swagger UI at `/docs` reads `/openapi.json` from that app. The queue example uses the database connection and requires the queue tables from `uv run orionis queue:migrate`.

Create an application with `uvx --from orionis-installer orionis new`. From the new project directory, run `uv run orionis reactor` to browse commands, inspect their arguments and run them. The site includes a controller command preview with interactive flags.

Titillium Web and JetBrains Mono are bundled locally in `src/app/fonts`; their OFL licenses are included in `public/licenses` and the static export. No font CDN is required at build time or in the browser.
The footer links to GitHub and PyPI in the static export. The browser fetches the star count and latest release from their official APIs with `no-store`. Each card displays its confirmed value or keeps the source link if the lookup fails.
Canonical URLs, language alternatives, Open Graph, Twitter previews, and the sitemap are generated for both languages. Social previews use the local `public/images/seo/seo.png` image.

## Search Indexing

`public/robots.txt` allows crawlers and advertises `https://orionis-framework.com/sitemap.xml`. The static export includes readable content without requiring JavaScript, localized canonical URLs, and `index, follow` metadata. Tests cover the crawler permissions and indexing metadata, and deployment verifies that the exported robots.txt matches the source file.

Keep `/robots.txt`, `/sitemap.xml`, `/en/`, and `/es/` publicly accessible over HTTPS with HTTP 200 responses. Each documentation/API subdomain needs its own crawl policy and sitemap. For project sub-path deployments, serve robots.txt at the host root and update its sitemap URL to the deployed sitemap.

## Third-Party Assets

The HTTP diagram links to Granian, the upstream HTTP server.
The upstream BSD-3-Clause notice is preserved in `public/licenses/granian-BSD-3-Clause.txt` and linked from the footer.

## Static Deployment

`npm run build` exports the website to `out`. Serve this directory with a static host; no Next.js server is needed in production.
Set `NEXT_PUBLIC_BASE_PATH` before building when publishing under a project sub-path. Public asset URLs and locale links respect this setting.
Publish only `out/`. Source files, tests, dependency directories, local environment files, caches, and validation reports are not deployment artifacts. Generated files and local tooling output are excluded from Git by `.gitignore`.

The GitHub Pages workflow runs on pushes to `master` or manual dispatch. It installs the locked dependencies with npm on Node.js 24, audits every dependency, checks formatting, types, lint and tests, builds Next.js, validates the exported pages and assets, and deploys `out` to the `github-pages` environment.
The custom-domain build uses an empty base path and copies `public/CNAME` containing `orionis-framework.com` into the export. In the repository settings, select **GitHub Actions** as the Pages source, set the custom domain, configure its DNS records, and enable HTTPS. A CNAME file alone does not configure DNS or GitHub Pages settings.

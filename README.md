<p align="center">
  <a href="https://orionis-framework.com/">
    <img src="https://raw.githubusercontent.com/orionis-framework/.github/main/profile/assets/orionis.jpg" width="100%" alt="Orionis Framework — Cosmo reaches for a shooting star" />
  </a>
</p>

<p align="center">
  <strong>The official Orionis Framework website</strong><br />
  Follow an HTTP request in 3D and explore Python examples in English and Spanish.
</p>

<p align="center">
  <a href="#installation"><strong>Run locally</strong></a> &nbsp;&nbsp;
  <a href="https://orionis-framework.com/en/"><strong>In English</strong></a> &nbsp;&nbsp;
  <a href="https://orionis-framework.com/es/"><strong>En español</strong></a> &nbsp;&nbsp;
  <a href="https://github.com/orionis-framework/framework"><strong>Framework</strong></a> &nbsp;&nbsp;
  <a href="https://docs.orionis-framework.com/en/getting-started/"><strong>Documentation</strong></a> &nbsp;&nbsp;
  <a href="#contributing"><strong>Contributing</strong></a>
</p>

<p align="center">
  <a href="package.json"><img src="https://img.shields.io/badge/Node.js-24-007b91?style=flat-square&amp;labelColor=152746&amp;logo=nodedotjs&amp;logoColor=white" alt="Node.js 24 for development and deployment" /></a>
  <a href="next.config.mjs"><img src="https://img.shields.io/badge/Next.js-16-26659a?style=flat-square&amp;labelColor=152746&amp;logo=nextdotjs&amp;logoColor=white" alt="Next.js 16 static export" /></a>
  <a href="https://github.com/orionis-framework/web/actions/workflows/deploy-pages.yml"><img src="https://img.shields.io/github/actions/workflow/status/orionis-framework/web/deploy-pages.yml?branch=master&amp;label=Pages&amp;style=flat-square&amp;labelColor=152746" alt="GitHub Pages deployment on master" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-ffce54?style=flat-square&amp;labelColor=152746" alt="MIT license" /></a>
</p>

## Installation

Install [Node.js](https://nodejs.org/en/download) 24 (at least 24.15.0) with npm to match the GitHub Pages build.

```bash
git clone https://github.com/orionis-framework/web.git
cd web
npm ci
npm run dev
```

Open the local site in [English](http://localhost:3000/en/) or [Spanish](http://localhost:3000/es/). You can explore every example without installing Python.

To build a Python application with Orionis, follow the [installation guide](https://docs.orionis-framework.com/en/getting-started/installation/) or the [guía de instalación](https://docs.orionis-framework.com/es/getting-started/installation/).

## Follow a request

On the home page, select **Request** to pause the animation. Choose **Separate layers** to see how Granian, the HTTP kernel and the service container fit together. Select **Response** to follow the signal back across the board.

<p align="center">
  <a href="https://orionis-framework.com/en/">
    <img src="public/images/architecture-board.webp" width="620" alt="Orionis processor connected to HTTP, Realtime, MCP, ORM, Cache and Queues on the interactive circuit board" />
  </a>
</p>

The [Three.js scene](src/components/architecture/) runs through three requests between startup and shutdown. Cyan traces mark requests and gold traces mark responses. The animation pauses when you prefer reduced motion. Without WebGL, you can still select all five stages on the static view.

[HTTP pipeline](https://orionis-framework.com/en/#architecture) · [Flujo HTTP en español](https://orionis-framework.com/es/#architecture)

## Your first edit

Try rewriting the **Request** description on the board. Change the value of `Home.scene.steps.request.description` in both translation files.

- [en.json](src/i18n/messages/en.json) · “The request passes through middleware on its way to the controller.”
- [es.json](src/i18n/messages/es.json) · “La solicitud pasa por el middleware antes de llegar al controlador.”

Select **Request** on `/en/` and **Solicitud** on `/es/` to compare the two descriptions. Run the [scene tests](src/components/architecture-scene.test.tsx) to check navigation in both languages, including the fallback without WebGL.

```bash
npm test -- src/components/architecture-scene.test.tsx
```

## Explore the website

| Try it on the site                                                                           | Live examples                                                                                                               |
| :------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------- |
| **Project installer** · Choose one of ten templates, copy its commands and check the result. | [English](https://orionis-framework.com/en/#getting-started) · [Español](https://orionis-framework.com/es/#getting-started) |
| **Inertia** · Follow `/project` from a Python route to Vue, React or Svelte.                 | [English](https://orionis-framework.com/en/#inertia) · [Español](https://orionis-framework.com/es/#inertia)                 |
| **Code examples** · Copy a controller, a realtime hub or a queued job.                       | [English](https://orionis-framework.com/en/#examples) · [Español](https://orionis-framework.com/es/#examples)               |
| **Reactor** · Toggle `--invoke` and `--api` to preview the `Order` controller command.       | [English](https://orionis-framework.com/en/#reactor) · [Español](https://orionis-framework.com/es/#reactor)                 |
| **OpenAPI** · Compare the `200` and `422` responses for `POST /quote`.                       | [English](https://orionis-framework.com/en/#openapi) · [Español](https://orionis-framework.com/es/#openapi)                 |
| **HTTP benchmarks** · Change the worker count to compare throughput and latency.             | [English](https://orionis-framework.com/en/#benchmarks) · [Español](https://orionis-framework.com/es/#benchmarks)           |
| **Cosmo** · Filter the gallery and download the Orionis mascot artwork.                      | [English](https://orionis-framework.com/en/cosmo/#gallery) · [Español](https://orionis-framework.com/es/cosmo/#gallery)     |

<details>
<summary><strong>Running the Python examples</strong></summary>

The website displays the [code samples](src/content/code-samples.ts) and [Inertia components](src/content/inertia-samples.ts) without sending sample requests.

The [template selector](src/content/starters.ts) follows the installation guide. Use a new folder name and have uv and Git on your PATH. To follow the HTTP and Tests tabs, create the same Slim API project used in the [quick start](https://docs.orionis-framework.com/en/getting-started/quick-start/).

```bash
uvx --python 3.14 --from orionis-installer orionis new shop --stack slim_api --no-interaction
cd shop
uv run orionis serve
```

Check `/api/example` for HTTP 200 and `"status": "healthy"`. Stop the server with Ctrl+C. Run the remaining commands inside the project.

- **HTTP and Tests** · Copy the HTTP example into `app/http/controllers/quote_controller.py`. Register its imports and route in `routes/api.py` outside any prefix group. Restart the server and request `GET /api/quotes/3`. Expect `quantity` of 3 and `total_cents` of 750. Copy Tests into `tests/test_quote.py` and run `uv run orionis tests --start-dir tests/test_quote.py`. The quick start moves the service into its own module.
- **OpenAPI** · Set `docs="/docs"` on `withRouting()` in `bootstrap/app.py`, add the separate quote route to `routes/api.py` outside any prefix group and run `uv run orionis serve`. In Swagger UI at `/docs`, submit `{"quantity": 3}` to `POST /quote` for `{"total_cents": 750}`. Sending `{}` produces HTTP 422.
- **Reactor** · Browse commands with `uv run orionis reactor` or use `uv run orionis reactor --lang es` for Spanish.
- **Inertia** · The Vue, React and Svelte recipes install `@orionis-framework/vite-plugin@latest`, check the frontend and start Orionis with Vite. The website itself uses its committed npm lockfile.
- **HTTP client** · Configure a `catalog` profile in `config/http_client.py` for an allowed HTTPS origin that accepts `QUERY`.
- **Database** · Run the ORM query inside an async function with a configured database. For the database queue, create its tables with `uv run orionis queue:migrate`.

</details>

## Static deployment

Build the static site, check its pages, assets and anchors, then preview the same files that GitHub Pages serves.

```bash
npm run build
npm run check:links
npm run preview
```

Open [the preview](http://127.0.0.1:4173/) and try a missing page to see the exported 404. To change the address, set `HOST` and `PORT` or run `npm run preview -- --host 127.0.0.1 --port 8080`. Run `npm run check:docs` to validate the exported site and all routes in [DocumentationPage](src/lib/site.ts) against the published English and Spanish sitemap entries, including guides behind inactive tabs. Run `npm run check:links:external` to check other external URLs too.

Pull requests targeting `master` run the build and checks with read-only permissions. Pushes and manual workflow runs on `master` also publish the verified export to GitHub Pages. Each localized home page and gallery includes its build commit in the `orionis:revision` meta tag when GitHub supplies `GITHUB_SHA`.

The [Pages workflow](.github/workflows/deploy-pages.yml) deploys only `out/`. Any static host can serve this directory without a Next.js server.

<details>
<summary><strong>Hosting, indexing and live data</strong></summary>

- **Domain** · The production build leaves `NEXT_PUBLIC_BASE_PATH` empty and copies [CNAME](public/CNAME) into the export. Configure GitHub Actions as the Pages source, the custom domain, DNS and HTTPS separately. For a project subpath, set `NEXT_PUBLIC_BASE_PATH` before building.
- **Search** · Keep [robots.txt](https://orionis-framework.com/robots.txt), [sitemap.xml](https://orionis-framework.com/sitemap.xml), `/en/` and `/es/` reachable over HTTPS. For a subpath deployment, serve [robots.txt](public/robots.txt) at the host root and update its sitemap URL. [Site metadata](src/lib/site.ts) defines canonical URLs, language alternatives and social previews.
- **Live data** · The [benchmarks](src/components/benchmark-section.tsx) load [published results](https://github.com/orionis-framework/framework/tree/1.x/benchmarks/results) with a [local snapshot](src/content/benchmark-summary.json) as a fallback. The [footer](src/components/project-stats.tsx) keeps its GitHub and PyPI links available if either API fails.

</details>

## Repositories

- **Core and starters** · [Framework](https://github.com/orionis-framework/framework) · [Installer](https://github.com/orionis-framework/installer) · [Application templates](https://github.com/orionis-framework/skeleton)
- **Client tools** · [Vite plugin](https://github.com/orionis-framework/plugin-vite) · [Realtime client](https://github.com/orionis-framework/realtime-client) · [MCP Inspector](https://github.com/orionis-framework/mcp-inspector)
- **Documentation and web** · [Guides](https://github.com/orionis-framework/docs) · [API reference](https://api.orionis-framework.com/) · [Cosmo artwork](design/cosmo/README.md)

## Contributing

Start with the [home page](src/components/home-page.tsx), [translations](src/i18n/messages/) or [feature descriptions](src/content/features.ts). Before opening a pull request against `master`, review both languages and run the Pages checks.

```bash
npm audit --audit-level=low
npm run typecheck
npm run format:check
npm run lint
npm test
npm run test:links
npm run build
npm run check:docs
```

<details>
<summary><strong>Dependency compatibility and third-party assets</strong></summary>

- **Node.js** · [The supported versions](package.json) are `^22.22.2 || ^24.15.0 || >=26.0.0`.
- **TypeScript** · TypeScript 7 supplies `tsc`. The TypeScript 6 compatibility package provides the API that Next.js and ESLint use.
- **ESLint** · [The lint configuration](eslint.config.mjs) loads the Next.js and React Hooks plugins directly. The `minimatch` override requires `^11.0.3` for GHSA-g3hv-75wg-m249. Keep the CommonJS entry for `eslint-plugin-import-x` and leave `no-internal-modules` disabled until the plugin supports minimatch 11 without `makeRe`.
- **Native binaries** · [package.json](package.json) disables install scripts for `@parcel/watcher`, `@swc/core` and `unrs-resolver`. Supported platforms use their packaged binaries.
- **Dependabot** · If an alert refers to an old version or a removed manifest, compare it with [package.json](package.json) and [package-lock.json](package-lock.json) on `master`. Check the [dependency graph](https://github.com/orionis-framework/web/network/dependencies) and follow [GitHub’s troubleshooting guide](https://docs.github.com/en/code-security/reference/supply-chain-security/troubleshoot-dependabot/dependency-graph-errors#my-dependencies-dont-look-right-what-can-i-do) to refresh the alerts.
- **Assets** · The site bundles [Titillium Web and JetBrains Mono](src/app/fonts/) locally. The export includes their [OFL licenses](public/licenses/) and the [Granian BSD-3-Clause notice](public/licenses/granian-BSD-3-Clause.txt).

</details>

<a href="https://orionis-framework.com/en/cosmo/"><img align="right" width="78" src="public/images/cosmo/cosmo-wave.webp" alt="Meet Cosmo, the Orionis mascot" /></a>

Share an idea in [Discussions](https://github.com/orgs/orionis-framework/discussions) or [report a website issue](https://github.com/orionis-framework/web/issues) with the page URL, language, browser and steps to reproduce it.

[Contribution guide](https://docs.orionis-framework.com/en/contribute/guide/) · [Guía de contribución](https://docs.orionis-framework.com/es/contribute/guide/) · [Sponsor Orionis](https://github.com/sponsors/rmunate)

---

<p align="center">
  Maintained by <a href="https://github.com/rmunate">Raúl Mauricio Uñate Castro</a> and the <a href="https://github.com/orionis-framework">Orionis team</a><br />
  Released under the <a href="LICENSE">MIT license</a>.
</p>

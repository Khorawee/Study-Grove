# Dependency review

Reviewed 4 December 2026. The application installs no npm packages or browser SDKs. The portable build uses JavaScript modules, Canvas 2D projection of procedural 3D meshes, CSS, local storage, and Web Locks.

| Component | Observed version or source | License and maintenance |
|---|---|---|
| Node.js | 24.16.0 in the test environment | MIT project with notices for bundled components. The 24.x release line is maintained. The installed build predates security fixes, including dependency updates affecting SQLite and the HTTP parser. November security releases include 24.22.3. Review the current advisory and LTS download before deploying. |
| SQLite | 3.53.0 bundled in the installed Node executable | Public domain. Accessed through Node's bundled SQLite module. No extension loading or external SQLite binary is configured. |
| Edge | Installed Windows application used for browser acceptance | Vendor-maintained browser. Invoked in test profiles without installing software. |
| Open-Meteo | Optional HTTPS forecast API | Forecast data requires CC BY 4.0 attribution. No SDK, API credential, or location permission is used. |

- [Official Node.js release schedule](https://nodejs.org/en/about/previous-releases)
- [November 2026 Node.js security releases](https://nodejs.org/en/blog/vulnerability/november-2026-security-releases)
- [Node.js license and bundled notices](https://github.com/nodejs/node/blob/v24.x/LICENSE)
- [Open-Meteo](https://open-meteo.com/)

A full component inventory and public deployment review remain open.

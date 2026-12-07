# Local security verification

## Verified

- HTTP integration covers origin and content type policy, exact host checking, cookie attributes, a restrictive framing directive, private server files, and guest separation.
- Database tests cover record ownership, task-reference ownership, stale revisions, single issuance of rewards, transaction rollback and duplicate backup import.
- Browser verification confirms that snippet markup is shown literally and edits produce a stored revision in the portable workspace.
- Source-file import limits size and accepts a declared extension allowlist and UTF-8 text. Imported text stays inert. No package manager installation was required.

## Open

- Browser-to-server traffic over TCP was unavailable in this sandbox.
- The installed Node.js version predates later 24.x security fixes. See [DEPENDENCIES.md](DEPENDENCIES.md).
- Cloud authorization, transport security, service configuration, deployment monitoring, and a production component inventory require a separate pass.
- Local storage and database data are available to users who can read the underlying browser or OS profile. Exported JSON is private data.

## Local changes

HTTP coverage checks that the service worker releases a cache manifest for public assets only and never includes private API endpoints, backend source, or database files. Forecast requests omit credentials and use a fixed Open-Meteo endpoint. Linked quest metadata is validated and lookup stays within the current SQLite workspace. Automated tests cover cross-workspace task-link rejection and duplicate quest rewards.


Archive metadata validates URL schemes and rejects embedded credentials. Browser acceptance tests cover literal HTML and untrusted Markdown links in previews. SQLite checks secret room XP within the current guest workspace and uses the inventory key to deduplicate collectibles.

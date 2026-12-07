# Study Grove

Study Grove is a single-computer Windows learning workspace with a planner, focus timer, learning and career records, and interactive library scenes. The full product contract is [MASTER_SPEC.md](MASTER_SPEC.md). See [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md) for tested behavior and remaining work.

## Project origin and AI use

I came up with the original idea for Study Grove and planned the system, including its features and how they work together. I used AI tools to implement that plan, including generating and refining the code.

## Run

Use a maintained, patched Node.js 24 LTS release. This project has zero npm dependencies.

```powershell
npm start
```

Open [Study Grove](http://127.0.0.1:4173/) in your browser. The server binds loopback and opens a private workspace without an account. On Windows the database defaults to `%LOCALAPPDATA%\StudyGrove\grove.sqlite`. Set `GROVE_DATA_DIR` to a private directory to use a different database, or `PORT` to change the port. Keep the host and port consistent to retain the browser's guest cookie.

## Use offline

```powershell
npm run build
```

Open `dist/Study-Grove.html` in Edge or Chrome. It contains the app and its artwork. It saves to browser local storage under a separate device workspace. Browser profile settings and file URLs can affect persistence. Export records before replacing your profile or moving the file. Store personal records in a private profile.

## Verify

```powershell
npm run check
npm test
npm run build
& .\tests\browser-windows.ps1
```

The browser checks use a disposable Edge profile. Screenshot evidence is in `docs/testing/`.

## Source

| Location | Purpose |
|---|---|
| `frontend/public/features/` | Planner, focus, records, career, and other feature views and rules |
| `frontend/public/scenes/` | Geometry, view projection, interactions, and atlas |
| `frontend/public/offline/` | Portable browser persistence |
| `backend/` | Loopback HTTP service and SQLite repository |
| `database/migrations/` | SQLite schema and ordered updates |
| `tests/` | Domain, database, HTTP, and browser checks |

Settings can export a JSON copy of record data and merge the supported records into another workspace. A JSON export also includes ledger and timer snapshots for inspection. The record importer does not reconstruct history, balances, or active sessions. For a complete local server backup, stop the server, then copy the entire data directory to a private location. Preserve the browser profile and guest cookie needed to open the saved workspace.

### Academic planning, quests, and archive links

Open **Master's & Scholarship** for the GPA plan, projected course grades, exam results and application document checklist. Confirm GPA-bearing credits using your transcript. Planned courses count toward the projection separately from the transcript inputs. Use **Daily Quests** to track completion of a selected task or minutes from finished Focus Sessions. Claim the reward from the quest after reaching its target.

Use **Knowledge Graph** to follow links in your notes and project records. Write a unique existing title between two pairs of square brackets to create a link. Related records and backlinks appear when you select a node.

### Installable workspace

The served application provides an app manifest and a service worker that caches public app files. In a browser that offers installation, use its install command after opening the served app online. **Open device workspace** in Settings opens a browser-stored workspace for offline work. Transfer records explicitly using Settings and a JSON backup. The device workspace and SQLite maintain independent records and timelines. Restart the server after changing source files so the service worker can detect a new app version. The browser activates a waiting version after its old application windows close.

In **Knowledge Archive**, expand **Organize snippet** for tags, category, source links, and a nested folder path. Folder filters include child folders. Markdown snippets have a preview in their detail panel. Source comparison highlights changed lines.

In **Master's & Scholarship**, review application deadlines in the timeline and estimate costs in Funding items. The funding summary reports each currency separately. University Globe shows a campus marker after you save both coordinates, an HTTPS source, and a verification date.

Open **Secret Library** from the sidebar or library bookshelf to visit unlocked rooms. Collectibles appear in **Collection**. Companion names, the cat's coat, animation, and scene discoveries are adjustable in Settings.

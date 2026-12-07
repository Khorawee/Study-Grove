# Development status

Updated 4 December 2026 (Bangkok). The current milestone is a working local application. [FEATURE_MATRIX.md](FEATURE_MATRIX.md) tracks the full 123-section specification.

## Working local workflows

| Feature | Working behavior |
|---|---|
| Home and navigation | Reference-inspired dashboard, local clock, season choice, task summary, quests, deadline countdown, and workspace search |
| Planner and desk calendar | Six views, text and completion filters, time blocks, independent scheduled and due dates, estimated and actual minutes, categories, subtasks, day jump, and shared records |
| Task recurrence | Completing a daily, weekly, or monthly task creates the next occurrence once and clears actual time and completed subtasks for that occurrence |
| Smart planner | Fits open tasks into an available time budget by deadline and priority, using estimates and five-minute breaks. The displayed plan can be saved to the journal |
| Focus | Timestamp-based countdowns, stopwatch, pause and resume, break skip, task linking, history, and persistence after reopen |
| Code Vault | UTF-8 source import and export, language filtering, copy, version history, side-by-side comparison, and a credential-pattern cue before saving |
| Learning and career | Ten book templates, skill milestones, project records, structured internship applications with table and board views, calendar-linked interviews, STAR templates, 27 university targets, GPA projection, and flashcard review scheduling |
| World | Rotatable library and garden, seven named chapters, low-poly dog, cat and bird interactions, room placement, clickable props, a globe with regional markers, and synthesized ambience |
| Rewards and analytics | Transactional XP and coin ledger, shop and inventory, study time by date range, a 42-day activity grid, current and longest streaks |
| Weather | Opt-in Bangkok weather through Open-Meteo with timeout, in-session caching, attribution and unavailable state |
| Local data | SQLite guest workspace plus a separate portable browser mode. Settings can export record data and merge supported records |

## Verification and build

| Check | Result |
|---|---|
| Syntax and relative imports | 37 JavaScript modules passed `npm run check` |
| Automated domain, database and HTTP suite | 21 tests passed through `npm test` |
| Application build | `npm run build` produced `dist/Study-Grove.html` |
| Browser acceptance | Installed Edge rendered the portable build. Checked task creation with time block, planner, calendar, timer and linked task, companion controls, all 27 university listings, snippet save, literal text rendering, version history and internship table and board views |
| Browser persistence | Task and running timer persisted after closing and reopening Edge in the same test profile |
| Visual evidence | Browser captures at 1920, 1440, 1280, 768 and 390 pixels wide, plus the library scene, under `docs/testing/` |
| SQLite-backed browser over TCP | The executor could start the loopback server, but the sandbox blocked the browser from reaching its TCP endpoint. HTTP tests used Windows named pipes. The served browser flow remains unverified |
| External weather service | Parser and failure handling are implemented. The live forecast request was outside the verified browser run |
| Release and performance | Desktop performance, formal accessibility review, and complete visual regression remain pending |

## Outstanding work

- Direct planner reordering, repeatable quest cycles, and advanced recurring calendar rules.
- Curated verified campus coordinates, interview history analysis, richer Markdown support, and archive attachments.
- Production scene materials, richer procedural idle behaviors, and sound layers.
- Full history restore, desktop PWA installation, and end-to-end SQLite verification through the served browser. The portable build is available for offline use today.
- Runtime replacement and release review. The installed Node.js 24.16.0 is suitable for reproducing these isolated tests and predates published fixes. Use a current patched Node.js 24 LTS release for running the service outside this test environment.

Full acceptance of MASTER_SPEC.md is still open. The latest feature coverage is recorded below and in FEATURE_MATRIX.md.

Calendar rescheduling implemented for dated tasks. The date picker supports moves across months. Undo is available during the current page session. The current portable Edge scenario verifies the date picker and undo. Native drag interaction remains open.

## Local feature development

- Academic records now store transcript inputs, what-if courses, exam dates and scores, and the enrollment document checklist. Forecasted GPA separates grade points, GPA-bearing credits, and degree credits.
- Quest progress reads a linked task or completed focus minutes. The SQLite transaction rejects early completion and deduplicates reward events. The record import remaps linked tasks within the backup.
- Knowledge Graph follows named record links, shows backlinks, and supports a list and focused graph view with filtering.
- The 3D library applies the clock or selected lighting mode, season, weather visuals, particle density, and environment quality. Monthly events have a scene decoration, optional quest, and sound preset. The weather city is selectable and actual forecasts are opt-in.
- The served app includes an install manifest and versioned service worker. Its cache contains public app assets. SQLite remains the main workspace, with a separate explicitly selected browser workspace available for offline work.

No runtime packages were installed. The latest local verification passed syntax and import checks for 50 modules, 25 automated tests, and the portable build. HTTP tests cover guest isolation, origin validation, and the service worker asset allowlist. Loopback server startup was observed. The executor denied connections to its TCP port. Browser-level PWA installation, live forecast retrieval, and SQLite through the served browser remain open.

Edge verified creating and moving an internship application, GPA course planning, exam entry, the application checklist, opening graph links and backlinks, moving a task between months and undoing it, quest eligibility from task completion, and custom analytics date validation. The browser suite used an isolated profile and a disposable portable build. Analytics now exports daily totals and counts as CSV and displays study time by session type.

## Archive, admissions, and world update

- SQLite migration 004 adds snippet properties separately from the raw source. The browser workspace and record merge preserve the same properties. A metadata-only edit does not create a source revision.
- Code Vault includes nested folder filters, tags, categories, favorites, project and source links, basic token highlighting, line-level diffs, and a Markdown preview rendered through text and DOM nodes.
- The admissions workspace adds program and scholarship forms, research milestones, a date-filtered timeline, and funding totals by currency. Campus markers require user-entered coordinates, source, and a verification date. Catalog entries start without verified admissions facts.
- Secret Library opens six procedural rooms with different objects and a reduced-motion-aware entrance. SQLite and the device store check room XP and record each collectible once. Monthly quests also award event-specific collectibles.
- Companions have action menus, named profiles, sustained or temporary poses, cooldowns, and scene discoveries. Scene discoveries can be disabled in Settings. The environment and animal assets remain procedural.

Verification for this update passed syntax and import checks on 63 JavaScript modules, all 33 automated domain, SQLite and HTTP tests, and the portable build. Edge verified nested folder filtering, safe Markdown rendering, a saved degree deadline and funding total, the workshop cat and letter, secret room routing and unlocks, and collectible persistence after browser restart. Captures include docs/testing/secret-rare-books.png and docs/testing/admissions.png. The loopback server started in a temporary database directory, but this workspace could not connect to its TCP port. No packages were added.

## Desktop release scope

The current release targets a single Windows computer. SQLite and the loopback server provide the main workspace, with no account setup. Mobile acceptance, cloud accounts and synchronization, and skeletal animal rigs are outside this desktop release. Companion interactions use the existing procedural models. The remaining release checks include opening the served workspace in desktop Edge or Chrome, saving and reopening a SQLite record after a server restart, and installing and opening the PWA.

## Personal AI Roadmap

Added a six-phase AI Roadmap under Study with a shortcut in Learning Library. Each phase shows the requested month range, skills and Mini Project. Its project button opens the existing project editor with an editable title and notes.

Passed syntax and import checks for 64 modules, all 33 automated tests, the portable build and the Edge browser suite. Edge opened the roadmap from Learning Library, displayed six phases, and saved the Matrix Calculator template to Project Workshop. The roadmap layout was inspected at 1440 pixels wide.

The backend HTTP integration check over its test named pipe confirmed that the application serves the Roadmap source, registered route, navigation, and all six phases. A test project saved through the workspace API was read back from SQLite after restarting the server.

The AI Intensive Roadmap now covers four months and 16 weeks on the existing AI Roadmap route. It includes nine editable Project Workshop templates, the optional Rust study time in month three, and the final Mini Language Model benchmark. The roadmap data lives in `frontend/public/features/ai-roadmap-data.js`.

Passed 65 module syntax and import checks, all 33 automated tests, the portable build, and the Edge browser suite. Edge confirmed the 16 weeks appear in order, opened the final project brief, and saved Matrix Calculator to Project Workshop. The desktop layout was inspected at 1440 px.

The revised plan reserves eight flexible buffer days after accounting for the 112 days in the 16 study weeks. It emphasizes implementing Linear Regression and KNN, then extending a Mini Transformer into a Mini Language Model. The final benchmark changes one variable and records parameter count, inference time, and validation loss.

The first two weeks each offer an editable Daily Planner task with five exercise criteria saved as subtasks. The updated build passed 65 module checks and 33 automated tests. Edge verified that the Week 2 checklist saved to the planner and retained its checked subtask when reopened.

## Workspace motion

The desktop workspace now reveals sections as they enter view, staggers visible content on navigation, and gives the dashboard hero a subtle scroll parallax effect. A gold and burgundy progress line reflects the current scroll position. Navigation selection, buttons, quick links, dialogs, and notices have motion feedback. The workspace respects both the system reduced-motion preference and the app's Reduced setting.

Verified 66 module syntax and import checks, 33 automated tests, and the portable build. The Edge acceptance scenario checks scroll progress, the active navigation animation, the scroll position after navigation, and the task dialog animation.

## Cinematic dashboard entrance

The dashboard now uses a short scroll-linked library scene. The hero stays at the top while the artwork pushes in toward the window and the foreground copy drifts upward. Mouse position changes the light and camera offset, and the library button follows nearby pointer movement. Go to dashboard moves focus to the overview and skips the scene. Reduced Motion removes the sticky sequence, camera effects, and pointer tracking.

The Edge acceptance scenario verifies the sticky hero position, interpolated scroll progress, mouse-reactive lighting, and existing navigation and dialog motion. The 66-module check, 33 automated tests, and portable build passed.

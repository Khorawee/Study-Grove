# Decisions
The first runnable release uses platform JavaScript modules, native CSS 3D and a local Node HTTP service with bundled SQLite. No third-party build or runtime packages are needed. Local guest workspaces are isolated by an opaque HttpOnly browser cookie. Localhost is a development boundary. A public service requires managed identity, TLS, a supported patched runtime and independent authorization testing.

Original artwork provides the dashboard atmosphere. Scene geometry is separate from the dashboard and has keyboard-accessible controls. Private files are outside the served asset directory.

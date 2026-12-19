# DevTrack

**Plan projects. Track issues. Ship better software.**

Project owner: Vipin Choudhary

DevTrack is a developer workspace for organizing projects and tracking bugs, features and tasks. It brings project progress, issue priorities and recent activity into one responsive interface.

![DevTrack workspace overview](docs/overview.png)

## What it does

- Create, edit, archive and delete projects.
- Create, edit, move and delete issues with project-specific identifiers.
- Track issues through Open, In Progress, In Review and Resolved.
- Set issue type and priority, search titles, filter by project, status or priority, and sort by priority or creation date.
- View live workspace totals and per-project completion from MongoDB.
- Use the workspace on desktop or mobile with loading, empty, error and confirmation states.

[View the mobile workspace screenshot](docs/mobile.png)

## Stack

React, Vite, React Router, Axios, Lucide and CSS power the interface. Node.js and Express serve the REST API. Mongoose connects the API to MongoDB. Tests use Node's test runner, Supertest, an isolated MongoDB instance, Vitest and Testing Library.

## Architecture

```mermaid
flowchart LR
  A[React frontend] -->|HTTP / REST| B[Express + Node.js]
  B -->|Mongoose| C[(MongoDB)]
```

```text
client/
  src/
    components/       Shared layout, editor, cards and visual elements
    pages/            Overview, projects and issues
    api.js            HTTP client and shared display helpers
    workspace.jsx     Workspace data and refresh state
    styles.css        Responsive design
server/
  src/
    app.js            REST routes and response handling
    models.js         Project and issue schemas
    server.js         Database connection and HTTP server
    seed.js           Optional sample workspace
  scripts/
    dev.js            Local development launcher
  test/               API integration tests
docs/                 Screenshots
```

A project contains a name, description, color, lifecycle status and unique key. Each issue references a project and has a project-specific number, title, description, type, status and priority. Project completion is calculated from resolved issues. Deleting a project also deletes its issues.

## Local setup

Requirements are Node.js 20.19+ on the Node 20 line, or Node.js 22.12+ on a supported newer line, and npm. The development launcher starts a local MongoDB instance when using the default connection. The default database is `mongodb://127.0.0.1:27017/devtrack`.

```bash
npm ci
cp .env.example .env
# Edit MONGODB_URI in .env if your MongoDB is elsewhere.
npm run dev
```

In a second terminal, optionally add sample projects and issues.

```bash
npm run seed
```

Open **http://localhost:5173**. On first launch, the local database launcher may download a MongoDB binary. Local data is stored in `.cache/mongodb`. Press Ctrl+C to stop the development launcher. If you configure a different MONGODB_URI, start that database separately. The API listens on port **5055** by default. The Vite development server forwards `/api` to it. Seeding is optional and skips the operation if projects already exist. Without seed data, create a project from the sidebar or Projects page first.

| Variable | Default | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/devtrack` | MongoDB connection |
| `PORT` | `5055` | API port and development proxy target |
| `CLIENT_URL` | `http://localhost:5173` | Browser origin for the API |
| `NODE_ENV` | development | Set to `production` to serve the built client |
| `VITE_API_URL` | `/api` | Optional client API base URL at build time |

The root `.env` is read by the server and Vite. Keep your local configuration out of Git.

## Tests and build

```bash
npm test
npm run build
```

See [TESTING.md](TESTING.md) for results and test requirements. The API tests start an isolated temporary MongoDB process. The first run may download a MongoDB binary. Alternatively, set `TEST_MONGODB_URI` to a MongoDB instance that permits creating and dropping a temporary test database.

## API overview

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API and database connection state |
| GET, POST | `/api/projects` | List or create projects |
| GET, PUT, DELETE | `/api/projects/:id` | Read, update or delete a project |
| GET, POST | `/api/issues` | List or create issues |
| GET, PUT, DELETE | `/api/issues/:id` | Read, update or delete an issue |
| GET | `/api/dashboard` | Workspace totals, projects and recent issues |

Issue listing accepts `q`, `project`, `status`, `priority`, `type` and `sort` (`created` or `priority`). Validation errors return a JSON `error` message with an appropriate HTTP status.

## Production build

```bash
npm run build
NODE_ENV=production npm start
```

The Node server serves the built React app and API on the configured port. For a hosting platform, use `npm ci && npm run build` as the build command and `npm start` as the start command. Configure `NODE_ENV=production`, `MONGODB_URI`, `PORT` and `CLIENT_URL` for the hosted environment. The client and API can also be hosted separately with `VITE_API_URL` set to the API's full `/api` URL before building.

## Code0 development experience

Code0 chat in VS Code was used for four reviews covering the Express API, MongoDB models, React data flow and API tests. Its test review suggested concurrent issue creation coverage, which was added and verified. The [activity log](CODE0_ACTIVITY_LOG.md) records the prompts, assistance, checks and outcomes.

## Scope and limitations

This version is a single shared workspace without account registration or individual user ownership. It is intended for a local assessment demonstration. It does not include real-time collaboration, notifications or deployment to a hosting provider. No external deployment link is available.

## Demo walkthrough

1. Open Overview and inspect the delivery percentage and project cards.
2. Create a project in Projects, then add an issue from its detail page.
3. Open the issue, change its status or priority, and save.
4. Search for it in Issues and verify that the dashboard reflects the update.
5. Delete the sample issue and project using the confirmation dialogs.

For a guided explanation of the implementation, see [Project guide](docs/PROJECT_GUIDE.md).

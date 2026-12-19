# Testing

## Automated checks

Run `npm test` from the repository root. The server suite uses Supertest against the Express app and a temporary MongoDB process. It verifies project and issue lifecycle operations, dashboard counts, filtering, invalid input, missing records and moving issues between projects. The client suite uses Vitest and Testing Library to verify issue indicators.

Run `npm run build` to check the production frontend build.

The integration suite uses `mongodb-memory-server-core`, which may download a MongoDB binary on first use. To use an existing instance instead, set `TEST_MONGODB_URI`. The suite creates and drops a temporary database named with the test process ID. Use a dedicated test instance.

## Results recorded during development

- `npm test` passed. Four API integration tests and one frontend test passed, including concurrent issue numbering.
- `npm run build` passed.
- A Chrome browser walkthrough passed for project creation, issue creation and status updates, deletion, issue search and mobile navigation. No page errors were observed.
- The screenshots in `docs/` were captured from the running application using sample data stored in MongoDB.

## Manual verification

Start MongoDB, run `npm run seed` and `npm run dev`. Open the workspace and follow the walkthrough in the README. Check the narrow-screen navigation and forms as well as the desktop layout.

## Limitations

The automated browser walkthrough was run locally. It is not part of the default test command. The frontend unit test covers the shared indicators rather than every page. The app uses one shared workspace and has no account workflows.

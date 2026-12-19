# Project guide

## How the app works

1. The React router selects the overview, projects or issues page. The workspace provider fetches dashboard data and shares it with the layout and pages.
2. The editor submits project and issue changes through the Axios client. After a successful change, the provider refreshes the workspace data.
3. Express routes validate inputs through the Mongoose schemas and read or write MongoDB documents. Errors are returned as JSON and shown in the editor or page.
4. Each issue references a project. A project counter allocates issue numbers. Moving an issue to a different project allocates a number in that project.
5. The dashboard aggregates issue statuses and priorities. Project completion is resolved issues divided by total issues.

## Useful files to read

- `server/src/models.js` defines the data fields and permitted values.
- `server/src/app.js` contains the API routes and dashboard aggregation.
- `client/src/workspace.jsx` manages shared data and refreshes.
- `client/src/components/Editor.jsx` handles the create, edit and delete forms.
- `client/src/pages/Overview.jsx` renders the dashboard from API data.
- `server/test/app.test.js` exercises the API against MongoDB.

## Demonstration sequence

Create a project, add a bug, mark it Resolved, and return to Overview. Explain how the API saves the issue and how the resolved count affects the progress bar. Use Issues to search for the bug and filter by priority. Finally, delete the demonstration project and observe that its issues are removed too.

## Tradeoffs

The app uses one shared workspace. User accounts and per-user ownership are outside this version. The project and issue lists are loaded without pagination, which is suitable for the small assessment dataset. Project deletion removes associated issues in a separate database operation.

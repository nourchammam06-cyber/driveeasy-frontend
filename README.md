# DriveEasy frontend (Angular 21)

Web interface for the DriveEasy backend. It calls **only the API Gateway** (`http://localhost:8080/api`). The interface is in French, like the backend's error messages.

## Prerequisites
Node.js 20.19+, 22.12+ or 24+ (check with `node -v`), and the backend running.

## Run
```
npm install
npm start
```
Open http://localhost:4200. Keep port 4200: the gateway's CORS rule allows only that origin.

Other commands: `npm run build` (production build in `dist/`), `npm test -- --watch=false` (unit tests).

## Screens
| Screen | Features |
|---|---|
| Tableau de bord | total and monthly revenue, occupancy, active and finished rentals, most rented vehicles |
| Véhicules | filters, create, edit, maintenance on/off, delete |
| Clients | search, create, edit, eligibility, loyalty category, delete |
| Locations | filters, pagination, price simulation, reservation, detail, departure, return, cancellation |

Business rules are enforced by the backend; its error messages are displayed on the page.

## Structure
```
src/app/
  core/     config.ts (gateway URL), models.ts, api.ts (HTTP services), utils.ts, notifications.ts
  pages/    dashboard, vehicules, clients, locations (one component each)
  app.ts    header, navigation, messages
  app.routes.ts  lazy-loaded routes
```

## Concepts to explain
Standalone components, signals for state, reactive forms, `HttpClient` services, lazy routes, `@if` / `@for` templates.

## Note
`.npmrc` sets `legacy-peer-deps=true` because npm 10 crashed while resolving the test runner's optional packages.

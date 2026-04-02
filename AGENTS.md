# QuickSphere AGENTS.md

## Project Overview

QuickSphere is a **local service booking platform** connecting customers with nearby service providers (plumbers, electricians, tutors, etc.). It's a monorepo with four sub-projects sharing a single backend API.

| Sub-project | Purpose | Tech Stack |
|---|---|---|
| `server/` | Backend REST API | Node.js, Express v5, MongoDB/Mongoose, JWT, Razorpay |
| `client/` | Customer mobile app | React Native (Expo SDK 53), React Navigation v7, Axios, Mapbox |
| `provider-app/` | Provider mobile app | React Native (Expo SDK 55 canary), React Navigation v7, Axios |
| `admin/` | Admin web portal | React 19, Vite 8, React Router v7, Axios |

---

## Architecture

```
Customer App ──┐
Provider App ──┼──> Express API (:5001) ──> MongoDB
Admin Panel ───┘                             └──> Razorpay (payments)
```

### Booking Lifecycle

```
Pending → Confirmed → Completed → Paid
                ↓
            Rejected (anytime before Paid)
```

---

## Coding Conventions

### General
- **No root package.json** — each sub-project manages dependencies independently
- **No workspaces** — sub-projects are isolated
- **No TypeScript** — all code is JavaScript/JSX
- **No automated tests** — testing is manual via Postman collections (`server/postman/`)

### Server (`server/`)
- **Module system:** CommonJS (`require`/`module.exports`)
- **Naming:** camelCase functions/variables, PascalCase models
- **Error handling:** try/catch in controllers, centralized error middleware in `app.js`
- **Response format:** `{ error: "message" }` for errors, structured JSON for success
- **No linter/formatter configured**

### Client & Provider Apps (`client/`, `provider-app/`)
- **Module system:** ES Modules (`import`/`export`)
- **File naming:** PascalCase for components/screens (e.g., `HomeScreen.js`)
- **Provider files:** PascalCase with `Provider` prefix (e.g., `ProviderBookingsScreen.js`)
- **API base URL:** `https://quicksphere-api.onrender.com` (hardcoded in `src/api/api.js`)
- **No linter/formatter configured**

### Admin (`admin/`)
- **Module system:** ES Modules (`"type": "module"`)
- **File extensions:** `.jsx` for React components, `.js` for utilities
- **Linting:** ESLint v9 flat config (only sub-project with linting)
  - Run: `npm run lint`
  - Rules: React Hooks, React Refresh, no-unused-vars (allows uppercase/underscore vars)
- **No Prettier configured**

---

## Key Patterns

### Authentication Flow
- JWT-based auth with `Authorization: Bearer <token>` header
- Token stored in `@react-native-async-storage/async-storage` (mobile) or memory (admin)
- Role-based access: `customer`, `provider`, `admin`
- Middleware: `requireAuth` + `requireRole` on protected routes

### API Structure
- All routes prefixed with `/api/`
- Controllers handle business logic, routes handle routing, models handle data
- Axios instances configured per app with `setAuthToken` helper

### State Management
- React Context for auth state (`AuthContext.js` in each mobile app)
- No global state library (Redux, Zustand, etc.)
- Component-level state with `useState`/`useEffect`

### Payment Flow (Razorpay)
1. `POST /api/bookings/:id/pay/create-order` — creates Razorpay order
2. App opens Razorpay checkout UI
3. `POST /api/bookings/:id/pay/verify` — verifies signature, updates booking to `Paid`

---

## Commands

### Server
```bash
cd server
npm install
npm run dev        # nodemon (development)
npm run seed       # seed database
```

### Client App
```bash
cd client
npm install
npm start          # expo start
npm run web        # web preview (Razorpay won't work on web)
```

### Provider App
```bash
cd provider-app
npm install
npm start          # expo start
```

### Admin Panel
```bash
cd admin
npm install
npm run dev        # vite dev server
npm run lint       # eslint
npm run build      # production build
```

---

## Important Files

| File | Purpose |
|---|---|
| `server/src/app.js` | Express app factory, middleware wiring |
| `server/src/models/Booking.js` | Booking schema with Razorpay fields + timeline |
| `server/src/controllers/paymentsController.js` | Razorpay order creation + signature verification |
| `client/src/screens/BookingDetailScreen.js` | Customer booking + payment UI |
| `provider-app/src/screens/ProviderBookingDetailScreen.js` | Provider accept/reject/complete UI |
| `admin/src/pages/Dashboard.jsx` | Admin analytics + provider approval |

---

## Environment Variables

### Server (`.env`)
- `PORT` — server port (default: 5001)
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — JWT signing secret
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` — Razorpay credentials
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — admin account

### Client (`app.json`)
- `MAPBOX_TOKEN` — injected via environment variable

---

## Notes

- **Deployed backend:** `https://quicksphere-api.onrender.com`
- **No shared code** between client and provider-app despite structural similarities
- **React versions differ:** client (19.0.0), provider-app (19.2.0), admin (19.2.4)
- **Provider app uses canary Expo SDK** (55.0.10-canary) — may have stability issues
- **Razorpay web checkout not supported** — test on mobile/device builds

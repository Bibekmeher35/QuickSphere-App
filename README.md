---
name: qs-mvp
overview: "Scaffold a customer-only MVP: Expo React Native app + Express/MongoDB backend with JWT auth, service/provider discovery, booking lifecycle, and Razorpay payments (FCM mocked via in-app status)."
todos:
  - id: decide-mvp-repo-structure
    content: Create initial `client/` + `server/` directories and standardize `.env.example` + README (after plan approval).
    status: completed
  - id: server-auth-and-models
    content: Implement `User` auth (bcrypt + JWT) and Mongoose models (`Service`, `Provider`, `Booking`, `Review`).
    status: completed
  - id: server-discovery-and-bookings
    content: Implement provider discovery filtering by `category/skills + locationText + scheduledAt`, plus booking creation and auto status progression.
    status: completed
  - id: server-razorpay-create-verify
    content: Integrate Razorpay create-order + verify-payment HMAC, then update booking to `Paid`.
    status: completed
  - id: client-mvp-ui
    content: Build Expo customer UI (auth, browse, book, booking detail, payment, history, review).
    status: completed
  - id: client-razorpay-flow
    content: Wire Razorpay checkout to backend order creation and payment verification endpoints.
    status: completed
  - id: mvp-testing-checklist
    content: Manual + Postman testing for end-to-end flow and edge cases (already paid, wrong status, missing signature).
    status: completed
isProject: false
---

# Local Service Booking App (Customer-Only MVP) Plan

## MVP scope (based on your picks)

- Customer app (React Native via Expo) to:
  - register/login
  - browse services by category
  - enter `location` (text like `XYZ College`)
  - choose a time slot
  - view available providers and create a booking
  - track booking lifecycle and pay via Razorpay
  - submit rating/review after payment
- Backend (Node.js + Express + MongoDB) to:
  - provide services/providers listing
  - manage bookings with lifecycle `Pending -> Confirmed -> Completed -> Paid`
  - create Razorpay orders and verify payment signature
- No provider/admin UI in MVP.
- Push notifications: skip real FCM; represent updates as in-app status changes.

## Architecture overview

```mermaid
flowchart LR
  Customer[Customer App] -->|HTTP (JWT)| API[Express API]
  API -->|Query providers| DB[(MongoDB)]
  API --> ProvidersList[Providers matching service+location+slot]
  Customer -->|POST /bookings| API
  API --> BookingLifecycle[Auto status: Pending -> Confirmed -> Completed]
  Customer -->|Create Razorpay order| API
  API --> Razorpay[Razorpay]
  Razorpay -->|payment id| Customer
  Customer -->|Verify payment| API
  API --> DB
  Customer -->|POST review| API
  API --> DB
```



## Proposed repo structure (under your existing git repo)

- `client/` (Expo React Native)
- `server/` (Express API)
- `README.md` (run instructions)

## Backend design

### Data models (MongoDB/Mongoose)

- `User`
  - `email` (unique), `passwordHash`, `name`, `role='customer'`
- `Service`
  - `name`, `category`, `basePrice`
- `Provider` (seeded; no provider app in MVP)
  - `name`, `skills` (categories), `locationText`, `ratingAvg`, `ratingCount`
  - `availableSlots` (simple array of ISO timestamps or time-slot strings; MVP-friendly)
- `Booking`
  - `userId`, `providerId`, `serviceId`
  - `status`, `scheduledAt`
  - `price`
  - `razorpay: { orderId, paymentId, signature }`
- `Review`
  - `bookingId`, `rating`, `comment`

### API endpoints (Express)

- Auth
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `GET /api/me`
- Discovery
  - `GET /api/services?category=`
  - `GET /api/providers?serviceId=&location=&scheduledAt=`
- Booking
  - `POST /api/bookings` (creates booking as `Pending`; triggers auto progression)
  - `GET /api/bookings/me`
  - `GET /api/bookings/:id`
- Payments (Razorpay, real)
  - `POST /api/bookings/:id/pay/create-order`
  - `POST /api/bookings/:id/pay/verify`
- Reviews
  - `POST /api/reviews`

### Auto booking progression

- On booking creation:
  - set `Pending`
  - set `Confirmed` immediately (or after a short delay)
  - set `Completed` immediately (or after a short delay)
- Payment allowed only when `Completed` and not yet `Paid`.

### Razorpay verification (essential logic)

- Backend verifies `razorpay_signature` using HMAC SHA256.
- Implementation in `server/src/services/razorpay.ts` should follow Razorpay docs:
  - `generatedSignature = HMAC_SHA256(order_id + '|' + payment_id, RAZORPAY_KEY_SECRET)`

## Frontend design (Expo)

### Screens (MVP)

- `AuthScreen` (register/login)
- `CategoryScreen` (list categories)
- `ServiceListScreen` (services for category)
- `BookServiceScreen` (choose `locationText` + `scheduledAt`)
- `ProviderListScreen` (providers returned from backend)
- `BookingDetailScreen` (status timeline + payment CTA)
- `BookingHistoryScreen` (list bookings)
- `ReviewScreen` (rating/comment after Paid)

### Payment integration

- Use Razorpay SDK for React Native.
- Flow:
  1. Call `POST /api/bookings/:id/pay/create-order`
  2. Open Razorpay checkout
  3. On success, call `POST /api/bookings/:id/pay/verify`
  4. Refresh booking status

### Notifications

- Since FCM is out of MVP, show status updates in `BookingDetailScreen` only.

## Implementation plan (what I will do after you confirm)

1. Scaffold `server/`
  - create Express app, Mongo connection, JWT middleware
  - add Mongoose models + seed script for `Service`/`Provider`
  - implement auth + discovery + booking + Razorpay create/verify endpoints
2. Scaffold `client/`
  - Expo app + React Navigation
  - Auth context (token storage)
  - implement screens and Axios API client
  - integrate Razorpay checkout and verify payment
3. Local testing
  - Postman tests for each backend endpoint
  - manual end-to-end test: register -> browse -> book -> pay -> review
4. Deployment-ready configs (later)
  - `.env.example` + README run commands

## Key risks to validate early

- Razorpay SDK compatibility with Expo workflow (may require EAS dev build rather than Expo Go).
- Availability model (simple seed-based slots) must match UI input format.


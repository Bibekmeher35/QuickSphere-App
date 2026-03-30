# QuickSphere Project Documentation

This document explains the QuickSphere project in plain language for beginners.
It covers what the app does, how customers/providers/admins use it, and how the backend processes bookings and payments.

---

## 1) What QuickSphere is

QuickSphere is an app where:

1. Customers can book local services from nearby providers.
2. Providers can accept jobs and manage their earnings.
3. Admin can approve providers and view platform analytics.

The apps are connected by a single backend server that stores data in MongoDB and uses Razorpay for online payments.

---

## 2) Who uses the system

### Customer (Mobile app)
Main actions:
- Browse categories (example: plumbing, electrical)
- Find providers based on service category and text location
- Create a booking
- Pay using Razorpay
- Leave a review after payment

Key files:
- Customer app navigation: [`client/src/navigation/RootNavigator.js`](client/src/navigation/RootNavigator.js)
- Booking details + payment: [`client/src/screens/BookingDetailScreen.js`](client/src/screens/BookingDetailScreen.js)

### Provider (Mobile app)
Main actions:
- Register/login as a provider
- View incoming jobs
- Accept or reject jobs
- (Recommended) Wait for customer payment
- View earnings and account/profile settings

Key files:
- Provider navigation: [`provider-app/src/navigation/RootNavigator.js`](provider-app/src/navigation/RootNavigator.js)
- Provider bookings list: [`provider-app/src/screens/ProviderBookingsScreen.js`](provider-app/src/screens/ProviderBookingsScreen.js)
- Earnings: [`provider-app/src/screens/EarningsScreen.js`](provider-app/src/screens/EarningsScreen.js)
- Provider profile and sign out: [`provider-app/src/screens/ProfileScreen.js`](provider-app/src/screens/ProfileScreen.js)

### Admin (Web app)
Main actions:
- Sign in
- Approve new providers
- View all bookings
- View revenue and platform analytics

Key files:
- Admin login: [`admin/src/pages/Login.jsx`](admin/src/pages/Login.jsx)
- Admin dashboard: [`admin/src/pages/Dashboard.jsx`](admin/src/pages/Dashboard.jsx)

---

## 3) How the apps work together (big picture)

Think of it like this:

- The apps (customer/provider/admin) send requests to the backend.
- The backend:
  - Checks who the user is (authentication) and what they are allowed to do (authorization).
  - Reads/writes data in MongoDB.
  - Creates Razorpay orders and verifies payment signatures.
- Razorpay confirms payment, and the backend updates the booking status accordingly.

Diagram:

```mermaid
flowchart LR
  CustomerApp[Customer App] -->|HTTP requests| BackendAPI[Express API]
  ProviderApp[Provider App] -->|HTTP requests| BackendAPI
  AdminPanel[Admin Web] -->|HTTP requests| BackendAPI
  BackendAPI --> MongoDB[(MongoDB)]
  BackendAPI --> Razorpay[Razorpay]
```

---

## 4) Booking lifecycle (statuses) in simple words

Each booking goes through statuses. In this codebase, the main customer-visible statuses are:

1. `Pending`
2. `Confirmed`
3. `Paid`
4. `Rejected`

The provider can also mark `Completed`, but the current payment rules require the booking to be active before verifying payment (so providers should typically wait for customer payment before completing in the UI).

Timeline idea:
- When booking is created, it starts as `Pending`
- When provider accepts, it becomes `Confirmed`
- When customer payment is verified, it becomes `Paid`

Diagram:

```mermaid
flowchart TD
  Pending[Pending] --> Confirmed[Confirmed]
  Confirmed --> Paid[Paid]
  Pending --> Rejected[Rejected]
  Confirmed --> Rejected
```

---

## 5) Customer app: step-by-step walkthrough

### 5.1 Sign in / register
The customer signs in or creates an account.

What happens:
- The app calls the backend to create or verify a user.
- The backend returns a token (JWT).
- The app stores that token for future requests.

Key file:
- [`client/src/screens/AuthScreen.js`](client/src/screens/AuthScreen.js)

### 5.2 Choose a category
Customers select a service category.

What happens:
- The app fetches categories from `GET /api/services`.
- The selected category is used to show relevant providers.

Key file:
- [`client/src/screens/CategoryScreen.js`](client/src/screens/CategoryScreen.js)

### 5.3 Book a service (location + time slot)
Customers pick:
- Location (text)
- Preferred time slot
- Optional notes

What happens:
- The app creates a "booking request" by navigating to the providers list.
- It then lets the customer select a specific provider.

Key file:
- [`client/src/screens/BookServiceScreen.js`](client/src/screens/BookServiceScreen.js)

### 5.4 Select a provider and create booking
Customers see a list of providers and tap one.

What happens:
- The app calls `POST /api/bookings`
- The backend creates the booking in MongoDB
- The app navigates to booking details.

Key file:
- [`client/src/screens/ProviderListScreen.js`](client/src/screens/ProviderListScreen.js)

### 5.5 Booking details + payment (Razorpay)
This screen shows:
- Service info (name, category)
- Provider info
- Booking timeline
- Price and booking id
- A payment button when booking is not yet paid

Payment button rules (current UI behavior):
- The payment button is visible whenever the booking is NOT paid.
- Payment is not dependent on `Completed` status in the UI.
- If booking is `Paid`, the user can leave a review.

Razorpay flow in this screen:
1. Customer taps `Pay`
2. App requests an order from backend: `POST /api/bookings/:id/pay/create-order`
3. App opens Razorpay checkout
4. On success, app sends payment details to backend to verify: `POST /api/bookings/:id/pay/verify`
5. Backend updates booking status to `Paid`

Extra charges and refund disclaimer:
- The screen shows a message that on-site extras can be charged separately and that refunds/adjustments depend on provider policy.

Key file:
- [`client/src/screens/BookingDetailScreen.js`](client/src/screens/BookingDetailScreen.js)

### 5.6 Booking history
Customers can see all bookings and filter them (example: Pending, Confirmed, Paid).

Key file:
- [`client/src/screens/BookingHistoryScreen.js`](client/src/screens/BookingHistoryScreen.js)

### 5.7 Leave a review
After booking is `Paid`, customers can submit:
- rating (1 to 5)
- optional comment

Key file:
- [`client/src/screens/ReviewScreen.js`](client/src/screens/ReviewScreen.js)

---

## 6) Provider app: step-by-step walkthrough

### 6.1 Provider sign in / registration
Providers sign in or create a provider account.

What happens:
- Provider registration creates both:
  - a user account (`role: provider`)
  - a provider profile (skills, locationText, approved=false)

After login/register, the provider is taken to their job list.

Key file:
- [`provider-app/src/screens/ProviderAuthScreen.js`](provider-app/src/screens/ProviderAuthScreen.js)

### 6.2 View jobs (bookings list)
Providers see bookings in a list and filter by status.

Key file:
- [`provider-app/src/screens/ProviderBookingsScreen.js`](provider-app/src/screens/ProviderBookingsScreen.js)

### 6.3 Job details: accept/reject/complete
On the job details screen, providers can:
- Accept Pending bookings (moves status to Confirmed)
- Reject Pending bookings (moves status to Rejected)
- Mark Confirmed bookings as Completed (note: in this codebase, payment is only allowed while booking is Pending/Confirmed, so providers should usually complete only after the customer has paid)

The screen also shows paid information when status is `Paid`.

Key file:
- [`provider-app/src/screens/ProviderBookingDetailScreen.js`](provider-app/src/screens/ProviderBookingDetailScreen.js)

### 6.4 Earnings
The earnings screen shows:
- total revenue (from paid jobs)
- paid jobs count
- awaiting payment count (bookings with status `Completed` that are not paid yet)

Key file:
- [`provider-app/src/screens/EarningsScreen.js`](provider-app/src/screens/EarningsScreen.js)

### 6.5 Profile and sign out
Profile shows provider profile info and a sign out button.

Sign out behavior:
- It clears stored auth token.
- It redirects to provider login (Auth screen).

Key files:
- [`provider-app/src/screens/ProfileScreen.js`](provider-app/src/screens/ProfileScreen.js)
- [`provider-app/src/components/ProviderBottomNav.js`](provider-app/src/components/ProviderBottomNav.js)

---

## 7) Admin panel: what the dashboard does

The admin web app is used to:

1. Approve provider profiles
2. View all bookings
3. See analytics, including revenue from paid bookings

Dashboard sections:
- Analytics tab (revenue + booking counts by status + user counts by role)
- Users tab (customer/provider/admin counts are shown via API data)
- Providers tab (approve pending providers)
- Bookings tab (table view of all bookings)

Key files:
- [`admin/src/pages/Dashboard.jsx`](admin/src/pages/Dashboard.jsx)
- [`admin/src/pages/Login.jsx`](admin/src/pages/Login.jsx)

---

## 8) Backend explained (beginner-friendly)

The backend is an Express server with:
- JWT authentication
- role-based authorization
- MongoDB models for data storage
- Razorpay for payments

Entry points:
- Server startup: [`server/src/server.js`](server/src/server.js)
- Express app wiring: [`server/src/app.js`](server/src/app.js)

### 8.1 Authentication and roles

The backend stores users in MongoDB.
When users log in, the backend creates a JWT token.

On each protected request:
- `requireAuth` checks the `Authorization: Bearer <token>` header
- `requireRole` checks `req.user.role` is allowed for that endpoint

Key middleware:
- [`server/src/middleware/auth.js`](server/src/middleware/auth.js)
- [`server/src/middleware/roles.js`](server/src/middleware/roles.js)

Roles:
- `customer`: can book and pay and leave reviews
- `provider`: can accept/reject/complete jobs and view earnings
- `admin`: can approve providers and view analytics

Auth controller:
- [`server/src/controllers/authController.js`](server/src/controllers/authController.js)

---

## 9) Data models (what is stored in MongoDB)

### User
One user account.
`role` determines which app the user can access.

File:
- [`server/src/models/User.js`](server/src/models/User.js)

### Provider
A provider profile linked to a user account.
Includes:
- `skills`: which categories the provider supports
- `locationText`: text location used for matching
- `approved`: admin must approve before customers can book

File:
- [`server/src/models/Provider.js`](server/src/models/Provider.js)

### Service
A service category with a base price.

File:
- [`server/src/models/Service.js`](server/src/models/Service.js)

### Booking
The main object representing a customer booking.
Includes:
- which customer (`userId`)
- which provider (`providerId`)
- which service (`serviceId`)
- `status` (Pending, Confirmed, Paid, Rejected, Completed)
- `scheduledAt` and `price`
- payment fields (`razorpay.orderId`, `razorpay.paymentId`, `razorpay.signature`)
- `timeline` entries to show status progress in the UI
- `paidAt` timestamp when payment is verified

File:
- [`server/src/models/Booking.js`](server/src/models/Booking.js)

### Review
Customer feedback for a paid booking.

File:
- [`server/src/models/Review.js`](server/src/models/Review.js)

---

## 10) API endpoints (map by feature)

This section explains the backend endpoints by what they do.

### Auth
- `POST /api/auth/register` (customer sign up)
- `POST /api/auth/register-provider` (provider sign up)
- `POST /api/auth/login` (login with role check)
- `GET /api/auth/me` (fetch current user)

Route file:
- [`server/src/routes/auth.js`](server/src/routes/auth.js)

### Services (category browsing)
- `GET /api/services` returns categories and services

Route file:
- [`server/src/routes/services.js`](server/src/routes/services.js)

### Providers discovery (matching)
- `GET /api/providers?serviceId=&location=&scheduledAt=` returns providers that can perform the service category and match locationText

Route file:
- [`server/src/routes/providers.js`](server/src/routes/providers.js)

### Bookings (customer)
- `POST /api/bookings` create a new booking
- `GET /api/bookings/user` list my bookings
- `GET /api/bookings/:id` booking detail for my booking

Route file:
- [`server/src/routes/bookings.js`](server/src/routes/bookings.js)

### Provider portal (provider actions)
- `GET /api/provider/profile` provider profile
- `GET /api/provider/bookings` provider job list
- `POST /api/provider/bookings/:id/accept` accept pending job
- `POST /api/provider/bookings/:id/reject` reject pending job
- `POST /api/provider/bookings/:id/complete` mark confirmed job as completed
- `GET /api/provider/earnings` provider earnings stats

Route file:
- [`server/src/routes/providerPortal.js`](server/src/routes/providerPortal.js)

### Payments (Razorpay)

- `POST /api/bookings/:id/pay/create-order` creates a Razorpay order for an existing booking
- `POST /api/bookings/:id/pay/verify` verifies payment signature and updates the booking to `Paid`

Route file:
- [`server/src/routes/payments.js`](server/src/routes/payments.js)

Controllers:
- [`server/src/controllers/paymentsController.js`](server/src/controllers/paymentsController.js)

### Reviews (customer feedback)
- `POST /api/reviews` allows a review only after booking becomes `Paid`

Route file:
- [`server/src/routes/reviews.js`](server/src/routes/reviews.js)

---

## 11) Booking + payment lifecycle in detail (Razorpay)

The booking payment system works like this:

### Step A: create Razorpay order
- Customer taps pay in the booking screen.
- The app calls:
  - `create-order` endpoint
- Backend:
  - checks the booking exists for that user
  - checks booking status is active enough for payment
  - creates a Razorpay order with:
    - amount in paise (booking price * 100)
    - currency: INR
    - receipt: booking id
  - saves `razorpay.orderId` into the booking record
  - returns `orderId`, `amount`, `currency`, and `keyId`

File:
- [`server/src/controllers/paymentsController.js`](server/src/controllers/paymentsController.js)

### Step B: customer completes Razorpay checkout
- The mobile app opens Razorpay checkout.
- If payment succeeds, Razorpay returns:
  - `razorpay_order_id`
  - `razorpay_payment_id`
  - `razorpay_signature`

File (mobile UI):
- [`client/src/screens/BookingDetailScreen.js`](client/src/screens/BookingDetailScreen.js)

### Step C: verify signature on backend
- The app calls `verify` endpoint with the three fields above.
- Backend:
  - recalculates the signature using HMAC SHA256 with `RAZORPAY_KEY_SECRET`
  - compares the computed signature with the received signature
  - ensures the booking matches the Razorpay order
  - sets:
    - `booking.status = 'Paid'`
    - `booking.paidAt = now`
    - adds `{ status: 'Paid', at: now }` to the booking `timeline`
    - stores Razorpay payment info in `booking.razorpay`

Diagram:

```mermaid
flowchart TD
  CreateOrder[create-order API] --> Checkout[Razorpay Checkout]
  Checkout --> Verify[verify API]
  Verify --> UpdateBooking[Booking becomes Paid]
```

### Step D: show results in UI
- Booking detail screen reloads the booking after verification.
- Provider earnings and admin analytics depend on booking status `Paid`.

---

## 12) Provider earnings and admin analytics (how money is counted)

### Provider earnings (`/api/provider/earnings`)
The provider app calls earnings endpoint which returns:
- `totalRevenue`: sum of prices for bookings where status is `Paid`
- `paidJobs`: count of paid jobs
- `awaitingPayment`: count of bookings with status `Completed` for that provider (completed, but payment not verified yet)
- `pendingJobs`: count of bookings with status `Pending` for that provider (not yet accepted by the provider)

File:
- [`server/src/controllers/providerPortalController.js`](server/src/controllers/providerPortalController.js)
- UI:
  - [`provider-app/src/screens/EarningsScreen.js`](provider-app/src/screens/EarningsScreen.js)

### Admin analytics (`/api/admin/analytics`)
The admin app calls:
- `GET /api/admin/analytics`
which aggregates bookings where status is `Paid`:
- total revenue
- counts of bookings by status

File:
- [`server/src/controllers/adminController.js`](server/src/controllers/adminController.js)

---

## 13) Signs out and redirects to login

Both customer and provider apps use `AuthContext` to store and remove tokens.

Customer:
- logout clears stored token and returns to `Auth` route.

Provider:
- profile screen and bottom navigation logout call `logout()` and reset navigation to `Auth`.

Key files:
- Customer app token logic: `client/src/context/AuthContext.js`
- Provider app token logic: `provider-app/src/context/AuthContext.js`
- Provider redirects:
  - [`provider-app/src/screens/ProfileScreen.js`](provider-app/src/screens/ProfileScreen.js)
  - [`provider-app/src/components/ProviderBottomNav.js`](provider-app/src/components/ProviderBottomNav.js)

---

## 14) Setup and run (local development)

You can run all parts locally:

### 14.1 Backend
1. Copy environment variables:
   - `server/.env.example` -> `server/.env`
2. Install dependencies and start:

```bash
cd server
npm install
npm run dev
```

The default server port is usually `5001` in this repo.

### 14.2 Customer app
```bash
cd client
npm install
npm run start
```

### 14.3 Provider app
```bash
cd provider-app
npm install
npm run start
```

### 14.4 Admin app (web)
```bash
cd admin
npm install
npm run dev
```

---

## 15) Common glossary (beginner terms)

- Booking: a scheduled service job from a customer to a provider.
- Status: the stage of a booking (Pending, Confirmed, Paid, etc).
- JWT: a secure token used for login and request authorization.
- Razorpay order: Razorpay's payment object created for a transaction.
- Razorpay signature: a cryptographic proof that payment details are genuine.
- HMAC verification: backend recomputes signature to prevent fake payment confirmations.

---

## 16) Notes about testing

The repo includes Postman collections and notes under `server/postman`.
Typical tests:
- invalid token (should return 401)
- already paid booking (should return conflict)
- wrong signature (should return error)

Where to look:
- `server/postman`


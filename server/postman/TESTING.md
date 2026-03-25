# Local Service Booking App - MVP Testing Checklist

## 0. Setup
1. Create `server/.env` from `server/.env.example`
2. Start MongoDB Atlas (or your configured Mongo)
3. Run:
   - `cd server`
   - `npm install`
   - `npm run seed` (to create demo `Service` + `Provider` data)
   - `npm run dev`

The server should be reachable at `http://localhost:5001` (default `PORT`).

## 1. Happy Path (End-to-end)
### Auth
1. `POST /api/auth/register`
   - body: `{ "name": "...", "email": "...", "phone": "...", "password": "..." }`
2. `POST /api/auth/login`
   - capture `token` from response
3. For all protected calls, set header:
   - `Authorization: Bearer {{token}}`

### Service discovery
4. `GET /api/services`
   - pick a category from `categories`
5. `GET /api/services?category=<category>`
   - pick a `serviceId`
6. `GET /api/providers?serviceId=<serviceId>&location=<locationText>&scheduledAt=<iso>`
   - pick a `providerId`

### Booking lifecycle
7. `POST /api/bookings`
   - body: `{ "serviceId": "...", "providerId": "...", "scheduledAt": "<iso>" }`
   - note returned booking and `_id`
8. Poll:
   - `GET /api/bookings/<bookingId>`
   - wait until `status` becomes `Completed`

### Payment
9. Create Razorpay order:
   - `POST /api/bookings/<bookingId>/pay/create-order`
   - capture `orderId`, `amount`, and `keyId`
10. Complete Razorpay checkout (in real app). Then verify in backend:
   - `POST /api/bookings/<bookingId>/pay/verify`
   - body: `{ "razorpay_order_id": "...", "razorpay_payment_id": "...", "razorpay_signature": "..." }`
11. Confirm status:
   - `GET /api/bookings/<bookingId>` -> `status: "Paid"`

### Review
12. `POST /api/reviews`
   - body: `{ "bookingId": "...", "rating": 5, "comment": "Great service" }`

## 2. Edge Cases
### A) Pay creation when booking is NOT Completed
- Call `POST /api/bookings/<bookingId>/pay/create-order` while booking is still `Pending` or `Confirmed`
- Expected: HTTP `400` with error message about payment being allowed only after completion.

### B) Verify with missing fields
- Call verify without one of required fields:
  - missing `razorpay_signature` (or other)
- Expected: HTTP `400`.

### C) Verify with wrong signature
- Use an incorrect `razorpay_signature`
- Expected: HTTP `400` with `Invalid Razorpay signature`.

### D) Double verification (already Paid)
- After booking becomes `Paid`, call verify again with the same payload
- Expected: HTTP `409` with `Already paid`.


<<<<<<< HEAD
# Local Service Booking App (Customer-Only MVP)

This MVP includes:
- Expo React Native customer app (book services + pay)
- Express + MongoDB backend (JWT auth, discovery, booking lifecycle)
- Razorpay payments (FCM notifications are skipped for MVP)

## Prerequisites
- Node.js 18+
- MongoDB Atlas account
- Razorpay account (use test keys first)
- For React Native Razorpay on Expo: use a dev build (Expo Go may not work depending on your setup)

## Setup
1. Copy env:
   - `server/.env.example` -> `server/.env`
2. Start backend:
   - `cd server`
   - `npm install`
   - `npm run dev`
3. Start customer app:
   - `cd client`
   - `npm install`
   - `npm run start`

## Notes
- Backend base URL for the app should point to your running server (default is `http://localhost:5000` during local dev).
- Payment flow for MVP: booking must reach `Completed` before checkout is enabled.

=======
# QuickSphere-App
A Local Service Booking App
>>>>>>> 44b0626f31672b8bce236036c7b5daff0714c76c

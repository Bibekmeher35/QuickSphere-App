# 🚀 QuickSphere MVP (Customer-Only)

## 📌 Project Overview
QuickSphere is a **local service booking platform** that connects customers with nearby service providers (electricians, plumbers, tutors, etc.).

This MVP focuses on:
- Seamless booking experience  
- Real-time status tracking  
- Secure online payments using Razorpay  

---

## 🎯 MVP Features

### 👤 Customer Capabilities
- User registration & login (JWT-based auth)
- Browse services by category
- Search providers using:
  - 📍 Location (text-based)
  - ⏰ Time slot
- Book services
- Track booking lifecycle:
  ```
  Pending → Confirmed → Completed → Paid
  ```
- Secure payment integration
- Submit reviews & ratings

---


## 🏗️ System Architecture

```mermaid
flowchart LR

A[Customer App] -->|Request| B[Express API]

B --> C[(MongoDB)]
B --> D[Find Providers]
B --> E[Manage Booking]

E --> F[Pending]
F --> G[Confirmed]
G --> H[Completed]
H --> I[Paid]

B --> J[Razorpay]
J -->|Payment ID| A

A -->|Verify Payment| B
A -->|Send Review| B

B --> C
```

---

## 📁 Project Structure

```
QuickSphere-App/
├── client/        # React Native (Expo)
├── server/        # Express + MongoDB
├── README.md
└── .env.example
```

---

## ⚙️ Backend (Node.js + Express)

### 🧩 Tech Stack
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Razorpay Integration

---

### 📦 Core Models

| Model | Description |
|------|-------------|
| User | Customer authentication |
| Service | Categories (Plumbing, Electrical, etc.) |
| Provider | Service providers (seeded) |
| Booking | Booking lifecycle tracking |
| Review | Customer feedback |

---

### 🔗 API Endpoints

#### 🔐 Auth
```
POST /api/auth/register
POST /api/auth/login
GET /api/me
```

#### 🔍 Discovery
```
GET /api/services
GET /api/providers?serviceId=&location=&scheduledAt=
```

#### 📅 Booking
```
POST /api/bookings
GET /api/bookings/me
GET /api/bookings/:id
```

#### 💳 Payments (Razorpay)
```
POST /api/bookings/:id/pay/create-order
POST /api/bookings/:id/pay/verify
```

#### ⭐ Reviews
```
POST /api/reviews
```

---

## 🔄 Booking Lifecycle Logic

```
Pending → Confirmed → Completed → Paid
```

- Auto progression handled by backend
- Payment allowed only after `Completed`

---

## 📱 Frontend (Expo React Native)

### 🧭 Screens
- AuthScreen  
- CategoryScreen  
- ServiceListScreen  
- BookServiceScreen  
- ProviderListScreen  
- BookingDetailScreen  
- BookingHistoryScreen  
- ReviewScreen  

---

### 💳 Payment Flow

1. Create order from backend  
2. Open Razorpay checkout  
3. Receive payment response  
4. Verify payment via backend  
5. Update booking → `Paid`

---

## 🧪 Testing Strategy

### 🔧 Backend Testing
- Postman API testing
- Edge cases:
  - Invalid token
  - Duplicate payment
  - Wrong signature

### 📱 End-to-End Flow
```
Register → Browse → Book → Pay → Review
```

---

## ⚠️ Risks & Considerations

- Expo + Razorpay may require EAS Build
- Provider availability is static (MVP limitation)
- No real-time notifications (in-app status only)

---

## 🚀 Future Enhancements

- Provider dashboard (web/app)
- Real-time notifications (Firebase)
- Live tracking (maps integration)
- AI-based provider recommendations
- Multi-city scalability

---

## ▶️ How to Run Locally

### 1. Clone Repository
```
git clone https://github.com/Bibekmeher35/QuickSphere-App.git
cd QuickSphere-App
```

### 2. Backend Setup
```bash
# Terminal 1 — Backend
cd server
cp .env.example .env   # fill in MONGO_URI, JWT_SECRET, Razorpay keys
npm install
npm run seed           # seed services + providers
npm run dev            # starts on :5001
```

### 3. Frontend Setup (Web)
```bash
# Terminal 2 — Frontend (web)
cd client
npx expo install react-native-web react-dom @expo/metro-runtime
npm run web            # opens http://localhost:8081
# Note: Razorpay payment won't work on web
```

---

## 💡 Summary
QuickSphere MVP demonstrates a **full-stack real-world application** with:
- Authentication
- Service discovery
- Booking lifecycle
- Payment integration

Designed for scalability and real-world deployment 🚀

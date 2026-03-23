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

%% Styles
classDef app fill:#4CAF50,color:#fff,stroke:#333,stroke-width:1px
classDef backend fill:#2196F3,color:#fff,stroke:#333,stroke-width:1px
classDef db fill:#9C27B0,color:#fff,stroke:#333,stroke-width:1px
classDef payment fill:#FF9800,color:#fff,stroke:#333,stroke-width:1px
classDef lifecycle fill:#607D8B,color:#fff,stroke:#333,stroke-width:1px

%% Client
subgraph CLIENT
    A[📱 Customer App\n(Expo React Native)]
end

%% Backend
subgraph BACKEND
    B[⚙️ Express API]
    D[🔍 Provider Matching]
    E[📅 Booking Service]
end

%% Database
subgraph DATABASE
    C[(🗄️ MongoDB)]
end

%% Payment
subgraph PAYMENT
    K[💳 Razorpay]
end

%% Lifecycle
subgraph BOOKING_FLOW
    G[Pending] --> H[Confirmed] --> I[Completed] --> J[Paid]
end

%% Connections
A -->|JWT API Calls| B
B --> D
B --> E

D -->|Filter Providers| C
E -->|Create Booking| C
E --> G

B --> K
K -->|payment_id| A

A -->|Verify Payment| B
B -->|Update Status| C

A -->|Submit Review| B
B -->|Store Review| C

%% Apply styles
class A app
class B,D,E backend
class C db
class K payment
class G,H,I,J lifecycle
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
```
cd server
npm install
npm start
```

### 3. Frontend Setup
```
cd client
npm install
npm start
```

---

## 💡 Summary
QuickSphere MVP demonstrates a **full-stack real-world application** with:
- Authentication
- Service discovery
- Booking lifecycle
- Payment integration

Designed for scalability and real-world deployment 🚀

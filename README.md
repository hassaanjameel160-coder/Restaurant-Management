# Spice Haven — MERN Restaurant Management System

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) web application for restaurant food ordering, live order tracking, dine-in check-in, and administrative management.

## Key Features

### Customer Module
- **Authentication**: Register, login, logout with JWT & password hashing (`bcryptjs`).
- **Profile & Security**: View/update personal details and change password securely.
- **Food Menu & Discovery**: Browse menu items, search by keyword/tags, filter by category and availability, sort by price/featured, and inspect full food details.
- **Cart & Checkout**: Persistent cart (add, update quantities, remove items) with delivery, pickup, or dine-in fulfillment.
- **Payment Options**:
  - **Cash on Delivery (COD)** (`Pending` until collected).
  - **Mock Online Payment**: Realistic sandbox payment interface (`SpicePay Sandbox Gateway`) using pre-configured demo test cards (`Demo Visa •••• 4242`, `Demo Mastercard •••• 5555`, `Demo Declined •••• 0002`) — **never collects or stores real card numbers or CVVs**.
- **Orders & Tracking**: View order history, track step-by-step order progress (`Pending` -> `Confirmed` -> `Preparing` -> `Out for Delivery` / `Ready` -> `Delivered`), and cancel `Pending` orders.
- **Restaurant Check-In**: Simple, lightweight dine-in check-in with party size and optional note.

### Admin Module
- **Protected Admin Console**: Role-based access control (`admin` role required on both React routes and Express endpoints).
- **Dashboard Statistics**: Revenue totals, order status breakdown, pending approvals, menu availability counts, customer count, and active check-ins.
- **Food & Category Management**: Add, edit, delete food items; toggle availability in one click; add, edit, and delete categories.
- **Order & Payment Management**: Confirm or reject pending orders (with optional reason), advance order statuses, and update payment status (`Pending`, `Paid`, `Failed`, `Refunded`).
- **Customer Directory**: Search customers by name, email, or phone, and inspect each customer's full order history.
- **Check-In Desk**: View active dine-in check-ins and mark customers checked out.

---

## Project Structure

```text
Restaurant-Management/
├── client/                  # React + Vite frontend
│   ├── public/images/foods/ # Real dish photographs
│   └── src/
│       ├── api/             # Axios instance with JWT interceptor
│       ├── components/      # Navbar, Route Guards, StatusBadges, OrderTracker, MockPaymentBox
│       ├── context/         # AuthContext, CartContext, ToastContext
│       ├── pages/
│       │   ├── customer/    # Menu, FoodDetail, Cart, Checkout, Orders, CheckIn, Profile, Auth
│       │   └── admin/       # Dashboard, Orders, Foods, Categories, Customers, CheckIns
│       └── styles/          # Responsive design system CSS
└── server/                  # Node.js + Express + Mongoose REST API
    └── src/
        ├── config/          # MongoDB connection
        ├── controllers/     # Auth, Category, Food, Order, CheckIn, Admin controllers
        ├── middleware/      # JWT protect/authorize, express-validator handler, error handler
        ├── models/          # User, Category, Food, Order, CheckIn Mongoose schemas
        ├── routes/          # REST API route definitions
        └── seed/            # Initial demo data seeder
```

---

## Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI in `server/.env`)

### 1. Backend Setup
```bash
cd server
npm install
# Configure server/.env if needed (defaults to mongodb://127.0.0.1:27017/restaurant_management)
npm run seed   # Optional: server also auto-seeds on first startup if database is empty
npm run dev
```
Backend runs on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```
Frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

---

## Demo Accounts (Seeded Automatically)
- **Admin Portal** (`/admin/login`): `admin@spicehaven.com` / `Admin@123`
- **Customer Account** (`/login`): `sara@example.com` / `Customer@123`
- **Second Customer**: `ali@example.com` / `Customer@123`

# LocalMart — Hyperlocal Marketplace

A full-stack hyperlocal marketplace with Next.js frontend and Node.js/Express backend.

---

## 🐛 Bugs Fixed

1. **`index.js` was missing** — The main server entry file didn't exist. Added it to boot Express, connect MongoDB, register all routes, and init Socket.io.
2. **`cartRoutes.js` was missing** — The frontend called `/api/cart` endpoints that had no backend. Added full cart API (GET, add, remove, clear).
3. **`.env` had broken values** — `JWT_SECRET` was doubled (`JWT_SECRET=JWT_SECRET=...`) causing all auth to fail. `CLOUDINARY_API_KEY` had a stray tab+newline making it empty.
4. **`package.json` missing in frontend** — No Next.js app can run without it.
5. **`next.config.js` was empty** — Cloudinary image domains weren't whitelisted, causing all product images to fail.
6. **Login, Register, Buyer Orders, Vendor Products, Vendor Orders pages were all empty** — All written from scratch.
7. **`CartDrawer.jsx`, `OrderCard.jsx`, `useAuth.js` were empty** — All written.
8. **`ProductCard.jsx` crashed** — `product.ratings.count` accessed without null check. Fixed.
9. **`useSocket` imported `react-hot-toast` without it in any package.json** — Removed hard dependency; toast is optional.
10. **Navbar** — Added cart item count badge and vendor Orders link.

---

## 📋 Prerequisites

- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account
- Razorpay account (test keys work)

---

## ⚙️ Setup

### 1. Backend

```bash
cd localmart-backend
npm install
```

Edit `.env` and fill in your real credentials:
```
MONGO_URI=mongodb+srv://<YOUR_USERNAME>:<YOUR_PASSWORD>@cluster0.xxxxx.mongodb.net/localmart
```

> ⚠️ The MongoDB URI in the original `.env` used `<LocalMart>` as the username literally — replace with your actual Atlas username and password.

Start the backend:
```bash
npm run dev       # development (auto-restarts)
# or
npm start         # production
```

Backend runs on **http://localhost:5000**

---

### 2. Frontend

```bash
cd localmart-frontend
npm install
```

`.env.local` is already configured for local development:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_RAZORPAY_KEY=rzp_test_SfRhKvcYvceQPW
```

Start the frontend:
```bash
npm run dev
```

Frontend runs on **http://localhost:3000**

---

## 🚀 Running Both Together

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
cd localmart-backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd localmart-frontend
npm run dev
```

Then open **http://localhost:3000** in your browser.

---

## 📱 Usage

**As a Buyer:**
1. Register at `/register` (select Buyer)
2. Browse products on home page
3. Add items to cart
4. Go to Cart → Pay with Razorpay (test mode)
5. Track orders at `/buyer/orders`

**As a Vendor:**
1. Register at `/register` (select Vendor, allow location)
2. Add products at `/vendor/products`
3. Manage incoming orders at `/vendor/dashboard` or `/vendor/orders`
4. Update order status in real-time

---

## 🛠️ Tech Stack

- **Frontend:** Next.js 14, Tailwind CSS, Axios, Socket.io-client
- **Backend:** Node.js, Express 5, MongoDB, Mongoose, JWT, Socket.io
- **Storage:** Cloudinary (product images)
- **Payments:** Razorpay
- **Real-time:** Socket.io (new orders, status updates)

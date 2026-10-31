# VED-HUB — Modern E-Commerce Platform

A full-stack, enterprise-grade e-commerce application built with **Next.js 16 (App Router + Turbopack)**, **TypeScript 5**, **Tailwind CSS 4**, and **Prisma ORM 5**.

Official domain & brand: **VED-HUB** ([ved-hub.in](https://ved-hub.in))  
Theme colors: Royal Blue (`#0047BA`) and Golden Amber (`#F59E0B`).

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: v20.x or higher
- **npm**: v10.x or higher

### 2. Install Dependencies
```bash
git clone https://github.com/Shivamp077/ved-hub.git
cd ved-hub
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Ensure `.env` contains:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-jwt-key-minimum-32-characters-long"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
NODE_ENV="development"
RAZORPAY_KEY_ID="rzp_test_placeholder_key"
RAZORPAY_KEY_SECRET="dev_razorpay_secret_key_testing"
```

### 4. Database Setup & Seeding
```bash
# Push schema changes to local SQLite database
npx prisma db push

# Idempotently seed categories, products, and 4-Pack bundle relations
npm run db:seed
```

### 5. Administrator Access (`/admin`)
Provision or update the administrator account via CLI:
```bash
npm run admin:provision -- admin@ved-hub.in VedHubAdmin2026!
```

- **Admin Login URL:** `http://localhost:3000/admin/login`
- **Default Email:** `admin@ved-hub.in`
- **Default Password:** `VedHubAdmin2026!`

*Note: Public admin registration is strictly disabled. Administrative privileges are enforced via server-side session checks and real-time database validation (`requireAdmin()`).*

### 6. Start the Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🏷️ Brand & Design System

- **Brand Name**: **VED-HUB** ([ved-hub.in](https://ved-hub.in))
- **Visual Identity**: Geometric shopping bag `V` emblem in Royal Blue (`#0047BA`) with Golden Amber (`#F59E0B`) central hub dot.
- **Storefront Design**: Flipkart-inspired responsive interface featuring:
  - Top category navigation ribbon with active blue indicator.
  - Compact, touch-swipe responsive hero carousel spotlighting star products.
  - High-converting deal ribbons ("Min. 38% Off", "Special offer", "Save ₹1,100").
  - Desktop left navigation sidebar (`md:flex`) and mobile bottom navigation bar (`md:hidden`).
  - Flipkart-style product cards with green star rating pill (`4.5 ★`), Assured badge, and direct 1-click cart addition.

---

## 🖨️ Star Products & Virtual Bundle Engine

The catalog features high-yield OEM refill ink bottles and artisan jewellery:

| Product Name | SKU | Color | Price | MRP | Inventory Type |
|---|---|---|---|---|---|
| **Brother BT5000C Cyan Ink Bottle** | `BRO-BT5000C` | Cyan | ₹499 | ₹799 | Physical |
| **Brother BT5000M Magenta Ink Bottle** | `BRO-BT5000M` | Magenta | ₹499 | ₹799 | Physical |
| **Brother BT5000Y Yellow Ink Bottle** | `BRO-BT5000Y` | Yellow | ₹499 | ₹799 | Physical |
| **Brother BTD60BK Black Ink Bottle** | `BRO-BTD60BK` | Black | ₹599 | ₹899 | Physical |
| **Brother BT5000 Ink Bottle Set — Pack of 4** | `BRO-BT5000-SET4` | CMYK 4-Pack | ₹1,899 | ₹2,999 | **Virtual Dynamic** (`min(components)`) |

### Virtual Bundle Inventory Architecture:
- The 4-Pack bundle holds no duplicate physical stock; its availability is computed dynamically from component bottles:
  $$\text{Bundle Stock} = \min(\text{Stock}_{\text{Cyan}}, \text{Stock}_{\text{Magenta}}, \text{Stock}_{\text{Yellow}}, \text{Stock}_{\text{Black}})$$
- If any component reaches 0, the bundle automatically displays as **Out of Stock** with server-side checkout blocking.

---

## 🛡️ Administrative Console (`/admin`)

Access is restricted exclusively to authenticated users with `role: "ADMIN"`.

### Features:
1. **Catalog Overview & Metrics**: Real-time KPI cards for Total Products, Published Items, Low Stock Alerts, and Orders.
2. **Product CRUD**:
   - Create, edit, and archive products with instant discount calculation and specifications editor.
   - Safe deletion: permanently deletes unpurchased items, or gracefully archives products referencing historical orders.
3. **Order Management**: Search, filter, inspect customer delivery addresses, and update order statuses (`Pending` ➔ `Confirmed` ➔ `Packed` ➔ `Shipped` ➔ `Delivered`).
4. **Secure Image Uploads (`/api/admin/upload`)**: Multipart uploads with MIME type and size validation.

---

## 💳 Payment Gateway & Checkout

- **Razorpay Integration**: Supports Cards, UPI, Netbanking, and Wallets with automatic order creation (`/api/payment/razorpay/create-order`) and cryptographic signature verification (`/api/payment/razorpay/verify`).
- **Cart Persistence**: Seamless cart synchronization with server-side price validation and 18% GST calculation.
- **Free Shipping Threshold**: Automated free shipping on orders above ₹499.

---

## 🌐 Dual Database Architecture & Production Deployment

VED-HUB includes an automated dual-database architecture (`scripts/prisma-prepare.js`):
- **Local Development**: Zero-configuration SQLite (`prisma/dev.db`).
- **Production (Vercel / Cloud)**: Serverless PostgreSQL (Neon, Supabase, or Railway).

### Deployment Steps:
1. Push project to your GitHub repository:
   ```bash
   git push origin main
   ```
2. Import project into [Vercel](https://vercel.com).
3. Set environment variables in Vercel (`DATABASE_URL`, `JWT_SECRET`, `NEXT_PUBLIC_SITE_URL="https://ved-hub.in"`).
4. Run 1-click cloud database migration and seed:
   ```bash
   npm run db:push:pg
   npm run db:import:pg
   ```
5. Map custom domain `ved-hub.in` in Vercel Domain Settings with DNS A record pointing to `76.76.21.21`.

---

## 🧪 Verification & Quality Assurance

```bash
# Run ESLint
npm run lint

# Run TypeScript compilation check
npx tsc --noEmit

# Run Production Build
npm run build
```

---

## 📄 License
Private repository © 2026 VED-HUB ([ved-hub.in](https://ved-hub.in)). All rights reserved.

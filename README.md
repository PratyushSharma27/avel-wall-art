# AVÉL — Art That Defines Your Space (React.js + Express.js)

A complete, full-stack luxury wall art e-commerce platform built for **AVÉL** (India) using **React.js (Vite + React Router)**, **Tailwind CSS**, **Express.js**, and **SQLite (`node:sqlite`)**.

## Quick Start

### Development (Vite HMR + Express API)
```bash
npm install
npm run dev
```
- React.js frontend: [http://localhost:5173](http://localhost:5173) (proxies `/api` to Express on port `4000`)
- Express API server: [http://localhost:4000](http://localhost:4000)

### Production (Single Server)
```bash
npm run build
npm start
```
Serves both the compiled React.js app (`dist/`) and all `/api/*` endpoints from [http://localhost:4000](http://localhost:4000).

## Local Accounts (Auto-Seeded in SQLite)
- **Studio Admin (`/admin`)**: `admin@avel.in` / `AvelAdmin2026!`
- **Demo Collector (`/account`)**: `collector@avel.in` / `AvelCollector2026!`

## Razorpay (India Payment Gateway) Setup
Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `.env` (see `.env.example`) to enable live Indian UPI, Cards, Netbanking, and Wallets. Without keys, checkout runs in clearly labelled Sandbox / Test Mode.

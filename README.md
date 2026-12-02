# 🍔 Swiggy AutoPilot

### Your Meals. Your Schedule. Your Control.

**An AI-powered food scheduling platform that makes planning your meals smarter, easier, and more convenient.**

<p align="center">
  <img src="https://img.shields.io/badge/React-2026-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Supabase-Database-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white" />
  <img src="https://img.shields.io/badge/Google_Gemini-AI-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white" />
</p>

---

## 🚀 Overview

**Swiggy AutoPilot** reimagines how people plan and manage their food orders.

Instead of manually ordering food every day, users can schedule their meals in advance, choose their preferred payment method, and leverage AI to discover meals that match their preferences and budget.

The goal is simple: make food ordering more intelligent, personalized, and effortless.

## ✨ Key Features

### 📅 Smart Meal Scheduling
- Schedule lunch and dinner in advance.
- Select preferred delivery dates and times.
- Manage upcoming scheduled orders.
- Cancel scheduled meals when plans change.

### 🤖 AI-Powered Meal Selection
- Discover personalized food recommendations.
- Let AI suggest meals based on your budget.
- Make meal planning faster and smarter.
- Powered by Google Gemini AI.

### 💳 Flexible Payment Preferences
- Choose between Cash on Delivery and online payment.
- Set payment preferences while scheduling meals.

### 👤 User Authentication
- Secure user registration and login.
- Personalized user sessions.
- Demo student access for product demonstrations.

### 📊 Schedule Management
- View and manage scheduled meals.
- Track upcoming orders.
- Manage your meal plans from one dashboard.

---

## 🧠 What Makes It Different?

Traditional food ordering is focused on ordering *right now*.

Swiggy AutoPilot introduces a more proactive approach:

| Traditional Food Ordering | Swiggy AutoPilot |
|---|---|
| Order when hungry | Plan meals in advance |
| Repeated manual ordering | Scheduled meal planning |
| Manual food discovery | AI-powered recommendations |
| Decide payment every time | Choose payment preference |
| Reactive experience | Proactive experience |

**The vision:** Move from reactive food ordering to intelligent meal planning.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend interface |
| Vite | Frontend build tooling |
| Node.js | Backend runtime |
| Express.js | API development |
| Supabase | PostgreSQL database and authentication |
| Google Gemini AI | AI-powered meal recommendations |
| JavaScript | Application development |

---

## 🏗️ Architecture

```text
                 USER
                   |
                   v
          REACT + VITE FRONTEND
                   |
                   v
             NODE.JS API
                   |
          +--------+--------+
          |                 |
          v                 v
       SUPABASE          GEMINI AI
          |                 |
          v                 v
     PostgreSQL       AI Meal Selection
          |
          v
    Scheduled Meals
```

---

## ⚙️ Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/swiggy-autopilot.git

cd swiggy-autopilot
```

### 2. Install Dependencies

Install the dependencies in the frontend and backend directories:

```bash
cd frontend
npm install
```

```bash
cd ../backend
npm install
```

### 3. Configure Environment Variables

Create the required `.env` files using your project's environment configuration.

Backend configuration:

```env
PORT=4000
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
```

Frontend configuration:

```env
VITE_API_BASE_URL=http://localhost:4000
```

Use the actual environment variable names required by your application. Keep secret keys on the backend and never commit `.env` files.

### 4. Start the Application

Start the backend using its configured npm start script.

Start the frontend:

```bash
cd frontend
npm run dev
```

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

---

## ⚙️ Backend Automation Engine & Web Push (Phase 8)

- **Persistent Background Worker:** `backend/src/worker.js` (`npm run worker`) and `render.yaml` worker blueprint run `runAutomationCycle` on an `Asia/Kolkata` schedule without requiring the frontend to stay open.
- **Database Migration:** Apply `supabase/migrations/007_automation_and_web_push.sql` for `lifecycle_stage`, `prepare_at`, `cart_snapshot`, `push_subscriptions`, and `automation_jobs`.
- **Web Push (VAPID):** Generate keys via `npx web-push generate-vapid-keys` and set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` in `backend/.env` (never expose the private key in the frontend).
- **Safety Rule:** No simulated order is ever executed without explicit user confirmation; missed confirmation windows expire automatically (`EXPIRED`).

---

## 🎯 Project Vision

Swiggy AutoPilot aims to make everyday food ordering less repetitive and more intelligent.

By combining scheduling, flexible payment preferences, and AI-powered meal discovery, the platform explores how food delivery can evolve into a personalized, proactive experience.

---

## 🔮 Future Possibilities

- Automated order confirmation.
- Smarter recurring meal schedules.
- Personalized dietary recommendations.
- Improved meal preference learning.
- Enhanced scheduling and notification system.
- Deeper food delivery platform integration.

---

## 👨‍💻 Built For

**Swiggy Food for Thought 2.0 Hackathon**

An exploration of how AI and automation can improve everyday food ordering experiences.

---

## 🤝 Contributing

Ideas, feedback, and contributions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Open a Pull Request.

---

## ⭐ Support

If you find this project interesting, consider giving the repository a star!

**Swiggy AutoPilot — Don't just order food. Plan it intelligently.**


# 🌾 FarmConnect: AI-Powered Farm-to-Table Marketplace

FarmConnect connects **farmers directly with buyers**. It adds AI-driven pricing, demand forecasting, crop quality grading and a multilingual chatbot, and helps farmers find the government schemes they qualify for.

## 📌 Problem

- Farmers face **price uncertainty** and have **limited market access**, so middlemen take most of the margin.
- Produce is **wasted** because of supply-chain inefficiencies.
- Buyers can't easily get **fresh, quality-verified produce** straight from the source.
- Farming decisions are rarely backed by **data**.

## 💡 Solution

| For farmers 👨‍🌾 | For buyers 🛒 |
|---|---|
| List crops and set prices, with AI price suggestions | Browse and filter a marketplace of fresh produce |
| Demand forecasts and market trends | Transparent pricing and grading |
| AI crop quality grading | Place orders directly with farmers |
| Government scheme eligibility checker | |
| Chatbot help in **Hindi, English, Marathi and Telugu** | |

## 🚀 Features

- **Marketplace:** search, filter and browse crop listings with grade, price and farmer details.
- **Farmer dashboard:** add crops, update prices, and track orders and your profile.
- **AI insights:** demand prediction, dynamic pricing suggestions and a crop demand forecast chart.
- **Crop grading:** upload a crop photo to get a quality grade, metrics and selling recommendations (OpenAI vision).
- **AI chatbot:** a farming assistant that answers in the user's chosen language.
- **Government schemes:** browse schemes and check eligibility.
- **Live data:** weather, market trends and disease alerts, pushed over WebSockets and refreshed on a schedule.

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui (Radix), TanStack Query v5, Wouter, Recharts, Framer Motion |
| Backend | Node.js, Express, TypeScript, Socket.IO, node-cron |
| Data & validation | Shared schema with Drizzle ORM types + Zod; in-memory store seeded with demo data |
| AI | OpenAI API (`gpt-4o-mini` by default; text and vision) with built-in fallback responses |
| External data | OpenWeatherMap (optional), market-data API (optional) |

> **Storage note:** the app currently keeps data in memory (`server/storage.ts`), so it resets on every restart. That makes it easy to demo with no database. Every route goes through the `IStorage` interface, so a real database can be added by implementing that interface.

## 📁 Project Structure

```
├── client/                 # React frontend
│   └── src/
│       ├── pages/          # landing, home, marketplace, insights, schemes, profile
│       ├── components/     # chat, forms, insights, marketplace, schemes, layout, ui
│       ├── hooks/ lib/     # query client, shared types, helpers
├── server/                 # Express backend
│   ├── routes.ts           # REST API
│   ├── storage.ts          # IStorage interface + in-memory implementation
│   ├── services/           # ai-service, real-time-data-service, websocket-service
│   ├── data/               # government schemes + demo prediction data
│   └── config.ts           # reads settings from .env
├── shared/schema.ts        # Data models and validation, shared by client and server
└── .env.example
```

## ⚡ Getting Started

**Requirements:** Node.js 18+

```bash
git clone https://github.com/Princeaidasani/Farm-to-Table.git
cd Farm-to-Table
npm install
cp .env.example .env      # optional: add your OpenAI / weather API keys
npm run dev               # http://localhost:5000
```

The app runs **without any API keys**; AI features fall back to built-in demo data. Add `OPENAI_API_KEY` to `.env` to get real AI responses.

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server (API + frontend with hot reload) |
| `npm run build` | Build the frontend and bundle the server into `dist/` |
| `npm start` | Run the production build |
| `npm run check` | Type-check the whole project |

## 🔌 API Overview

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login` |
| Users | `GET` / `PUT /api/users/:id`, `GET` / `POST /api/farmer-profile` |
| Crops | `GET /api/crops`, `GET /api/crops/farmer/:id`, `POST`, `PUT`, `DELETE /api/crops/:id`, `PUT /api/crops/:id/price` |
| Orders | `GET /api/orders/buyer/:id`, `GET /api/orders/farmer/:id`, `POST /api/orders`, `PUT /api/orders/:id/status` |
| Schemes | `GET /api/schemes`, `POST /api/schemes/eligibility` |
| AI | `GET /api/ai/demand-prediction`, `GET /api/ai/pricing-suggestions`, `GET /api/ai/crop-demand-forecast`, `POST /api/ai/grade-crop`, `POST /api/ai/predict-yield` |
| Chat | `GET /api/chat/history/:userId`, `POST /api/chat/message` |
| Live data | `GET /api/weather/:location`, `GET /api/market/:crop/:location`, `GET /api/realtime/*` |

## 🔮 Roadmap

- Persistent database (PostgreSQL through the existing Drizzle schema)
- Session-based authentication with hashed passwords in place of the demo user
- Payments and delivery tracking
- Integration with eNAM / APMC market price APIs

## 👤 Author

**Prince Aidasani** — [github.com/Princeaidasani](https://github.com/Princeaidasani)

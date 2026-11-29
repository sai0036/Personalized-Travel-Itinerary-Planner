# WanderAI - Personalized Travel Itinerary Planner

A full-stack, AI-powered travel itinerary planning platform built on **React + Vite**, **FastAPI**, **Supabase**, **Groq AI**, and the **Unsplash API**.

![Personalized Travel Itinerary Planner Technical Architecture](architecture.png)

---

## 🌟 Key Highlights & Capabilities

- ⚡ **Ultra-Fast Generative AI**: Powered by **Groq** using `llama-3.3-70b-versatile` with strict JSON schema validation for realistic routing and local recommendations.
- 🔄 **Granular Day-by-Day Regeneration**: Fine-tune specific days without changing the rest of your trip (e.g., "Add more hidden scenic photo spots" or "Focus on cozy vegetarian bistros").
- 🗺️ **Interactive Route Map**: Leaflet integration displays geographic pins and route sequences for each day's activities.
- 💰 **Dynamic Budget Estimation**: Automatically calculates projected costs across accommodations, dining, sightseeing, and transit based on your budget tier (Backpacker, Balanced, Luxury).
- 📸 **High-Resolution Visuals**: Leverages the **Unsplash API** for contextual landmark and destination imagery, with intelligent LRU caching and curated travel fallbacks.
- 🧳 **AI-Tailored Packing Checklist & Local Etiquette**: Destination-specific tips, tipping norms, and packing checklists.
- 💾 **Supabase Auth & Database + Local Resilience**: Full Supabase PostgreSQL schema with Row Level Security (RLS) policies, plus an offline local JSON fallback so the app works seamlessly even without API credentials.
- 🖨️ **Export & Sharing**: One-click link sharing and clean print/PDF export.

---

## 🧭 Targeted User Scenarios

### 1. Solo Traveler Planning a Weekend Getaway
- **Goal**: Rapid 2–3 day trip generation, optimized transit, solo-safe dining, and budget-friendly activities.
- **Workflow**: Choose "Solo", select 2–3 days, set budget to "Backpacker", pick "Food & Dining" + "Sightseeing". WanderAI crafts a tight, walkable schedule with neighborhood bistros and clear metro directions.

### 2. Couple Planning a Personalized Vacation
- **Goal**: Relaxed pace, boutique stays, romantic sunset dining, and day-by-day fine-tuning.
- **Workflow**: Choose "Couple", set pace to "Relaxed", budget to "Luxury". WanderAI balances slow mornings with scenic coastal views and atmospheric dinner spots. If Day 2 needs more relaxation, click **Regenerate Day** and input your custom feedback.

### 3. Small Group Coordinating a Multi-Day Trip
- **Goal**: Multi-day trip with group dynamics, split costs, diverse interest matching, and logistics.
- **Workflow**: Choose "Group" and set group size (e.g., 4 travelers). Combine preferences like "Nightlife", "Adventure", and "Culture". WanderAI scales the budget per-person, clusters group-friendly activities, and provides a shareable itinerary link.

---

## 🛠️ Technology Stack

| Layer | Technology | Role |
|---|---|---|
| **Frontend** | React 18, Vite, TypeScript, Tailwind CSS | Modern SaaS UI, responsive layout, interactive trip builder |
| **Icons & Maps** | Lucide React, Leaflet | Rich iconography and interactive map pins |
| **Backend** | FastAPI, Pydantic v2, Uvicorn | High-performance asynchronous REST API |
| **Generative AI** | Groq API (`llama-3.3-70b-versatile`) | Itinerary synthesis & conversational day regeneration |
| **Database & Auth** | Supabase (PostgreSQL & GoTrue) | User authentication, persistent trip storage, RLS |
| **Imagery** | Unsplash API | Destination hero banners and activity photos |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18+) & **npm**
- **Python** (3.10+) & **pip**

---

### Backend Setup

1. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```

2. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   *Edit `.env` with your API keys (optional: procedural fallbacks will run if keys are omitted):*
   ```env
   GROQ_API_KEY=your_groq_api_key
   UNSPLASH_ACCESS_KEY=your_unsplash_access_key
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your_supabase_anon_key
   PORT=8000
   ```

4. **Start the FastAPI backend server**:
   ```bash
   python run.py
   ```
   The backend API will run at `http://127.0.0.1:8000`. You can access interactive Swagger documentation at `http://127.0.0.1:8000/docs`.

5. **Run backend unit tests**:
   ```bash
   python -m pytest backend/tests/test_schemas.py backend/tests/test_trips_api.py -v
   ```

---

### Frontend Setup

1. **Navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install npm dependencies**:
   ```bash
   npm install
   ```

3. **Configure Frontend Environment Variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

4. **Start the Vite development server**:
   ```bash
   npm run dev
   ```
   Open your browser at `http://localhost:5173`.

5. **Build for Production**:
   ```bash
   npm run build
   ```

---

## 🗄️ Database Setup (Supabase)

If using Supabase for persistent cloud storage and authentication:
1. Create a new project in the [Supabase Dashboard](https://supabase.com).
2. Navigate to the **SQL Editor**.
3. Copy and run the contents of [`supabase/schema.sql`](supabase/schema.sql).
4. Retrieve your `SUPABASE_URL` and `SUPABASE_ANON_KEY` from **Project Settings > API**, and add them to your `backend/.env` and `frontend/.env`.

---

## 🧪 Verification & Testing Summary

- **Backend Unit Tests**: Automated pytest suite verifying schema validation, health checks, popular destination endpoints, trip generation, day regeneration, and persistence operations.
- **Frontend Type & Bundle Check**: Verified via `tsc && vite build`, creating optimized production assets in `frontend/dist`.
- **Zero-Config Resilience**: Tested without external API keys — app falls back to high-fidelity procedural generation and curated Unsplash imagery seamlessly.

# 🤖 AutoApply AI

> **"Paste any form link. Let AI handle the application."**

India's first Universal AI Application Agent — helping 40 crore students claim ₹6,000 crore in unclaimed scholarships.

## 🏗️ Architecture

```
frontend/    → Next.js 14 PWA (mobile-first)
backend/     → Node.js Express API gateway
agent/       → Python FastAPI AI agent (Playwright + Claude LLM)
extension/   → Chrome Extension (Manifest V3)
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+
- pnpm (recommended) or npm

### 1. Frontend
```bash
cd frontend
npm install
npm run dev    # → http://localhost:3000
```

### 2. Backend API
```bash
cd backend
npm install
npm run dev    # → http://localhost:3001
```

### 3. AI Agent
```bash
cd agent
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
playwright install chromium
uvicorn main:app --reload --port 8000
```

### 4. Environment
```bash
cp .env.example .env
# Fill in your API keys
```

## 🏆 Built for Evolothon 1.0
**Team HackShield** | Sujal, SIET Prayagraj

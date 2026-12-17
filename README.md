# 📚 AI Study Buddy

An interactive web application to condense long study notes into crisp summaries and generate flip-card flashcards using Google Gemini.

## 📁 Project Structure

```text
ai-study-buddy/
├── backend/
│   ├── app.py              # Flask API + static frontend server
│   ├── requirements.txt    # Python dependencies
│   └── tests/
│       └── test_app.py     # Unit tests
├── frontend/
│   ├── index.html          # UI markup
│   ├── style.css           # Daylight Cobalt & Teal theme
│   ├── script.js           # Client logic (markdown, flip cards, PDF/TXT upload, history)
│   ├── manifest.json       # PWA manifest
│   ├── sw.js               # Service worker
│   └── icon-*.png          # PWA icons
├── start.bat               # Windows quick launcher
├── vercel.json             # Vercel routing
├── .env.example            # Environment variable template
└── .gitignore
```

## 🚀 Features

- 🧠 **Smart Summarization:** Turns lecture notes or long paragraphs into clean, readable bullet points.
- 🃏 **Interactive Flashcards:** 3D flip-card viewer, keyboard navigation (`Enter`/`Space` to flip, `←`/`→` to navigate), shuffle, progress bar, and grid view.
- 📄 **File Upload & Drag-Drop:** Supports `.txt`, `.md`, and `.pdf` (extracted in-browser via `pdf.js`).
- 📋 **Copy & Export:** Copy results or download summaries (`.md`) and flashcards (`.md`, `.csv`).
- 🕘 **Local History:** Saves the last 20 generations in `localStorage` with search and type filters.
- 🔒 **Production Hardening:** Per-IP sliding-window rate limiting, 10,000-character input cap, CORS allowlist, response caching, security headers, and prompt-injection fencing.
- 📱 **PWA Ready:** Includes `manifest.json`, service worker (`sw.js`), and app icons.

## ⚙️ Local Setup

### 1. Create a virtual environment & install dependencies

```powershell
python -m venv .venv
.venv\Scripts\pip install -r backend\requirements.txt
```

### 2. Configure your Gemini API key

Copy `.env.example` to `.env` and add your free key from [Google AI Studio](https://aistudio.google.com/apikey):

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Run locally

```powershell
.venv\Scripts\python.exe backend\app.py
```

Open [http://localhost:5000](http://localhost:5000).

## ☁️ Deployment (Backend on Render + Frontend on Vercel)

1. **Backend (Render):**
   - Language: **Python 3**
   - Build Command: `pip install -r backend/requirements.txt`
   - Start Command: `python backend/app.py`
   - Env Var: `GEMINI_API_KEY`
2. **Frontend (Vercel):**
   - Import the repo on [vercel.com](https://vercel.com)
   - Set **Root Directory** to `frontend` and **Framework Preset** to `Other`
   - Deploy (`frontend/script.js` automatically points `/api/*` requests to your Render backend URL).

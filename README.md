# 📚 AI Study Buddy

An interactive web application to condense long study notes into crisp summaries and generate flip-card flashcards using Google Gemini.

## 🚀 Features

- 🧠 **Smart Summarization:** Turns lecture notes or long paragraphs into clean, readable bullet points.
- 🃏 **Interactive Flashcards:** 3D flip-card viewer, keyboard navigation (`Enter`/`Space` to flip, `←`/`→` to navigate), shuffle, progress bar, and grid view.
- 📄 **File Upload & Drag-Drop:** Supports `.txt`, `.md`, and `.pdf` (extracted in-browser via `pdf.js`).
- 📋 **Copy & Export:** Copy results or download summaries (`.md`) and flashcards (`.md`, `.csv`).
- 🕘 **Local History:** Saves the last 20 generations in `localStorage` with search and type filters.
- 🔒 **Production Hardening:** Per-IP sliding-window rate limiting, 10,000-character input cap, CORS allowlist, response caching, security headers, and prompt-injection fencing.
- 📱 **PWA Ready:** Includes `manifest.json`, service worker (`sw.js`), and app icons.

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Python Flask (`api/index.py`)
- **AI Engine:** Google Gemini (`google-genai`, default `gemini-2.5-flash`)
- **Deployment:** Vercel Serverless (`vercel.json`)

## ⚙️ Local Setup

### 1. Create a virtual environment

```powershell
python -m venv .venv
.venv\Scripts\activate
```

### 2. Install dependencies

```powershell
pip install -r requirements.txt
```

### 3. Configure your Gemini API key

Copy `.env.example` to `.env` and add your free key from [Google AI Studio](https://aistudio.google.com/apikey):

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Run locally

```powershell
python api/index.py
```

Open [http://localhost:5000](http://localhost:5000).

## ⚙️ Optional Environment Variables

- `GEMINI_MODEL` — default `gemini-2.5-flash`
- `MAX_TEXT_CHARS` — default `10000`
- `RATE_LIMIT_MAX` — requests per IP per window (default `20`)
- `RATE_LIMIT_WINDOW` — rate-limit window in seconds (default `60`)
- `RESULT_CACHE_SIZE` — in-memory LRU cache entries (default `50`)
- `ALLOWED_ORIGINS` — comma-separated CORS origins
- `PORT` — server port (default `5000`)

# Gemini AI Chatbot

A minimal, local-first AI chatbot project with a React + Vite + Tailwind frontend and a Node.js + Express backend that forwards chat requests to the Google Gemini generative language API.

**Repository layout**

```
gemini-chatbot/
├── client/        # React + Vite + Tailwind frontend
├── server/        # Node.js + Express backend (Playwright used for optional website-scraping)
└── README.md      # This file
```

**High level**
- Frontend: implemented with React, Vite, Tailwind CSS, Framer Motion and client-side chat UI.
- Backend: minimal Express API that translates client messages to the Gemini REST endpoint. The server optionally scrapes a provided URL (via Playwright) and injects the page text into the prompt context.

Features
- Interactive chat UI with Markdown rendering
- Configurable response style (balanced / concise / detailed)
- Optional website context injection (URL scraping)
- Health check endpoint at `/api/health`

Prerequisites
- Node.js 18+ and npm
- A Google Gemini API key (set as `GEMINI_API_KEY` in the server `.env`)

Quickstart (local development)

1. Server (backend)

```bash
cd server
npm install
# If your environment requires Playwright browsers, run:
npx playwright install
# Create a .env file with your Gemini API key:
# GEMINI_API_KEY=your_api_key_here
npm run dev
```

The server defaults to port `5000` (can be overridden with `PORT`). Health check: `http://localhost:5000/api/health`.

2. Client (frontend)

```bash
cd client
npm install
npm run dev
```

The Vite dev server typically runs on `http://localhost:5173`.

API contract (server)
- POST `/api/chat` — accepts JSON body { messages: [{role, content}], options?: { style, systemPrompt, sourceUrl } }
- Response: { reply: string, source?: { url, title, excerpt, charCount }, scrapeError?: string }

Testing the backend quickly with curl

```bash
curl -X POST http://localhost:5000/api/chat \
	-H "Content-Type: application/json" \
	-d '{"messages":[{"role":"user","content":"Hello"}] }'
```

Preparing for Git push
- Ensure you do not commit secrets: add `.env` to `.gitignore` (server).
- Typical commit and push commands:

```bash
git add README.md
git add .
git commit -m "chore: update README with setup and usage"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

Notes & troubleshooting
- If Playwright fails at runtime, ensure the project dependencies and browsers are installed (`npx playwright install`).
- If the Gemini API returns errors, confirm `GEMINI_API_KEY` is correct and has required permissions and quota.
- The server logs errors to the console; check the terminal running the server for stack traces.

Contributing
- Open an issue or submit a pull request. Keep changes focused and include a short description + how to test.

License
- MIT (or choose your preferred license)

If you want, I can also add a `.gitignore` or an example `.env.example` file — tell me which to create.

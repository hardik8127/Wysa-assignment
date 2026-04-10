# Wysa Conversation Flow — Fullstack App

A Node.js + TypeScript + Express + MongoDB backend with a React (Vite + TailwindCSS) frontend that powers a modular, stateful question-based conversation flow system.

---

## Project Structure

```
wysa-assignment/
  backend/          ← Express API (Node.js + TypeScript + MongoDB)
    src/
      app.ts              # Entry point (DB connect + server listen)
      db.ts               # MongoDB connection
      models/             # Mongoose schemas
      controllers/        # Request handler logic
      routes/             # Thin Express routers
      services/           # Core flow logic (flowService.ts)
      seed/               # Seed data
    .env                  # MongoDB URI + PORT (git-ignored)
    .env.example
    package.json
    tsconfig.json

  client/           ← React SPA (Vite + TailwindCSS)
    src/
      api.ts              # Axios API layer
      App.tsx             # Route definitions
      pages/
        Home.tsx          # Module list + userId entry
        Conversation.tsx  # Chat-style Q&A flow
        History.tsx       # Answer history timeline
    vite.config.ts        # Proxy /api → localhost:3000
    package.json
```

---

## Features

- Modular conversation flow (multiple independent modules)
- Per-user state tracking per module
- Full immutable conversation history
- Checkpoint questions that reset prior context while preserving history
- Deep-link / stale notification recovery
- Defensive handling of invalid options, broken references, and multi-module switching
- **Bonus**: Back navigation within the current module
- **React frontend** to interactively test the full conversation flow

---

## Requirements

- Node.js >= 18
- npm >= 9
- MongoDB Atlas 

---

## Setup

```bash
# 1. Clone the repo
git clone <repo-url>
cd wysa-assignment

# 2. Setup Backend
cd backend
npm install
cp .env.example .env
# Edit .env: set MONGODB_URI and PORT=3000
npm run dev              # http://localhost:3000

# 3. Setup Frontend (in a new terminal)
cd ../client
npm install
npm run dev              # http://localhost:5173

# 4. Load seed data (first time)
# Open http://localhost:5173 → click "Load Seed Data"
# OR via API: POST http://localhost:3000/api/admin/seed
```


---

## API Reference

### Health

| Method | URL | Description |
|--------|-----|-------------|
| GET | `/health` | Server health check |

---

### Admin APIs — `/api/admin`

| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/admin/seed` | Load seed data (idempotent — clears and re-seeds) |
| GET | `/api/admin/modules` | List all modules |
| POST | `/api/admin/modules` | Create a module |
| GET | `/api/admin/modules/:id` | Get a module |
| DELETE | `/api/admin/modules/:id` | Delete a module |
| GET | `/api/admin/questions` | List all questions |
| POST | `/api/admin/questions` | Create a question |
| GET | `/api/admin/questions/:id` | Get a question |
| PUT | `/api/admin/questions/:id` | Update a question |
| DELETE | `/api/admin/questions/:id` | Delete a question |

#### Create Module Body
```json
{
  "name": "Mood Check",
  "description": "Track your mood",
  "firstQuestionId": "<objectId>"
}
```

#### Create Question Body
```json
{
  "moduleId": "<objectId>",
  "text": "How are you feeling?",
  "isCheckpoint": false,
  "options": [
    {
      "text": "Great",
      "nextQuestionId": "<objectId>",
      "nextModuleId": null
    }
  ]
}
```

---

### Conversation APIs — `/api/conversation`

| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/conversation/start` | Start or resume a module for a user |
| GET | `/api/conversation/state/:userId/:moduleId` | Get current user state |
| GET | `/api/conversation/question/:userId/:moduleId/:questionId` | Deep-link resolution |
| POST | `/api/conversation/answer` | Submit an answer |
| GET | `/api/conversation/history/:userId` | Get full history (optional `?moduleId=` filter) |
| POST | `/api/conversation/back` | *(Bonus)* Go back one question |

#### Start Module
```json
POST /api/conversation/start
{ "userId": "user_123", "moduleId": "<objectId>" }
```

#### Submit Answer
```json
POST /api/conversation/answer
{
  "userId": "user_123",
  "moduleId": "<objectId>",
  "questionId": "<objectId>",
  "optionIndex": 0
}
```

#### Back Navigation
```json
POST /api/conversation/back
{ "userId": "user_123", "moduleId": "<objectId>" }
```

---

## Key Design Decisions

### UserState vs ConversationHistory
- **`UserState`**: one document per `(userId, moduleId)` — mutable, tracks current position and the visited-questions stack
- **`ConversationHistory`**: append-only, never mutated — complete audit trail across all modules

### Checkpoints
When the user arrives at a question with `isCheckpoint: true`, the `visitedQuestions` stack for that module is reset to `[checkpointQuestionId]`. History is untouched.

### Deep-Link Recovery
`GET /api/conversation/question/:userId/:moduleId/:questionId` compares the requested `questionId` with `UserState.currentQuestionId`. If they differ, it returns the correct current question with `redirected: true` and a `redirectReason`.

### Multi-Module Switching
Each module keeps its own independent `UserState`. Switching from Module A to Module B creates/updates Module B's state while leaving Module A's state intact. Returning to Module A resumes exactly where it left off.

### Back Navigation (Bonus)
`visitedQuestions` is maintained as a stack in `UserState`. `POST /back` pops the most recent entry and sets `currentQuestionId` to the previous one. Cannot go back past the first question or past a checkpoint boundary.

---

## Error Responses

All errors return:
```json
{ "success": false, "error": "<message>" }
```

Common status codes:
- `400` — Validation error (missing field, invalid index, bad ObjectId)
- `404` — Resource not found
- `409` — Question mismatch (answering a non-current question)
- `500` — Broken references (e.g. deleted question pointed to by an option)

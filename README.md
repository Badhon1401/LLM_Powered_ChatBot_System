# LLM-Powered ChatBot System

**Group Members:**
- Abdus Salam Islam Badhon — Roll: 1401
- Md. Nahidur Rahman Nahid — Roll: 1429

**GitHub:** https://github.com/Badhon1401/LLM_Powered_ChatBot_System

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | Next.js 14, Tailwind CSS, TypeScript |
| Backend   | Spring Boot 3.2, Spring Security, JPA |
| AI Model  | InclusionAI: Ring-2.6-1T via OpenRouter API      |
| Database  | H2 (dev) / PostgreSQL (prod)        |
| Auth      | JWT (jjwt 0.12)                     |

---

## Project Structure

```
chatbot/
├── backend/                        # Spring Boot
│   ├── pom.xml
│   └── src/main/java/com/chatbot/
│       ├── ChatBotApplication.java
│       ├── config/
│       │   ├── SecurityConfig.java
│       │   └── GlobalExceptionHandler.java
│       ├── controller/
│       │   ├── AuthController.java
│       │   └── ChatController.java
│       ├── dto/
│       │   └── Dtos.java
│       ├── entity/
│       │   ├── User.java
│       │   └── Message.java
│       ├── repository/
│       │   ├── UserRepository.java
│       │   └── MessageRepository.java
│       ├── security/
│       │   ├── JwtUtils.java
│       │   ├── JwtAuthFilter.java
│       │   └── UserDetailsServiceImpl.java
│       └── service/
│           ├── AuthService.java
│           ├── ChatService.java
│           └── LlmService.java
│
└── frontend/                       # Next.js
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx                # redirects to /chat or /login
    │   ├── login/page.tsx          # login + register UI
    │   └── chat/page.tsx           # main chat interface
    ├── components/
    │   ├── Sidebar.tsx             # history sidebar
    │   ├── MessageBubble.tsx       # chat bubble with markdown
    │   └── TypingIndicator.tsx     # animated dots
    ├── context/
    │   └── AuthContext.tsx         # JWT auth state
    ├── lib/
    │   └── api.ts                  # axios client
    └── next.config.js
```

---

## API Endpoints

### Auth  (`/api/auth/**` — public)

| Method | Path                  | Body                              | Response              |
|--------|-----------------------|-----------------------------------|-----------------------|
| POST   | `/api/auth/register`  | `{username, password, fullName}`  | `{token, username, fullName}` |
| POST   | `/api/auth/login`     | `{username, password}`            | `{token, username, fullName}` |

### Chat  (`/api/chat/**` — requires `Authorization: Bearer <token>`)

| Method | Path               | Body              | Response                     |
|--------|--------------------|-------------------|------------------------------|
| POST   | `/api/chat/send`   | `{message}`       | `{reply, timestamp}`         |
| GET    | `/api/chat/history`| —                 | `[{id, role, content, createdAt}]` |
| DELETE | `/api/chat/history`| —                 | 204 No Content               |

---

## Setup & Run

### 1. Backend

**Prerequisites:** Java 21, Maven 3.8+

```bash
cd backend

# Set your OpenRouter API key in src/main/resources/application.properties:
#   app.openrouter.api-key=YOUR_KEY_HERE

mvn spring-boot:run
# Runs on http://localhost:8080
# H2 console: http://localhost:8080/h2-console
```

**Switch to PostgreSQL** (optional):
1. Comment out the H2 dependency in `pom.xml`, uncomment PostgreSQL
2. In `application.properties`, comment out H2 datasource lines, uncomment PostgreSQL lines
3. Set `spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect`

### 2. Frontend

**Prerequisites:** Node.js 18+

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

### 3. Get an OpenRouter API Key

1. Sign up at https://openrouter.ai
2. Go to **Keys** → create a new key
3. Paste it into `backend/src/main/resources/application.properties`:
   ```
   app.openrouter.api-key=sk-or-v1-XXXXXXXXXXXXXXXX
   ```
4. The model is pre-configured as `InclusionAI: Ring-2.6-1T` (free tier)

---

## How It Works

```
User (Browser)
    │
    ▼
Next.js Frontend (port 3000)
    │  POST /api/auth/login  →  returns JWT
    │  POST /api/chat/send   →  sends message + receives AI reply
    │  GET  /api/chat/history→  loads all past messages
    ▼
Spring Boot Backend (port 8080)
    │  JwtAuthFilter validates Bearer token on every /api/chat/** request
    │  ChatService saves user message to DB, calls LLM, saves AI reply
    ▼
LlmService → OpenRouter API → InclusionAI: Ring-2.6-1T
    │
    ▼
H2 / PostgreSQL  (users + messages tables, per-user history)
```

---

## Environment Variables (Frontend)

Create `frontend/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:8080
```

---

## Notes
- Passwords are hashed with BCrypt
- JWT expires in 24 hours (configurable via `app.jwt.expiration-ms`)
- Full conversation history is sent to the LLM as context on each request
- The system prompt instructs the model to be concise and use code blocks

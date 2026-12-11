# AutomateAI — Intelligent AI Agent & Workflow Automation Studio

AutomateAI is a full-stack MERN + LangGraph + Model Context Protocol (MCP) platform that lets users build custom AI agents, connect real-world workspace integrations, and automate everyday tasks with human-in-the-loop approval.

---

## Key Features

- **Custom AI Agent Builder**: Create, customize, and manage AI agents with tailored system instructions, selectable LLM models (`openai/gpt-oss-120b`, `openai/gpt-oss-20b`), and granular tool permissions.
- **Human-in-the-Loop Approvals**: Sensitive actions like sending emails and creating Google Calendar events pause via LangGraph interrupts for explicit user review and approval before execution.
- **Google Workspace Integrations**:
  - **Gmail**: Read, search, summarize, and send emails.
  - **Google Calendar**: List upcoming events and schedule new meetings.
  - **Google Drive**: Search and list files and documents.
  - **Google Tasks**: List pending tasks and create new to-dos.
  - **Google Contacts**: Search contact emails and phone numbers.
- **Webhook Notifications**: Connect Slack, Discord, Zapier, n8n, or any custom HTTP/HTTPS webhook to send instant AI notifications.
- **Vision & Image Analysis**: Upload images (via Cloudinary) and analyze or describe them using Google Gemini vision.
- **Credits & Payments**: Built-in credit system with Razorpay checkout (`Starter`, `Pro`, `Team` plans).
- **Modern Studio UI**: Glassmorphic dark-aurora interface built with Tailwind CSS v4, shadcn/ui, Framer Motion, Space Grotesk, and Plus Jakarta Sans.

---

## Tech Stack

### Frontend (`/frontend`)
- **Framework**: React 19 + Vite
- **Styling & Animations**: Tailwind CSS v4, shadcn/ui, Framer Motion, Lucide React
- **State & Routing**: Redux Toolkit, React Router DOM
- **Auth & Payments**: Firebase Google Authentication, Razorpay Checkout

### Backend (`/backend`)
- **Server**: Node.js, Express 5
- **Database**: MongoDB + Mongoose + LangGraph MongoDB Checkpointer
- **AI & Orchestration**: LangGraph, LangChain Core, Groq (`@langchain/groq`), Google GenAI (`@google/genai`)
- **Tooling Protocol**: Model Context Protocol (`@modelcontextprotocol/server`, `@langchain/mcp-adapters`)
- **Integrations & Payments**: `googleapis`, Razorpay, Firebase Admin

---

## Project Structure

```text
agentic ai project/
├── backend/
│   ├── config/          # MongoDB, Firebase Admin, Google OAuth, LangGraph checkpointer, Razorpay
│   ├── controllers/     # Auth, Agents, Chat, Integrations, Payment controllers
│   ├── mcp/             # MCP server & tool definitions (Gmail, Calendar, Drive, Tasks, Contacts, Webhooks, Vision)
│   ├── middleware/      # JWT auth protection
│   ├── models/          # User, Agent, IntegrationConnection, Payment schemas
│   ├── routes/          # Express API routes
│   ├── services/        # LangGraph agent & chat orchestration
│   ├── utils/           # Encryption & credit deduction helpers
│   └── index.js         # Backend entry point
└── frontend/
    ├── public/          # AutomateAI SVG favicon & static assets
    └── src/
        ├── components/  # BrandLogo, AmbientBackground, LoginForm, shadcn/ui components
        ├── features/    # API modules (auth, chat, agents)
        ├── hooks/       # Custom hooks (useFetchMe)
        ├── pages/       # Home (Studio), Login, Agents, CreateAgent, Integration, Pricing
        └── redux/       # Redux store & user slice
```

---

## Getting Started

### Prerequisites
- Node.js (v20+ recommended)
- MongoDB database
- Google Cloud OAuth credentials (for Gmail, Calendar, Drive, Tasks, Contacts)
- Firebase project (for Google Sign-In)
- Groq API key & Gemini API key
- Cloudinary account (optional, for image uploads)
- Razorpay account (optional, for credit purchases)

### 1. Clone the Repository

```bash
git clone https://github.com/anishjhaa/agentic-ai-project.git
cd agentic-ai-project
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `backend/.env` file with your configuration (and place your Firebase `serviceAccountKey.json` in `backend/` — both are gitignored):

```env
PORT=5000
CLIENT_URL=http://localhost:5173
FRONTEND_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
AUTOMATE_MCP_SECRET=your_mcp_secret
ENCRYPTION_KEY=your_32_byte_encryption_key
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/api/integrations/google/callback
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create a `frontend/.env` file:

```env
VITE_SERVER_URL=http://localhost:8000
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_cloudinary_upload_preset
```

Start the frontend dev server:

```bash
npm run dev
```

---

## API Endpoints Overview

- `POST /api/auth/...` — User authentication & session management
- `GET/POST/DELETE /api/agents/...` — Create, list, and delete custom AI agents
- `POST /api/chat/...` & `/api/agent-chat/...` — Chat & resume LangGraph approval interrupts
- `GET/POST /api/integrations/...` — Connect/disconnect Google Workspace & Webhook integrations
- `POST /api/payment/...` — Create & verify Razorpay credit orders

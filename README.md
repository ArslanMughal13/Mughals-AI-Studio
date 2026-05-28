# Mughal Ultra AI — Production-Ready AI SaaS Station

Mughal Ultra AI is a high-fidelity, production-grade, full-stack multi-modal generative application designed around a secure SaaS framework. Featuring dedicated image upload & processing layers, advanced prompt extraction powered by the OpenAI Vision API, and fully secure account management driven by external database-isolated systems.

---

## 🏗️ System Architecture & Stack

- **Frontend Platform**: React 18, Vite, Tailwind CSS, Lucide icons, and `motion` visuals.
- **Backend Core**: Express 4, Node ES Modules (ESM), and Vite proxy rendering middlewares.
- **Authentication**: Supabase Auth (DB-backed, with support for Google Accounts and classic social sign-ups).
- **Core AI Models Integration**:
  - **OpenAI Vision API (`gpt-4o`)**: Deep image understanding and high-fidelity prompt mining.
  - **Gemini 2.5 Flash / Generative Engine**: Advanced multi-modal generative systems, custom text-to-image generators, and creative video frame controls.

---

## 🛠️ Step-by-Step Local Setup

### 1. Requirements
Ensure you have node version `18+` and `npm` installed.

### 2. Sandbox Credentials Setup
Create a `.env` file in the root workspace copying variables from `.env.example`:

```env
# Application Core Setting
NODE_ENV=development

# OpenAI Secrets
OPENAI_API_KEY=your_openai_api_key_here

# Google Gemini Secrets
GEMINI_API_KEY=your_gemini_api_key_here

# Supabase Configurations
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 3. Setup Supabase
1. Create a free account at [Supabase.com](https://supabase.com/).
2. Initialize a new project and retrieve your `Project URL` and `API Anon Key`.
3. Paste keys inside the configuration area in the `.env` settings.
4. Enable **Google OAuth** or Standard User logins in Supabase's `Authentication -> Providers` screen if social single-sign-on (SSO) is preferred.

### 4. Installation
Install all backend and frontend dependencies:
```bash
npm install
```

### 5. Running the Application
Launch both Express and Vite server nodes with hot-reloading active:
```bash
npm run dev
```
The terminal will automatically route and run the consolidated stack directly at:
👉 **`http://localhost:3000`**

---

## 🧩 Architectural Integrity Checklist

- [x] **Secure Isolation**: Frontend code holds no raw secret keys. All vision extractions, Gemini workflows, and generation nodes pass securely backend-to-backend.
- [x] **Real Persistence**: User accounts, credentials, and authorization states are backed by Supabase JS SDK.
- [x] **Universal Port Layout**: Strict integration to port `3000`.

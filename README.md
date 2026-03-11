# Rabbit AI - Sales Insight Automator

## 🌐 Overview
The **Sales Insight Automator** is a secure, containerized AI engine designed for the Rabbit AI sales team. It transforms raw sales data (.csv/.xlsx) into professional executive briefs using the **Google Gemini Pro** LLM and delivers them directly to the recipient's inbox.

### ✨ Key Features
- **Modern UI**: Single Page Application (SPA) with real-time feedback and glassmorphism design.
- **AI-Driven Insights**: Powered by Google Gemini to parse data and generate narratives.
- **Automated Delivery**: Results sent via SMTP integration.
- **Enterprise-Ready**: Rate-limiting, security headers (Helmet), and Swagger documentation.

---

## 🚀 Quick Start (Docker Compose)
Spin up the entire environment (Frontend + Backend) with a single command:

1.  **Configure environment variables**:
    - Copy `.env.example` in `backend` to `.env`.
    - Provide your `GEMINI_API_KEY`, `SMTP_USER`, and `SMTP_PASS` (e.g., Gmail app password).
    - Ensure your `.env` is also correctly referenced in the root `docker-compose.yml`.

2.  **Run the containers**:
    ```bash
    docker-compose up --build
    ```

3.  **Access the applications**:
    - **Frontend**: [http://localhost:3000](http://localhost:3000)
    - **Backend API**: [http://localhost:5000](http://localhost:5000)
    - **Swagger (Live API Docs)**: [http://localhost:5000/api-docs](http://localhost:5000/api-docs)

---

## 🔒 Security Implementation
- **Helmet.js**: Set secure HTTP headers for the backend.
- **Express-Rate-Limit**: Throttling requests to prevent resource abuse.
- **File Validation**: Strict file-type (CSV/XLSX) and size (10MB) checks using Multer.
- **Environment Management**: Secure handling of sensitive API keys via `.env`.

---

## 🛠️ Tech Stack
- **Frontend**: Next.js 16+, TypeScript, Tailwind CSS.
- **Backend**: Node.js, Express, Multer, Swagger OpenAPI 3.0.
- **AI Engine**: Google Gemini Pro (via `@google/generative-ai`).
- **DevOps**: Docker, Docker Compose, GitHub Actions for CI/CD.

---

## 📁 Repository Structure
```text
.
├── backend/            # Express.js server & AI services
│   ├── services/      # AI, Mail, and File logic
│   ├── index.js       # Main API entry point
│   └── Dockerfile     # Production-ready backend Docker image
├── frontend/           # Next.js SPA
│   ├── src/app        # Page components & logic
│   └── Dockerfile     # Multi-stage build for frontend
├── .github/workflows/ # CI/CD pipeline
└── docker-compose.yml # Orchestration for local development
```

 
# 🎓 EduMind AI — Your Personal AI Learning Companion

<p align="center">
  <strong>Learn Smarter. Think Deeper. Achieve More.</strong>
</p>

<p align="center">
  An AI-powered personalized learning platform built to help students understand concepts, practice smarter, organize their studies, and track academic progress.
</p>

<p align="center">
  <img src="public/edumind-ai-thumbnail.png" alt="EduMind AI Thumbnail" width="100%">
</p>

---

## 🌟 About EduMind AI

EduMind AI is an intelligent student learning platform that brings AI tutoring, document-based learning, adaptive quizzes, personalized study planning, knowledge tracking, and learning analytics into one unified workspace.

Instead of switching between multiple educational tools, students can use EduMind AI to manage their learning journey from one place.

The platform uses Google's Gemini AI to provide explanations, generate educational content, and support personalized study workflows.

## ✨ Key Features

### 1. 🤖 AI Personal Teacher
- AI-powered academic assistant using Google Gemini.
- Ask questions in English, Hindi, or Hinglish.
- Step-by-step explanations of difficult concepts.
- Simple examples and educational guidance.
- Conversation history persistence for authenticated students.

### 2. 📚 Smart Document Intelligence
- Upload PDF, TXT, and Markdown study materials.
- Extract text from supported documents.
- Ask questions about uploaded documents.
- AI-generated answers based on extracted document content.
- Private document access for each student.

### 3. 📝 AI Quiz Generator
- Generate quizzes based on subjects and topics.
- Choose difficulty levels.
- Generate multiple-choice questions.
- Submit answers and receive scores.
- Review correct answers and explanations.
- Track previous quizzes and attempts.

### 4. 📅 AI Study Planner
- Create personalized study tasks.
- Generate AI-powered study schedules.
- Plan study sessions based on subjects and available study time.
- Track completed and pending tasks.
- Organize learning activities.

### 5. 🧠 Knowledge Graph
- Generate AI-powered concept relationships.
- Explore related concepts.
- Track topic mastery.
- Identify areas that need revision.

### 6. 📊 Learning Analytics
- Monitor quiz performance.
- Track completed learning activities.
- Identify weak topics.
- Review topic mastery.
- Understand learning progress.

### 7. 🎙️ Voice Tutor
- Browser-based speech recognition.
- Ask educational questions using voice.
- Receive spoken AI responses.
- Designed for supported modern browsers.

### 8. 👤 Student Profile
- Manage student information.
- Save class and education board.
- Configure daily study targets.
- Store learning preferences.

### 9. 🛡️ Admin Dashboard
- Admin-only dashboard.
- View registered students.
- Monitor platform statistics.
- Review student activity counts.

### 10. 🔐 Authentication and Security
- Student registration and login.
- Password hashing using bcrypt.
- Secure HTTP-only session cookies.
- JWT-based authentication.
- Protected student routes.
- User-specific document and learning data.
- Role-based admin access.

---

## 🛠️ Technology Stack

| Category | Technology |
|---|---|
| Frontend | Next.js 16 |
| Framework | React |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | PostgreSQL |
| ORM | Prisma |
| AI Integration | Google Gemini API |
| Authentication | jose |
| Password Security | bcryptjs |
| Validation | Zod |
| PDF Processing | PDF.js |
| Icons | Lucide React |
| Animations | Framer Motion |
| Charts | Recharts |
| Voice | Web Speech API |

---

## 🏗️ Project Architecture

```text
edumind-ai/
│
├── prisma/
│   └── schema.prisma
│
├── public/
│   └── edumind-ai-thumbnail.png
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── admin/
│   │   │   ├── ai/
│   │   │   ├── auth/
│   │   │   ├── chat-sessions/
│   │   │   ├── documents/
│   │   │   ├── analytics/
│   │   │   ├── planner/
│   │   │   ├── profile/
│   │   │   ├── quizzes/
│   │   │   └── knowledge/
│   │   │
│   │   ├── admin/
│   │   ├── analytics/
│   │   ├── dashboard/
│   │   ├── documents/
│   │   ├── exams/
│   │   ├── knowledge-graph/
│   │   ├── login/
│   │   ├── planner/
│   │   ├── profile/
│   │   ├── register/
│   │   ├── teacher/
│   │   ├── voice-tutor/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── dashboard/
│   │   ├── modules/
│   │   ├── ai-teacher.tsx
│   │   └── auth-form.tsx
│   │
│   └── lib/
│       ├── auth.ts
│       ├── gemini.ts
│       └── prisma.ts
│
├── .env.example
├── package.json
├── prisma.config.ts
└── README.md
```

*This is a high-level architecture overview; individual files may evolve during development.*

---

## 🚀 Getting Started

### Prerequisites

Install the following:

- Node.js 24 or compatible supported version.
- npm.
- PostgreSQL database.
- Google Gemini API key.

### 1. Clone the Repository

```bash
git clone https://github.com/kushwaha-78159/edumind-ai.git
cd edumind-ai
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root.

```env
DATABASE_URL="YOUR_POSTGRESQL_CONNECTION_STRING"

AUTH_SECRET="YOUR_RANDOM_SECRET_AT_LEAST_32_CHARACTERS"

GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```

Never publish your actual API keys, database credentials, or authentication secrets.

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Synchronize Database

```bash
npx prisma db push
```

### 6. Start Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### 7. Production Build

```bash
npm run build
```

---

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL database connection |
| `AUTH_SECRET` | Secret used for JWT session signing |
| `GEMINI_API_KEY` | Google Gemini API authentication key |

All environment variables must be configured before running the application.

---

## 🌐 Main Application Routes

| Route | Description |
|---|---|
| `/` | Public landing page |
| `/register` | Student registration |
| `/login` | Student login |
| `/dashboard` | Main learning dashboard |
| `/teacher` | AI Personal Teacher |
| `/documents` | Study document management |
| `/exams` | AI quiz generation |
| `/planner` | Study planner |
| `/knowledge-graph` | Concept relationships |
| `/analytics` | Learning analytics |
| `/voice-tutor` | Voice-based AI tutor |
| `/profile` | Student profile |
| `/admin` | Admin dashboard |

---

## 🗄️ Database Design

EduMind AI uses PostgreSQL with Prisma ORM.

Core database models include:

- **User:** Student account and role.
- **UserProfile:** Academic profile and study preferences.
- **Document:** Uploaded learning material.
- **DocumentChunk:** Extracted document content.
- **ChatSession:** AI conversation sessions.
- **ChatMessage:** Conversation messages.
- **Quiz:** Generated assessments.
- **Question:** Individual quiz questions.
- **QuizAttempt:** Student quiz results.
- **TopicMastery:** Topic-level learning progress.
- **StudyPlan:** Personalized study plans.
- **StudyTask:** Individual study activities.
- **LearningActivity:** Learning activity records.

---

## 🔌 AI Integration

EduMind AI integrates Google Gemini through the Gemini Interactions API.

AI capabilities include:

- Academic explanations.
- Multilingual educational assistance.
- Quiz question generation.
- Study schedule generation.
- Knowledge graph generation.
- Document-grounded question answering.

AI-generated information may occasionally be inaccurate. Students should verify important academic information using trusted educational resources.

---

## 🔒 Security

The application includes:

- Hashed passwords.
- HTTP-only session cookies.
- JWT-based authentication.
- Authenticated API endpoints.
- Student-specific database queries.
- Document ownership checks.
- Role-based admin authorization.
- Environment-based secret configuration.

Do not commit `.env` files or expose private credentials.

---

## ⚠️ Current Limitations

- Scanned PDFs and image-only documents require OCR, which is not currently included.
- Document retrieval uses extracted text and keyword-based chunk selection, not a dedicated vector database.
- Voice recognition depends on browser and device support.
- AI-generated content should be verified before relying on it for important academic decisions.
- Production deployment, API availability, and database configuration must be tested in the target environment.

---

## 🎬 Suggested Hackathon Demo

A recommended demonstration sequence:

1. Open the public EduMind AI landing page.
2. Register a student account.
3. Open the learning dashboard.
4. Ask the AI Teacher an academic question in Hinglish.
5. Upload a text-based PDF.
6. Ask AI a question about the uploaded document.
7. Generate a quiz and submit answers.
8. Generate an AI study plan.
9. Explore the Knowledge Graph.
10. Show Learning Analytics and Voice Tutor.

---

## 🎯 Project Vision

Our vision is to make personalized AI-powered education more accessible, interactive, and effective.

EduMind AI aims to help students:

- Understand concepts instead of memorizing blindly.
- Practice with personalized assessments.
- Build consistent study habits.
- Discover weak areas.
- Track academic improvement.
- Learn in their preferred language.

**EduMind AI — Your Learning Journey, Powered by AI.**

---

## 👨‍💻 Developer

**GitHub:** [@kushwaha-78159](https://github.com/kushwaha-78159)

**Repository:** [EduMind AI](https://github.com/kushwaha-78159/edumind-ai)

---

## 📜 License

This project is available under the MIT License if a corresponding `LICENSE` file is included in the repository. Otherwise, all rights remain with the copyright holder.

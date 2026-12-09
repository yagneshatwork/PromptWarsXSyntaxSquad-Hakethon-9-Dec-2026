# PromptWarsXSyntaxSquad-Hakethon-9-Dec-2026

# 🚀 Agent Trio – AI-Powered Event Planner

<p align="center">
  <strong>Built by Syntax Squad</strong><br/>
  Hackathon Project | 9 December 2026
</p>

---

## 📌 About the Project

**Agent Trio** is an AI-powered event planning project developed by **Syntax Squad** for the PromptWars Hackathon.

The project aims to simplify event planning by leveraging modern web technologies and AI integrations to make planning workflows smarter, faster, and more efficient.

Built using Next.js, React, TypeScript, and AI technologies, the application provides a foundation for intelligent event-planning experiences.

## 🎯 Problem Statement

Planning an event often involves multiple tasks, decisions, and coordination efforts. Managing these activities manually can be time-consuming and complicated.

Our goal is to explore how AI-powered assistance can simplify event planning, reduce manual effort, and improve the overall planning experience.

## ✨ Key Highlights

- 🤖 **AI Integration:** Uses Google GenAI and Groq SDK for AI-powered capabilities.
- ⚡ **Modern Web Framework:** Built with Next.js and React.
- 🔷 **Type Safety:** TypeScript for reliable and maintainable development.
- 🛡️ **Data Validation:** Zod for structured data validation.
- 🎨 **Modern Styling:** Tailwind CSS for styling and responsive UI development.

*Note: These are technology and project highlights, not a claim that every feature is fully implemented.*

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | React framework |
| React 19 | UI development |
| TypeScript | Type safety |
| Tailwind CSS 4 | Styling |
| Google GenAI | AI integration |
| Groq SDK | AI integration |
| Zod | Schema validation |
| ESLint | Code quality |

## ⚙️ Getting Started

Follow these steps to run the project locally.

### 1. Clone the repository

```bash
git clone https://github.com/yagneshatwork/PromptWarsXSyntaxSquad-Hakethon-9-Dec-2026.git
```

### 2. Navigate into the project

```bash
cd PromptWarsXSyntaxSquad-Hakethon-9-Dec-2026
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the root directory.

Add the API credentials required by your application:

```env
GEMINI_API_KEY=your_google_genai_api_key
GROQ_API_KEY=your_groq_api_key
```

Get your API credentials:

- Google AI Studio: https://aistudio.google.com/
- Groq Console: https://console.groq.com/

Make sure the variable names match those referenced in your source code. Never commit API keys or secrets to GitHub.

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📂 Project Structure

```text
PromptWarsXSyntaxSquad-Hakethon-9-Dec-2026/
│
├── src/                  # Application source code
│
├── public/               # Static assets (if present)
│
├── package.json          # Dependencies and scripts
├── package-lock.json     # Dependency lock file
├── next.config.ts        # Next.js configuration
├── tsconfig.json         # TypeScript configuration
├── eslint.config.mjs     # ESLint configuration
├── postcss.config.mjs    # PostCSS configuration
└── README.md             # Project documentation
```

## 🚀 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint checks |

## 🔐 Security

- Store API keys in environment variables.
- Never expose secret credentials in frontend code.
- Do not commit `.env.local` or other secret files.
- Validate incoming data before processing it.

## 👥 Team

**Team Syntax Squad**

Built with ❤️ for the PromptWars Hackathon.

## 🏆 Hackathon

- **Event:** PromptWars Hackathon
- **Date:** 9 December 2026
- **Team:** Syntax Squad
- **Project:** Agent Trio – AI-Powered Event Planner

---

<p align="center">
  <strong>Turning ideas into intelligent solutions with AI. 🚀</strong>
</p>

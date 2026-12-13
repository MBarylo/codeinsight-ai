# CodeInsight AI

Повноцінний full-stack вебзастосунок для аналізу, розуміння та покращення програмного коду за допомогою ШІ (Google Gemini API).

## Архітектура проєкту

- **`frontend/`**: React 18 + TypeScript + Vite + Tailwind CSS + Lucide Icons
- **`backend/`**: NestJS + TypeScript + `@google/generative-ai` + `class-validator`

## Швидкий старт

### 1. Запуск Backend (NestJS)

```bash
cd backend
npm install
cp .env.example .env
# Додайте ваш GEMINI_API_KEY у файл .env
npm run start:dev
```
Бекенд запуститься на `http://localhost:3001`.

### 2. Запуск Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```
Фронтенд запуститься на `http://localhost:5173`.

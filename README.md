# LookMa Magic ✨

LookMa is a premium AI-powered photo transformation app for the Indian market. It allows users to create stunning stylized photos based on cultural festivities, spiritual themes, and trending aesthetics using "LookMa Magic."

## Project Structure

- `/backend`: FastAPI Python backend with MongoDB Atlas and Gemini AI.
- `/frontend`: Admin Web Dashboard (React + Vite) for managing prompts, categories, and styles.
- `/mobile`: Android App (React Native Expo) for users.

## Features

- **LookMa Magic**: AI-driven photo transformation (Multimodal Gemini 2.0).
- **Admin-Driven**: All categories, styles, and prompt logic are controlled via the web dashboard.
- **Festival Calendar**: Date-based visibility for festive styles.
- **Dynamic UI**: Mobile app updates instantly when admin adds/edits categories.
- **Bilingual**: Support for English and Hindi.
- **Premium Branding**: No "AI" terminology; watermark-protected outputs.
- **Sharing**: Direct sharing to WhatsApp and Instagram.

## Getting Started

### Backend
1. `cd backend`
2. Create `.env` with `MONGO_URI`, `GEMINI_API_KEY`, etc.
3. `pip install -r requirements.txt`
4. `uvicorn app.main:app --reload`

### Admin Dashboard
1. `cd frontend`
2. `npm install`
3. `npm run dev`

### Mobile App (Android)
1. `cd mobile`
2. `npm install`
3. `npx expo start --android`

## Technology Stack

- **Backend**: FastAPI, MongoDB, Firebase Admin, Google Gemini API.
- **Admin**: React.js, Vite, Axios, Lucide Icons.
- **App**: React Native (Expo), React Navigation, Lucide Icons.

---
Created with LookMa Magic. ✨

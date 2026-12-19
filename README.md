# Node-Connect

**Connect. Interview. Grow.**

Node-Connect is a full-stack MERN application built to connect interviewers and interviewees through WebRTC video interviews, real-time messaging with image uploads, role-separated private Gemini AI assistants, and a community for sharing interview experiences.

## Features

- **Authentication & Role-Based Access**: Registration and login for `interviewer` and `interviewee` accounts with `bcryptjs` password hashing and JWT verification (Bearer token + HttpOnly cookie).
- **Separate Dashboards**:
  - **Interviewer Dashboard**: Create interview rooms, generate unique Room IDs (`NC-XXXXXX`), copy shareable invitation links, and manage upcoming/previous sessions.
  - **Interviewee Dashboard**: Join interviews using a Room ID or invitation link, review upcoming rounds, and view past history.
- **Video Interview Room**: Peer-to-peer WebRTC video calling using Google STUN servers (`stun:stun.l.google.com:19302`) and Socket.IO signaling, with mute/unmute, camera toggle, End Call, and Leave Interview controls.
- **Real-Time Messaging**: Socket.IO chat associated with the interview room ID, supporting both text messages and image uploads via Multer with inline previews.
- **Private Role-Separated AI Assistants (Gemini API)**:
  - **Interviewee AI Assistant**: Helps candidates review technical concepts privately. Never visible to the interviewer.
  - **Interviewer AI Assistant**: Helps interviewers generate technical and HR interview questions, follow-ups, and difficulty evaluations. Never visible to the interviewee.
  - **Backend Privacy Enforcement**: Separate `/api/ai/interviewee/chat` and `/api/ai/interviewer/chat` routes protected by `requireRole(...)` middleware, plus per-user/role conversation storage. AI content is never broadcast through Socket.IO. Interviewers only see a boolean indicator when the interviewee opens the AI Assistant tab.
- **Node-Connect Community**: Publish company interview experiences (with Indian company examples like TCS, Infosys, Wipro, HCL, Accenture, and Cognizant), filter by difficulty or search keyword, like posts, add comments, and delete your own posts.

## Tech Stack

- **Frontend (`.jsx`, ES Modules)**: React 19, Vite, Tailwind CSS v4, React Router DOM, Axios, Socket.IO Client, React Icons
- **Backend (`.js`, ES Modules)**: Node.js, Express.js, MongoDB + Mongoose, JWT, bcryptjs, Socket.IO, Multer, `@google/genai` (server-side Gemini API)

## Environment Variables

Copy `.env.example` to `.env` (or configure secrets in your hosting environment):

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/node-connect
JWT_SECRET=your_jwt_secret_here
GEMINI_API_KEY=your_gemini_api_key_here
APP_URL=http://localhost:3000
```

> When `MONGODB_URI` is not configured in preview environments, the server automatically persists data in `.data/node-connect-db.json` with seeded Indian community posts so every feature works immediately. Once `MONGODB_URI` is provided, all Mongoose models in `backend/models/` connect directly to MongoDB.

## Installation & Running Locally

```bash
# Install dependencies
npm install

# Run full-stack server (Express + Socket.IO + Vite) on http://localhost:3000
npm run dev

# Build frontend for production
npm run build

# Start production server
npm start
```

You can also start separate local servers:

```bash
# Terminal 1 - Backend API & Socket.IO server
npm run dev:backend

# Terminal 2 - Vite frontend server
npm run dev:frontend
```

# English Buddy 🌟

English Buddy is an interactive web application designed to help children and beginners learn English grammar through AI-generated lessons and tests.

## 🚀 Features

- **Detailed Lessons**: Custom-tailored English grammar topics explained in a child-friendly way.
- **Interactive Tests**: 8 randomized questions (MCQ and Fill-in-the-blank) per topic.
- **Smart Feedback**: Immediate feedback and explanations for every answer.
- **AI-Powered**: Uses Google Gemini AI (with fallback models) for dynamic content generation.
- **Premium Design**: Modern, responsive, and student-friendly UI.

## 🛠️ Project Structure

- `/client`: React (Vite) frontend application.
- `/server`: Node.js & Express backend application.

## 📦 Setup & Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/reshmayadav40/English-Buddy.git
   cd English-Buddy
   ```

2. **Backend Setup**:
   - Go to `server/` directory.
   - Create a `.env` file.
   - Add your Gemini API Key: `GEMINI_API_KEY=your_key_here`.
   - Run `npm install` and `npm start`.

3. **Frontend Setup**:
   - Go to `client/` directory.
   - Run `npm install` and `npm run dev`.

## 🌐 Deployment (Render)

### Backend Deployment:
1. Connect your GitHub repo to Render.
2. Choose **Web Service**.
3. Set the **Root Directory** to `server`.
4. Build Command: `npm install`.
5. Start Command: `node index.js`.
6. Add Environment Variable: `GEMINI_API_KEY`.

### Frontend Deployment:
1. Set the **Root Directory** to `client`.
2. Build Command: `npm run build`.
3. Publish Directory: `dist`.
4. **Note**: Update the `API_BASE` in `client/src/App.jsx` to your Render backend URL.

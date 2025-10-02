export default function Page() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0f172a",
        color: "#ffffff",
        padding: "48px 24px",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <h1 style={{ fontSize: "48px", fontWeight: "bold", marginBottom: "16px", color: "#6366f1" }}>AI Study Buddy</h1>
        <p style={{ fontSize: "20px", color: "#94a3b8", marginBottom: "48px" }}>React Native Mobile App</p>

        <div
          style={{
            background: "#1e293b",
            border: "1px solid #334155",
            borderRadius: "16px",
            padding: "32px",
            marginBottom: "32px",
          }}
        >
          <h2 style={{ fontSize: "24px", fontWeight: "600", marginBottom: "16px" }}>
            📱 This is a React Native Expo App
          </h2>
          <p style={{ color: "#cbd5e1", lineHeight: "1.6", marginBottom: "16px" }}>
            This project cannot be previewed in the browser because its built with React Native for iOS and Android
            devices.
          </p>
          <p style={{ color: "#cbd5e1", lineHeight: "1.6" }}>
            To run this app, you need to download the code and run it locally using Expo.
          </p>
        </div>

        <div
          style={{
            background: "#1e293b",
            border: "1px solid #334155",
            borderRadius: "16px",
            padding: "32px",
            marginBottom: "32px",
          }}
        >
          <h2 style={{ fontSize: "24px", fontWeight: "600", marginBottom: "24px" }}>🚀 Quick Start Guide</h2>

          <div style={{ marginBottom: "24px" }}>
            <h3 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "12px", color: "#6366f1" }}>
              1. Download the Code
            </h3>
            <p style={{ color: "#cbd5e1", lineHeight: "1.6" }}>
              Click the three dots (•••) in the top right → Download ZIP
            </p>
          </div>

          <div style={{ marginBottom: "24px" }}>
            <h3 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "12px", color: "#6366f1" }}>
              2. Install Dependencies
            </h3>
            <pre
              style={{
                background: "#0f172a",
                padding: "16px",
                borderRadius: "8px",
                overflow: "auto",
                color: "#cbd5e1",
              }}
            >
              npm install
            </pre>
          </div>

          <div style={{ marginBottom: "24px" }}>
            <h3 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "12px", color: "#6366f1" }}>
              3. Setup Backend
            </h3>
            <pre
              style={{
                background: "#0f172a",
                padding: "16px",
                borderRadius: "8px",
                overflow: "auto",
                color: "#cbd5e1",
              }}
            >
              {`cd backend
npm install
# Create .env file with MongoDB and OpenAI keys
npm run dev`}
            </pre>
          </div>

          <div>
            <h3 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "12px", color: "#6366f1" }}>
              4. Start Expo
            </h3>
            <pre
              style={{
                background: "#0f172a",
                padding: "16px",
                borderRadius: "8px",
                overflow: "auto",
                color: "#cbd5e1",
              }}
            >
              npm start
            </pre>
            <p style={{ color: "#94a3b8", marginTop: "12px", fontSize: "14px" }}>
              Scan the QR code with Expo Go app on your phone
            </p>
          </div>
        </div>

        <div
          style={{
            background: "#1e293b",
            border: "1px solid #334155",
            borderRadius: "16px",
            padding: "32px",
          }}
        >
          <h2 style={{ fontSize: "24px", fontWeight: "600", marginBottom: "16px" }}>✨ Features</h2>
          <ul style={{ color: "#cbd5e1", lineHeight: "2", paddingLeft: "24px" }}>
            <li>User Authentication (Login/Register)</li>
            <li>Upload & Manage Study Notes</li>
            <li>AI-Powered Note Summarization</li>
            <li>Generate MCQ Quizzes from Notes</li>
            <li>Interactive Quiz System with Scoring</li>
            <li>AI-Generated Flashcards</li>
            <li>Progress Tracking & Analytics</li>
            <li>Study Streak Monitoring</li>
          </ul>
        </div>

        <div style={{ marginTop: "48px", textAlign: "center", color: "#64748b" }}>
          <p>See README.md for detailed setup instructions</p>
        </div>
      </div>
    </div>
  )
}

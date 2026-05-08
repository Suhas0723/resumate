import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home           from "./pages/Home.jsx";
import Auth           from "./pages/Auth.jsx";
import GitHubCallback from "./pages/GitHubCallback.jsx";
import Layout         from "./components/Layout.jsx";
import Profile        from "./pages/Profile.jsx";
import GitHub         from "./pages/GitHub.jsx";
import Resumes        from "./pages/Resumes.jsx";
import ResumeBuilder  from "./pages/ResumeBuilder.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/"                       element={<Home />} />
        <Route path="/auth"                   element={<Auth />} />
        <Route path="/api/auth/oauth/github"  element={<GitHubCallback />} />

        {/* Full-screen resume builder (no sidebar) */}
        <Route path="/resumes/new"  element={<ResumeBuilder />} />
        <Route path="/resumes/:id"  element={<ResumeBuilder />} />

        {/* App shell (sidebar layout) */}
        <Route element={<Layout />}>
          <Route path="/resumes" element={<Resumes />} />
          <Route path="/github"  element={<GitHub />} />
          <Route path="/profile" element={<Profile />} />
          {/* /dashboard → /resumes */}
          <Route path="/dashboard" element={<Navigate to="/resumes" replace />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

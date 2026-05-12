import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { Toaster } from "react-hot-toast";

// Lazy load screens (mocking components for now)
import RoleSelection from "./screens/RoleSelection";
import TeacherDashboard from "./screens/TeacherDashboard";
import StudentDashboard from "./screens/StudentDashboard";
import BookCatalog from "./screens/BookCatalog";
import BookDetails from "./screens/BookDetails";
import QRScanner from "./screens/QRScanner";
import Profile from "./screens/Profile";
import Students from "./screens/Students";
import StudentDetails from "./screens/StudentDetails";

function AppContent() {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-paper">
        <div className="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Routes>
        <Route path="/" element={
          !profile?.role ? <Navigate to="/role-selection" /> : 
          (profile.role === "teacher" ? <TeacherDashboard /> : <StudentDashboard />)
        } />
        
        <Route path="/role-selection" element={
          profile?.role ? <Navigate to="/" /> : <RoleSelection />
        } />
        
        <Route path="/books" element={<BookCatalog />} />
        <Route path="/books/:id" element={<BookDetails />} />
        <Route path="/scan" element={<QRScanner />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/students" element={<Students />} />
        <Route path="/students/:id" element={<StudentDetails />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster position="bottom-center" />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

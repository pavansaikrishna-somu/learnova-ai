import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { StudyDataProvider } from '@/context/StudyDataContext';
import { AppLayout } from '@/components/AppLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { SignupPage } from '@/pages/SignupPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { DoubtSolverPage } from '@/pages/DoubtSolverPage';
import { SmartNotesPage } from '@/pages/SmartNotesPage';
import { QuizGeneratorPage } from '@/pages/QuizGeneratorPage';
import { ProgressPage } from '@/pages/ProgressPage';
import { ProfilePage } from '@/pages/ProfilePage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <AuthProvider>
      <StudyDataProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <DashboardPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/doubt-solver"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <DoubtSolverPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/smart-notes"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <SmartNotesPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/quiz-generator"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <QuizGeneratorPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/progress"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ProgressPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ProfilePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </StudyDataProvider>
    </AuthProvider>
  );
}

export default App;

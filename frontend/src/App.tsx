import { useCallback, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { CursorGlow } from './components/CursorGlow';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ScrollProgress } from './components/ScrollProgress';
import { StarfieldBg } from './components/StarfieldBg';
import { WelcomeSplash } from './components/WelcomeSplash';
import { api } from './lib/api';
import { AboutPage } from './pages/AboutPage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { HomePage } from './pages/HomePage';
import { PortfolioPage } from './pages/PortfolioPage';
import type { Profile } from './types';

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    try {
      const data = await api.getProfile();
      setProfile(data);
      setProfileError(null);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to reach API');
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  return (
    <div className="relative flex min-h-screen flex-col">
      <WelcomeSplash />
      <ScrollProgress />
      <StarfieldBg />
      <CursorGlow />
      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  profile={profile}
                  profileError={profileError}
                  onRetryProfile={loadProfile}
                />
              }
            />
            <Route path="/portfolio" element={<PortfolioPage />} />
            <Route path="/activities" element={<ActivitiesPage />} />
            <Route
              path="/about"
              element={
                <AboutPage
                  profile={profile}
                  profileError={profileError}
                  onRetryProfile={loadProfile}
                  onProfileUpdated={setProfile}
                />
              }
            />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminDashboardPage onProfileUpdated={setProfile} />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
        <Footer profile={profile} />
      </div>
    </div>
  );
}

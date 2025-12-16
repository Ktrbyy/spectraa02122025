import React, { useState } from 'react';
import { AuthProvider, useAuth } from './lib/auth-context';
import { Login } from './components/auth/Login';
import { Signup } from './components/auth/Signup';
import { AdminLogin } from './components/auth/AdminLogin';
import { LandingPage } from './components/landing/LandingPage';
import { WhatsAppButton } from './components/shared/WhatsAppButton';
import { Dashboard } from './components/dashboard/Dashboard';
import { ChapterPlayer } from './components/dashboard/ChapterPlayer';
import { LiveClass } from './components/live-class/LiveClass';
import { RecordedClass } from './components/recorded-class/RecordedClass';
import { StudyNotes } from './components/study-notes/StudyNotes';
import { Quiz } from './components/quiz/Quiz';
import { WatchHistory } from './components/watch-history/WatchHistory';
import { Updates } from './components/updates/Updates';
import { Profile } from './components/profile/Profile';
import { AskDoubt } from './components/ask-doubt/AskDoubt';
import { AdminPanel } from './components/admin/AdminPanel';

const AppContent: React.FC = () => {
  const { user, loading, signOut } = useAuth();
  const [authMode, setAuthMode] = useState<'landing' | 'login' | 'signup' | 'admin-login'>('landing');
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [currentChapterId, setCurrentChapterId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading Gravity...</p>
        </div>
      </div>
    );
  }

  // If no user is logged in
  if (!user) {
    if (authMode === 'landing') {
      return (
        <>
          <LandingPage 
            onStudentLogin={() => setAuthMode('login')}
            onAdminLogin={() => setAuthMode('admin-login')}
          />
          <WhatsAppButton />
        </>
      );
    } else if (authMode === 'admin-login') {
      return (
        <AdminLogin 
          onBack={() => setAuthMode('landing')}
          onLoginSuccess={() => {
            setIsAdmin(true);
            setCurrentPage('admin');
          }}
        />
      );
    } else if (authMode === 'login') {
      return (
        <>
          <Login onSwitchToSignup={() => setAuthMode('signup')} />
          <WhatsAppButton />
        </>
      );
    } else {
      return (
        <>
          <Signup 
            onSwitchToLogin={() => setAuthMode('login')}
            onSignupSuccess={() => setAuthMode('login')}
          />
          <WhatsAppButton />
        </>
      );
    }
  }

  // Check if user is admin (based on email)
  const userIsAdmin = user.email === 'admin@gravity.com' || isAdmin;

  // If user is admin, show admin panel
  if (userIsAdmin) {
    return (
      <>
        <AdminPanel onBack={async () => {
          await signOut();
          setIsAdmin(false);
          setAuthMode('landing');
        }} />
        <WhatsAppButton />
      </>
    );
  }

  // If user is not approved, show pending message
  if (user.approved === false) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-orange-100 rounded-full mb-6">
            <svg className="w-10 h-10 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-gray-900 mb-4">Account Pending Approval</h2>
          <p className="text-gray-600 mb-6">
            Your account is currently under review. You will receive access to the platform once an administrator approves your account. 
            This usually takes 24-48 hours.
          </p>
          <button
            onClick={async () => {
              await signOut();
              setAuthMode('landing');
            }}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-shadow"
          >
            Back to Home
          </button>
        </div>
        <WhatsAppButton />
      </div>
    );
  }

  const handleNavigate = (page: string, chapterId?: string) => {
    if (chapterId) {
      setCurrentChapterId(chapterId);
    }
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onNavigate={handleNavigate} />;
      case 'chapter-player':
        return currentChapterId ? (
          <ChapterPlayer
            chapterId={currentChapterId}
            onBack={() => {
              setCurrentChapterId(null);
              setCurrentPage('dashboard');
            }}
          />
        ) : (
          <Dashboard onNavigate={handleNavigate} />
        );
      case 'live-class':
        return <LiveClass onBack={() => setCurrentPage('dashboard')} />;
      case 'recorded-class':
        return <RecordedClass onBack={() => setCurrentPage('dashboard')} />;
      case 'study-notes':
        return <StudyNotes onBack={() => setCurrentPage('dashboard')} />;
      case 'quiz':
        return <Quiz onBack={() => setCurrentPage('dashboard')} />;
      case 'watch-history':
        return <WatchHistory onBack={() => setCurrentPage('dashboard')} />;
      case 'updates':
        return <Updates onBack={() => setCurrentPage('dashboard')} />;
      case 'profile':
        return <Profile onBack={() => setCurrentPage('dashboard')} />;
      case 'ask-doubt':
        return <AskDoubt onBack={() => setCurrentPage('dashboard')} />;
      default:
        return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <>
      <div className="min-h-screen">{renderPage()}</div>
      <WhatsAppButton />
    </>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
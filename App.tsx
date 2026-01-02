
import React, { useState, useEffect, createContext, useContext } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { User, UserRole } from './types';
import { mockApi } from './services/mockApi';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import JobBoard from './pages/JobBoard';
import JobDetails from './pages/JobDetails';
import PostJob from './pages/PostJob';
import ChatPage from './pages/ChatPage';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';
import ErrorBoundary from './components/ErrorBoundary';

// Auth Context
interface AuthContextType {
  user: User | null;
  login: (email: string, password?: string) => void;
  register: (name: string, email: string, password: string, role: UserRole) => void;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
  refreshUser: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

const ProtectedRoute = ({ children, roles }: { children: React.ReactNode, roles?: UserRole[] }) => {
  const { user, logout, isLoading } = useAuth();
  
  useEffect(() => {
    if (user?.isSuspended) {
      alert("This account has been suspended by an administrator. You will be logged out.");
      logout();
    }
  }, [user?.isSuspended, logout]);

  if (isLoading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  
  if (!user || user.isSuspended) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  
  return <>{children}</>;
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const handleRefreshUser = () => {
    const loggedUser = mockApi.getCurrentUser();
    if (loggedUser) {
      if (loggedUser.isSuspended) {
        mockApi.logout();
        setUser(null);
      } else {
        setUser(loggedUser);
      }
    } else {
      setUser(null);
    }
  };

  useEffect(() => {
    handleRefreshUser();
    setIsLoading(false);

    // Sync state across multiple tabs if using the same browser session
    const syncSession = (e: StorageEvent) => {
      if (e.key === 'lh_current_user' || e.key === 'lh_users') {
        handleRefreshUser();
      }
    };
    window.addEventListener('storage', syncSession);
    return () => window.removeEventListener('storage', syncSession);
  }, []);

  const handleLogin = (email: string, password?: string) => {
    try {
      const user = mockApi.login(email, password);
      if (user) {
        setUser(user);
        navigate('/dashboard');
      } else {
        throw new Error("Invalid email or password");
      }
    } catch (err: any) {
      throw err;
    }
  };

  const handleRegister = (name: string, email: string, password: string, role: UserRole) => {
    const newUser = mockApi.register(name, email, password, role);
    setUser(newUser);
    mockApi.login(email, password); 
    navigate('/dashboard');
  };

  const handleLogout = () => {
    mockApi.logout();
    setUser(null);
    navigate('/');
  };

  const handleUpdateUser = (data: Partial<User>) => {
    if (user) {
      const updated = mockApi.updateUserProfile(user.id, data);
      setUser(updated);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login: handleLogin, 
      register: handleRegister, 
      logout: handleLogout, 
      updateUser: handleUpdateUser, 
      refreshUser: handleRefreshUser,
      isLoading 
    }}>
      <ErrorBoundary>
        <div className="min-h-screen flex flex-col text-slate-900">
          <Navbar />
          <div className="flex flex-1 pt-16 overflow-hidden">
            {user && <Sidebar />}
            <main className={`flex-1 overflow-y-auto custom-scroll p-4 md:p-8 ${user ? 'bg-slate-50' : 'bg-white'}`}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } />
                <Route path="/jobs" element={<JobBoard />} />
                <Route path="/jobs/:id" element={<JobDetails />} />
                <Route path="/post-job" element={
                  <ProtectedRoute roles={[UserRole.CLIENT, UserRole.ADMIN]}>
                    <PostJob />
                  </ProtectedRoute>
                } />
                <Route path="/chat/:receiverId?" element={
                  <ProtectedRoute>
                    <ChatPage />
                  </ProtectedRoute>
                } />
                <Route path="/profile" element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } />
                <Route path="/admin" element={
                  <ProtectedRoute roles={[UserRole.ADMIN]}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } />
              </Routes>
            </main>
          </div>
        </div>
      </ErrorBoundary>
    </AuthContext.Provider>
  );
};

export default App;

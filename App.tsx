import React from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import Dashboard from './pages/Dashboard';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import UploadCourse from './pages/UploadCourse';
import Payment from './pages/Payment';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';

// Layout wrapper to conditionally hide navbar/footer on Dashboard/Auth pages if desired
// For this app: 
// - Home, About, Courses, CourseDetail, UploadCourse: Standard Layout (Nav + Footer)
// - Dashboard: Own Layout (Sidebar)
// - Auth: No Layout (Centered Card)
// - Payment: Standard Layout (Simplified context usually better, but keeping standard for consistency)

const LayoutWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/dashboard');
  const isAuth = location.pathname === '/signin' || location.pathname === '/signup';

  if (isDashboard || isAuth) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col min-h-screen font-sans">
      <Navbar />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <LayoutWrapper>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/course/:id" element={<CourseDetail />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/upload-course" element={<UploadCourse />} />
              <Route path="/payment/:id" element={<Payment />} />
              <Route path="/signin" element={<SignIn />} />
              <Route path="/signup" element={<SignUp />} />
              {/* Fallback to Home for now */}
              <Route path="*" element={<Home />} />
            </Routes>
          </LayoutWrapper>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
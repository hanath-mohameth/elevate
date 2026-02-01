import React, { useState, useEffect } from 'react';
import { NOTIFICATIONS } from '../constants';
import CourseCard from '../components/CourseCard';
import NotificationPanel from '../components/NotificationPanel';
import { LayoutDashboard, BookOpen, Settings, LogOut, Bell, Search, Menu, Upload, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, getDocs, documentId } from 'firebase/firestore';
import { Course } from '../types';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [myCourses, setMyCourses] = useState<Course[]>([]);
  
  // Notification State
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const fetchEnrolledCourses = async () => {
        if (!currentUser) return;
        
        try {
            // 1. Get Enrollments
            const q = query(collection(db, 'enrollments'), where('userId', '==', currentUser.uid));
            const enrollmentSnaps = await getDocs(q);
            const courseIds = enrollmentSnaps.docs.map(doc => doc.data().courseId);

            if (courseIds.length > 0) {
                // 2. Get Courses
                // Firestore 'in' query supports up to 10 items. For prod, might need batching or separate queries.
                const coursesQuery = query(collection(db, 'courses'), where(documentId(), 'in', courseIds.slice(0, 10)));
                const courseSnaps = await getDocs(coursesQuery);
                const courses = courseSnaps.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course));
                setMyCourses(courses);
            } else {
                setMyCourses([]);
            }
        } catch (error) {
            console.error("Error fetching courses:", error);
        }
    };
    fetchEnrolledCourses();
  }, [currentUser]);

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
        const val = e.currentTarget.value;
        if (val.trim()) {
            navigate(`/courses?q=${encodeURIComponent(val)}`);
        }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/signin');
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const userName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'User';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 flex">
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
            className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar Navigation */}
      <aside className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 flex flex-col`}>
        <div className="p-6 border-b border-slate-100 dark:border-slate-800">
            <Link to="/" className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-indigo-600 dark:from-primary-400 dark:to-indigo-400">
              Elevate
            </Link>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
            <button 
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
                <LayoutDashboard size={20} />
                Dashboard
            </button>
            <button 
                onClick={() => setActiveTab('courses')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'courses' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
                <BookOpen size={20} />
                My Courses
            </button>
            
            <div className="pt-4 pb-2 px-4">
               <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Teach on Elevate</p>
            </div>
            
            <Link 
                to="/ai-course-creator"
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/10 hover:bg-indigo-100 dark:hover:bg-indigo-900/20 transition-colors"
            >
                <Sparkles size={20} />
                AI Course Creator
            </Link>
            <Link 
                to="/upload-course"
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
                <Upload size={20} />
                Manual Upload
            </Link>

            <div className="pt-4 pb-2 px-4">
               <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Account</p>
            </div>

            <button 
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'settings' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
                <Settings size={20} />
                Settings
            </button>
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
            <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
                <LogOut size={20} />
                Log Out
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
                <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300">
                    <Menu size={24} />
                </button>
                <h2 className="text-xl font-bold text-slate-800 dark:text-white capitalize">{activeTab.replace('-', ' ')}</h2>
            </div>
            
            <div className="flex items-center gap-4">
                <div className="hidden md:flex relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search courses..." 
                        onKeyDown={handleSearch}
                        className="pl-10 pr-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-64 transition-all"
                    />
                </div>
                
                {/* Notification Bell */}
                <div className="relative">
                    <button 
                        onClick={() => setShowNotifications(!showNotifications)}
                        className={`p-2 relative rounded-full transition-colors ${showNotifications ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                    >
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="absolute top-1 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-900 animate-pulse"></span>
                        )}
                    </button>

                    {showNotifications && (
                        <div className="absolute right-0 top-full mt-4 z-50 transform origin-top-right">
                            <NotificationPanel 
                                notifications={notifications} 
                                onMarkAllRead={markAllAsRead}
                                onClose={() => setShowNotifications(false)}
                            />
                        </div>
                    )}
                </div>

                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary-500 to-indigo-500 flex items-center justify-center text-white font-bold shadow-lg shadow-primary-500/30 uppercase">
                    {userName.charAt(0)}
                </div>
            </div>
        </header>

        <div className="p-4 sm:p-8 max-w-7xl mx-auto">
            {activeTab === 'dashboard' && (
                <div className="space-y-8">
                    {/* Welcome Banner */}
                    <div className="bg-gradient-to-r from-primary-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl shadow-primary-900/20 relative overflow-hidden">
                        <div className="relative z-10">
                            <h1 className="text-3xl font-bold mb-2">Welcome back, {userName}! 👋</h1>
                            <p className="text-primary-100 mb-6 max-w-xl">You've enrolled in {myCourses.length} courses. Keep learning and growing!</p>
                            <button onClick={() => setActiveTab('courses')} className="px-6 py-2.5 bg-white text-primary-700 font-bold rounded-lg shadow-sm hover:shadow-md hover:bg-gray-50 transition-all">
                                Continue Learning
                            </button>
                        </div>
                        <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-10 translate-y-10">
                            <BookOpen size={250} />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Your Courses</h3>
                            <button 
                                onClick={() => setActiveTab('courses')}
                                className="text-primary-600 dark:text-primary-400 text-sm font-medium hover:underline"
                            >
                                View All
                            </button>
                        </div>
                        {myCourses.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {myCourses.map(course => (
                                    <CourseCard key={course.id} course={course} isEnrolled={true} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 border-dashed">
                                <p className="text-slate-500 dark:text-slate-400 mb-4">You haven't enrolled in any courses yet.</p>
                                <Link to="/courses" className="text-primary-600 font-medium hover:underline">Browse Catalog</Link>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'courses' && (
                <div className="space-y-6">
                     <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">My Learning</h1>
                     {myCourses.length > 0 ? (
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {myCourses.map(course => (
                                    <CourseCard key={course.id} course={course} isEnrolled={true} />
                                ))}
                         </div>
                     ) : (
                        <div className="text-center py-12">
                            <p className="text-slate-500 dark:text-slate-400">No active courses found.</p>
                        </div>
                     )}
                </div>
            )}

            {activeTab === 'settings' && (
                <div className="max-w-2xl bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Account Settings</h2>
                    <form className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Display Name</label>
                            <input 
                                type="text" 
                                placeholder={userName}
                                className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Email Address</label>
                            <input 
                                type="email" 
                                value={currentUser?.email || ''} 
                                disabled
                                className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 text-slate-500 dark:text-slate-400 cursor-not-allowed"
                            />
                        </div>

                        <div className="pt-4">
                            <button type="button" className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors">
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
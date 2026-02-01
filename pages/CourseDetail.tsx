import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, CheckCircle, Lock, FileText, Download, ChevronLeft, ChevronDown, ChevronUp, MessageCircle, Clock, Award, PlayCircle, ShoppingCart, Send, Bot, User as UserIcon, Sparkles } from 'lucide-react';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Course } from '../types';
import { GoogleGenAI, Chat } from "@google/genai";

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

const CourseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'qa' | 'notes'>('overview');
  const [activeSection, setActiveSection] = useState<number | null>(0);
  const [loading, setLoading] = useState(true);

  // Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const chatSessionRef = useRef<Chat | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
        if (!id) return;
        setLoading(true);
        try {
            // Fetch Course
            const docRef = doc(db, 'courses', id);
            const docSnap = await getDoc(docRef);
            
            if (docSnap.exists()) {
                setCourse({ id: docSnap.id, ...docSnap.data() } as Course);
            }

            // Check Enrollment
            if (currentUser) {
                const q = query(
                    collection(db, 'enrollments'), 
                    where('userId', '==', currentUser.uid),
                    where('courseId', '==', id)
                );
                const querySnapshot = await getDocs(q);
                if (!querySnapshot.empty) {
                    setIsEnrolled(true);
                }
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };
    fetchData();
  }, [id, currentUser]);

  // Scroll to bottom of chat
  useEffect(() => {
    if (activeTab === 'qa' && chatEndRef.current) {
        chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, activeTab]);

  // Reset chat when course changes
  useEffect(() => {
    chatSessionRef.current = null;
    setChatMessages([]);
  }, [id]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!chatInput.trim() || !course) return;

    const userMessage = chatInput.trim();
    setChatMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setChatInput('');
    setIsThinking(true);

    try {
        if (!chatSessionRef.current) {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            // Build context from course data
            const curriculum = course.curriculum || [];
            const curriculumText = curriculum.map(s => 
                `Section: ${s.title}\n` + 
                s.lessons.map(l => `- Lesson: ${l.title} (${l.description || 'No description'})`).join('\n')
            ).join('\n\n');

            const systemInstruction = `You are an AI teaching assistant for the course "${course.title}". 
            Your goal is to answer student questions based strictly on the course content provided below.
            
            Course Description:
            ${course.description}
            
            Curriculum Structure:
            ${curriculumText}
            
            Instructions:
            1. Answer based ONLY on the provided course content (description and curriculum topics).
            2. If the answer is not in the course material, politely say: "I can only answer questions related to the content covered in this course."
            3. Be concise, encouraging, and helpful.
            4. If relevant, mention specific sections or lessons where the user can find more info.`;

            chatSessionRef.current = ai.chats.create({
                model: 'gemini-3-flash-preview',
                config: {
                    systemInstruction: systemInstruction,
                }
            });
        }

        // Add empty model message for streaming
        setChatMessages(prev => [...prev, { role: 'model', text: '' }]);
        
        const result = await chatSessionRef.current.sendMessageStream({ message: userMessage });
        
        let fullText = '';
        for await (const chunk of result) {
            const text = chunk.text;
            if (text) {
                fullText += text;
                setChatMessages(prev => {
                    const newMessages = [...prev];
                    const lastMsg = newMessages[newMessages.length - 1];
                    if (lastMsg && lastMsg.role === 'model') {
                        lastMsg.text = fullText;
                    }
                    return newMessages;
                });
            }
        }

    } catch (error) {
        console.error("Error sending message to AI:", error);
        setChatMessages(prev => {
            const newMessages = [...prev];
            const lastMsg = newMessages[newMessages.length - 1];
            if (lastMsg && lastMsg.role === 'model' && !lastMsg.text) {
                lastMsg.text = "Sorry, I encountered an error while processing your request. Please try again.";
            }
            return newMessages;
        });
    } finally {
        setIsThinking(false);
    }
  };

  if (loading) {
     return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div></div>;
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Course not found</h2>
          <Link to="/courses" className="text-primary-600 hover:underline">Return to Courses</Link>
        </div>
      </div>
    );
  }

  // Use curriculum from Firestore or Fallback
  const curriculum = course.curriculum || [
    {
      title: 'Introduction',
      duration: '45 min',
      lessons: [
        { title: 'Welcome to the Course', duration: '5:00', completed: isEnrolled, locked: !isEnrolled },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* Top Navigation Bar for Course Context */}
      <div className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <Link to={isEnrolled ? "/dashboard" : "/courses"} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium">
                <ChevronLeft size={16} />
                {isEnrolled ? "Back to Dashboard" : "Back to Courses"}
            </Link>
            <h1 className="hidden md:block font-bold truncate max-w-lg">{course.title}</h1>
            {isEnrolled && (
                <div className="flex items-center gap-4">
                    <div className="hidden sm:block text-xs font-medium text-slate-400">
                        Your Progress: <span className="text-white">0%</span>
                    </div>
                    <div className="w-24 sm:w-32 bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div className="bg-primary-500 h-full rounded-full" style={{ width: '0%' }}></div>
                    </div>
                </div>
            )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Video Player & Content */}
            <div className="lg:col-span-2 space-y-8">
                {/* Video Player Placeholder */}
                <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-2xl relative group">
                    <img 
                        src={course.thumbnail} 
                        alt="Video Thumbnail" 
                        className={`w-full h-full object-cover ${isEnrolled ? 'opacity-60' : 'opacity-40 blur-sm'}`}
                    />
                    {isEnrolled ? (
                         <div className="absolute inset-0 flex items-center justify-center">
                            <button className="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center shadow-lg shadow-primary-600/30 group-hover:scale-110 transition-transform cursor-pointer">
                                <Play className="w-8 h-8 text-white fill-white ml-1" />
                            </button>
                        </div>
                    ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                            <div className="bg-slate-900/80 backdrop-blur-md p-6 rounded-2xl border border-slate-700 max-w-sm">
                                <Lock size={32} className="text-white mx-auto mb-3" />
                                <h3 className="text-white font-bold text-lg mb-2">This course is locked</h3>
                                <p className="text-slate-300 text-sm mb-4">Enroll now to get full access to all lessons, resources, and certification.</p>
                                <Link to={`/payment/${course.id}`} className="block w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold transition-colors">
                                    Enroll for {course.price}
                                </Link>
                            </div>
                        </div>
                    )}
                   
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                        <h3 className="text-white font-medium text-lg">{isEnrolled ? "Welcome to the Course" : "Preview: Course Introduction"}</h3>
                    </div>
                </div>

                {/* Content Tabs */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden min-h-[500px] flex flex-col">
                    <div className="flex border-b border-slate-200 dark:border-slate-800 shrink-0">
                        <button 
                            onClick={() => setActiveTab('overview')}
                            className={`flex-1 py-4 text-sm font-bold text-center border-b-2 transition-colors ${activeTab === 'overview' ? 'border-primary-600 text-primary-600 dark:text-primary-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'}`}
                        >
                            Overview
                        </button>
                        <button 
                             onClick={() => setActiveTab('qa')}
                            className={`flex-1 py-4 text-sm font-bold text-center border-b-2 transition-colors ${activeTab === 'qa' ? 'border-primary-600 text-primary-600 dark:text-primary-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'}`}
                        >
                            AI Tutor <span className="ml-1 text-[10px] bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 px-1.5 py-0.5 rounded-full">BETA</span>
                        </button>
                        <button 
                             onClick={() => setActiveTab('notes')}
                            className={`flex-1 py-4 text-sm font-bold text-center border-b-2 transition-colors ${activeTab === 'notes' ? 'border-primary-600 text-primary-600 dark:text-primary-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'}`}
                        >
                            Resources
                        </button>
                    </div>

                    <div className="flex-1 relative">
                        {activeTab === 'overview' && (
                            <div className="p-6 md:p-8 space-y-6 animate-in fade-in duration-300">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">About this course</h3>
                                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                        {course.description || "No description available."}
                                    </p>
                                </div>
                                
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-y border-slate-100 dark:border-slate-800">
                                    <div className="space-y-1">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Instructor</p>
                                        <p className="font-semibold text-slate-900 dark:text-white">{course.instructor}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Modules</p>
                                        <p className="font-semibold text-slate-900 dark:text-white">{curriculum.length}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Category</p>
                                        <p className="font-semibold text-slate-900 dark:text-white">{course.category}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Rating</p>
                                        <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                                            {course.rating} <span className="text-yellow-400">★</span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'qa' && (
                             <div className="flex flex-col h-[500px] animate-in fade-in duration-300">
                                {chatMessages.length === 0 ? (
                                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                                        <div className="w-16 h-16 bg-primary-50 dark:bg-primary-900/20 rounded-2xl flex items-center justify-center mb-4 text-primary-600 dark:text-primary-400">
                                            <Sparkles size={32} />
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Ask the AI Tutor</h3>
                                        <p className="text-slate-500 dark:text-slate-400 max-w-sm">
                                            I've studied all {curriculum.length} modules of this course. Ask me anything about the lessons!
                                        </p>
                                        <div className="mt-6 flex flex-wrap justify-center gap-2">
                                            <button 
                                                onClick={() => { setChatInput("Summarize this course for me"); }}
                                                className="text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-full transition-colors"
                                            >
                                                Summarize course
                                            </button>
                                            <button 
                                                onClick={() => { setChatInput("What are the key takeaways?"); }}
                                                className="text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-full transition-colors"
                                            >
                                                Key takeaways
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                        {chatMessages.map((msg, idx) => (
                                            <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                                {msg.role === 'model' && (
                                                    <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center shrink-0 mt-1">
                                                        <Bot size={16} className="text-primary-600 dark:text-primary-400" />
                                                    </div>
                                                )}
                                                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                                                    msg.role === 'user' 
                                                    ? 'bg-primary-600 text-white rounded-br-none' 
                                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none'
                                                }`}>
                                                    {msg.text}
                                                </div>
                                                {msg.role === 'user' && (
                                                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center shrink-0 mt-1">
                                                        <UserIcon size={16} className="text-slate-500 dark:text-slate-400" />
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                        {isThinking && (
                                            <div className="flex gap-3 justify-start">
                                                <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center shrink-0 mt-1">
                                                    <Bot size={16} className="text-primary-600 dark:text-primary-400" />
                                                </div>
                                                <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-1.5">
                                                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                                                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100"></div>
                                                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200"></div>
                                                </div>
                                            </div>
                                        )}
                                        <div ref={chatEndRef}></div>
                                    </div>
                                )}
                                
                                <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                                    <form onSubmit={handleSendMessage} className="relative">
                                        <input 
                                            type="text" 
                                            value={chatInput}
                                            onChange={(e) => setChatInput(e.target.value)}
                                            placeholder="Ask a question about this course..."
                                            disabled={isThinking}
                                            className="w-full pl-4 pr-12 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none text-slate-900 dark:text-white disabled:opacity-50"
                                        />
                                        <button 
                                            type="submit" 
                                            disabled={!chatInput.trim() || isThinking}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:bg-slate-400"
                                        >
                                            <Send size={16} />
                                        </button>
                                    </form>
                                    <p className="text-xs text-center text-slate-400 mt-2">
                                        AI can make mistakes. Please verify important information.
                                    </p>
                                </div>
                             </div>
                        )}

                         {activeTab === 'notes' && (
                             <div className="p-6 md:p-8 space-y-4 animate-in fade-in duration-300">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Downloadable Resources</h3>
                                {[1, 2].map((i) => (
                                    <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-primary-500 dark:hover:border-primary-500 transition-colors group cursor-pointer">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg">
                                                <FileText size={24} />
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-slate-900 dark:text-white group-hover:text-primary-600 transition-colors">Course Resources Part {i}</h4>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">PDF • 1.2 MB</p>
                                            </div>
                                        </div>
                                        <button className="p-2 text-slate-400 hover:text-primary-600 transition-colors">
                                            <Download size={20} />
                                        </button>
                                    </div>
                                ))}
                             </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Right Column: Curriculum */}
            <div className="lg:col-span-1">
                {!isEnrolled && (
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-primary-100 dark:border-primary-900/50 overflow-hidden mb-6 sticky top-24 z-20">
                         <div className="p-6">
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{course.price}</h2>
                            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 line-through">$199.99 <span className="text-green-500 font-medium ml-2 no-underline">50% off</span></p>
                            
                            <Link 
                                to={`/payment/${course.id}`}
                                className="block w-full py-3.5 bg-primary-600 hover:bg-primary-700 text-white text-center font-bold rounded-xl shadow-lg shadow-primary-500/25 transition-all mb-4 flex items-center justify-center gap-2"
                            >
                                <ShoppingCart size={20} /> Enroll Now
                            </Link>
                            
                            <p className="text-center text-xs text-slate-500 dark:text-slate-400 mb-4">30-Day Money-Back Guarantee</p>
                            
                            <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                                <div className="flex items-start gap-3">
                                    <CheckCircle size={18} className="text-green-500 shrink-0 mt-0.5" />
                                    <span>Full Lifetime Access</span>
                                </div>
                                <div className="flex items-start gap-3">
                                    <CheckCircle size={18} className="text-green-500 shrink-0 mt-0.5" />
                                    <span>Access on Mobile and TV</span>
                                </div>
                                <div className="flex items-start gap-3">
                                    <CheckCircle size={18} className="text-green-500 shrink-0 mt-0.5" />
                                    <span>Certificate of Completion</span>
                                </div>
                            </div>
                         </div>
                    </div>
                )}

                <div className={`bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden ${isEnrolled ? 'sticky top-24' : ''}`}>
                    <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                        <h2 className="font-bold text-lg text-slate-900 dark:text-white">Course Content</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{curriculum.length} Sections</p>
                    </div>
                    
                    <div className="max-h-[calc(100vh-250px)] overflow-y-auto">
                        {curriculum.map((section: any, idx: number) => (
                            <div key={idx} className="border-b border-slate-100 dark:border-slate-800 last:border-0">
                                <button 
                                    onClick={() => setActiveSection(activeSection === idx ? null : idx)}
                                    className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                                >
                                    <div>
                                        <h3 className="font-semibold text-sm text-slate-900 dark:text-white">{section.title}</h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{section.lessons?.length || 0} Lessons</p>
                                    </div>
                                    {activeSection === idx ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                                </button>
                                
                                {activeSection === idx && section.lessons && (
                                    <div className="bg-white dark:bg-slate-900">
                                        {section.lessons.map((lesson: any, lIdx: number) => (
                                            <button 
                                                key={lIdx} 
                                                className={`w-full flex items-center gap-3 p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${!isEnrolled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                                                disabled={!isEnrolled}
                                            >
                                                <div className="shrink-0">
                                                    {!isEnrolled ? (
                                                        <Lock size={18} className="text-slate-300 dark:text-slate-600" />
                                                    ) : (
                                                        <PlayCircle size={18} className="text-primary-600" />
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className={`text-sm font-medium truncate ${isEnrolled ? 'text-slate-700 dark:text-slate-200' : 'text-slate-500 dark:text-slate-500'}`}>
                                                        {lesson.title}
                                                    </p>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                    
                    <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                        <div className="flex items-center justify-center gap-2 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900/50">
                             <Award className="text-indigo-600 dark:text-indigo-400" size={20} />
                             <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">Certificate available upon completion</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
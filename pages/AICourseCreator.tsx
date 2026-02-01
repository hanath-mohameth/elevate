import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, BookOpen, Layers, Clock, ArrowLeft, Save, AlertCircle, CheckCircle, Wand2 } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

const AICourseCreator: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('Beginner');
  const [moduleCount, setModuleCount] = useState(4);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [generatedCourse, setGeneratedCourse] = useState<any>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setIsLoading(true);
    setError('');
    setGeneratedCourse(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const prompt = `Create a comprehensive online course curriculum for a course about "${topic}" designed for a "${audience}" audience. The course should have approximately ${moduleCount} modules.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              courseTitle: { type: Type.STRING },
              courseDescription: { type: Type.STRING },
              estimatedDuration: { type: Type.STRING },
              modules: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    lessons: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          title: { type: Type.STRING },
                          description: { type: Type.STRING }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      });

      if (response.text) {
        const data = JSON.parse(response.text);
        setGeneratedCourse(data);
      } else {
        throw new Error("No content generated");
      }

    } catch (err: any) {
      console.error(err);
      setError('Failed to generate course. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!generatedCourse || !currentUser) return;

    try {
        await addDoc(collection(db, "courses"), {
            title: generatedCourse.courseTitle,
            description: generatedCourse.courseDescription,
            category: 'Development', // Default category for AI courses
            price: '$49.99', // Default price
            instructor: currentUser.displayName || 'AI Assistant',
            instructorId: currentUser.uid,
            thumbnail: `https://picsum.photos/seed/${Date.now()}/600/400`,
            rating: 0,
            students: 0,
            curriculum: generatedCourse.modules,
            createdAt: new Date().toISOString()
        });
        navigate('/dashboard');
    } catch (err: any) {
        console.error("Error saving course:", err);
        setError("Failed to save course. Check your permissions.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <button 
          onClick={() => navigate('/dashboard')} 
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <span className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                <Sparkles size={28} />
              </span>
              AI Course Creator
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2 ml-1">
              Transform your ideas into a structured curriculum in seconds.
            </p>
          </div>
          {generatedCourse && (
             <button 
               onClick={handleSave}
               className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg shadow-green-500/20 transition-all flex items-center gap-2"
             >
               <Save size={20} /> Save Draft
             </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm sticky top-24">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Course Details</h2>
              
              <form onSubmit={handleGenerate} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    What do you want to teach?
                  </label>
                  <input 
                    type="text" 
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Digital Photography, Python Basics" 
                    required
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" 
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Target Audience
                  </label>
                  <select 
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none appearance-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Number of Modules
                  </label>
                  <input 
                    type="number" 
                    min={1} 
                    max={10} 
                    value={moduleCount}
                    onChange={(e) => setModuleCount(parseInt(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" 
                  />
                </div>

                {error && (
                  <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm flex items-start gap-2">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={isLoading}
                  className={`w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 ${isLoading ? 'opacity-70 cursor-wait' : 'hover:scale-[1.02]'}`}
                >
                  {isLoading ? (
                    <>
                      <Wand2 className="animate-spin" size={20} /> Generating...
                    </>
                  ) : (
                    <>
                      <Wand2 size={20} /> Generate Course
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Result Panel */}
          <div className="lg:col-span-2 space-y-6">
            {!generatedCourse && !isLoading && (
               <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 border-dashed flex flex-col items-center justify-center text-center h-full min-h-[400px]">
                  <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                     <Layers className="text-slate-300 dark:text-slate-600" size={40} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Ready to create?</h3>
                  <p className="text-slate-500 dark:text-slate-400 max-w-sm">
                    Enter your course details on the left and let our AI build a structured curriculum for you in seconds.
                  </p>
               </div>
            )}

            {isLoading && (
               <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center h-full min-h-[400px]">
                  <div className="w-20 h-20 mb-6 relative">
                     <div className="absolute inset-0 bg-indigo-500 rounded-full opacity-20 animate-ping"></div>
                     <div className="relative z-10 w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center">
                        <Sparkles className="text-indigo-600 dark:text-indigo-400 animate-pulse" size={32} />
                     </div>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Designing your curriculum...</h3>
                  <p className="text-slate-500 dark:text-slate-400">
                    We're structuring modules, defining lessons, and crafting descriptions.
                  </p>
               </div>
            )}

            {generatedCourse && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-500">
                {/* Course Header */}
                <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none">
                       <BookOpen size={200} />
                   </div>
                   <div className="relative z-10">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-bold uppercase tracking-wide mb-4">
                        <CheckCircle size={14} /> AI Generated
                      </div>
                      <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">{generatedCourse.courseTitle}</h2>
                      <p className="text-slate-600 dark:text-slate-300 text-lg leading-relaxed mb-6">
                        {generatedCourse.courseDescription}
                      </p>
                      <div className="flex items-center gap-6 text-sm font-medium text-slate-500 dark:text-slate-400">
                         <div className="flex items-center gap-2">
                            <Layers size={18} />
                            {generatedCourse.modules.length} Modules
                         </div>
                         <div className="flex items-center gap-2">
                            <Clock size={18} />
                            {generatedCourse.estimatedDuration}
                         </div>
                      </div>
                   </div>
                </div>

                {/* Modules */}
                <div className="space-y-4">
                   <h3 className="text-xl font-bold text-slate-900 dark:text-white ml-1">Curriculum Breakdown</h3>
                   {generatedCourse.modules.map((module: any, idx: number) => (
                      <div key={idx} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-indigo-200 dark:hover:border-indigo-900 transition-colors">
                         <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                            <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-3">
                               <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-sm">
                                 {idx + 1}
                               </span>
                               {module.title}
                            </h4>
                         </div>
                         <div className="p-6 space-y-4">
                            {module.lessons.map((lesson: any, lIdx: number) => (
                               <div key={lIdx} className="flex gap-4">
                                  <div className="mt-1.5 w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600 shrink-0"></div>
                                  <div>
                                     <h5 className="font-semibold text-slate-900 dark:text-slate-200 text-sm mb-1">{lesson.title}</h5>
                                     <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{lesson.description}</p>
                                  </div>
                               </div>
                            ))}
                         </div>
                      </div>
                   ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AICourseCreator;
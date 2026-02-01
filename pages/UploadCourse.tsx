import React, { useState } from 'react';
import { Upload, Plus, Trash2, Video, FileText, Image as ImageIcon, Save, CheckCircle, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

const UploadCourse: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Development');
  const [price, setPrice] = useState('');
  const [sections, setSections] = useState([{ title: 'Introduction', lessons: [{ title: 'Welcome' }] }]);
  
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState('');

  const addSection = () => {
    setSections([...sections, { title: 'New Section', lessons: [] }]);
  };

  const updateSectionTitle = (index: number, newTitle: string) => {
    const newSections = [...sections];
    newSections[index].title = newTitle;
    setSections(newSections);
  };

  const deleteSection = (index: number) => {
    const newSections = sections.filter((_, i) => i !== index);
    setSections(newSections);
  };

  const addLesson = (sectionIndex: number) => {
    const newSections = [...sections];
    newSections[sectionIndex].lessons.push({ title: 'New Lesson' });
    setSections(newSections);
  };

  const updateLessonTitle = (sectionIndex: number, lessonIndex: number, newTitle: string) => {
    const newSections = [...sections];
    newSections[sectionIndex].lessons[lessonIndex].title = newTitle;
    setSections(newSections);
  };

  const deleteLesson = (sectionIndex: number, lessonIndex: number) => {
    const newSections = [...sections];
    newSections[sectionIndex].lessons = newSections[sectionIndex].lessons.filter((_, i) => i !== lessonIndex);
    setSections(newSections);
  };

  const handlePublish = async () => {
    if (!currentUser) return;
    if (!title || !price || !description) {
        setError('Please fill in all required fields.');
        return;
    }

    setIsPublishing(true);
    setError('');

    try {
        await addDoc(collection(db, "courses"), {
            title,
            description,
            category,
            price: `$${price}`,
            instructor: currentUser.displayName || 'Instructor',
            instructorId: currentUser.uid,
            thumbnail: `https://picsum.photos/seed/${Date.now()}/600/400`, // Placeholder thumbnail
            rating: 0,
            students: 0,
            curriculum: sections,
            createdAt: new Date().toISOString()
        });
        
        navigate('/dashboard');
    } catch (err: any) {
        console.error("Error adding course: ", err);
        setError('Failed to publish course. You might not have permission.');
    } finally {
        setIsPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Create New Course</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Fill in the details to publish your course to the world.</p>
          </div>
          <button 
             onClick={handlePublish}
             disabled={isPublishing}
             className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl shadow-lg shadow-primary-500/20 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-wait"
          >
             {isPublishing ? 'Publishing...' : <><Save size={20} /> Publish Course</>}
          </button>
        </div>

        {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm flex items-start gap-3">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Form Area */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Basic Info */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
               <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Basic Information</h3>
               <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Course Title</label>
                    <input 
                        type="text" 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Advanced React Patterns" 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Short Description</label>
                    <textarea 
                        rows={3} 
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Brief summary of your course..." 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none" 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-5">
                     <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Category</label>
                        <select 
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none appearance-none"
                        >
                            <option>Development</option>
                            <option>Design</option>
                            <option>Marketing</option>
                            <option>Business</option>
                            <option>Data Science</option>
                            <option>Photography</option>
                        </select>
                     </div>
                     <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Price ($)</label>
                        <input 
                            type="number" 
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            placeholder="49.99" 
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" 
                        />
                     </div>
                  </div>
               </div>
            </div>

            {/* Curriculum Builder */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Curriculum</h3>
                  <button onClick={addSection} className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1">
                      <Plus size={16} /> Add Section
                  </button>
               </div>
               
               <div className="space-y-6">
                   {sections.map((section, sIdx) => (
                       <div key={sIdx} className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                           <div className="bg-slate-50 dark:bg-slate-800 px-4 py-3 flex items-center gap-3">
                               <span className="font-bold text-slate-400">S{sIdx + 1}:</span>
                               <input 
                                  type="text" 
                                  value={section.title}
                                  onChange={(e) => updateSectionTitle(sIdx, e.target.value)}
                                  className="bg-transparent font-medium text-slate-900 dark:text-white outline-none w-full"
                               />
                               <button onClick={() => deleteSection(sIdx)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                           </div>
                           <div className="p-4 space-y-3 bg-white dark:bg-slate-900">
                               {section.lessons.map((lesson, lIdx) => (
                                   <div key={lIdx} className="flex items-center gap-3 pl-2 group">
                                       <Video size={16} className="text-slate-400" />
                                       <input 
                                          type="text" 
                                          value={lesson.title}
                                          onChange={(e) => updateLessonTitle(sIdx, lIdx, e.target.value)}
                                          className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:border-primary-500 outline-none"
                                       />
                                       <button onClick={() => deleteLesson(sIdx, lIdx)} className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-opacity"><Trash2 size={14} /></button>
                                   </div>
                               ))}
                               <button onClick={() => addLesson(sIdx)} className="w-full py-2 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-500 hover:border-primary-500 hover:text-primary-600 transition-colors flex items-center justify-center gap-1">
                                   <Plus size={14} /> Add Lesson
                               </button>
                           </div>
                       </div>
                   ))}
               </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
              {/* Media Upload */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Course Thumbnail</h3>
                  <div className="aspect-video bg-slate-50 dark:bg-slate-950 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl flex flex-col items-center justify-center p-6 text-center cursor-pointer hover:border-primary-500 transition-colors group">
                      <div className="w-12 h-12 bg-slate-200 dark:bg-slate-800 rounded-full flex items-center justify-center mb-3 group-hover:bg-primary-50 dark:group-hover:bg-primary-900/20 group-hover:text-primary-600">
                          <ImageIcon size={24} className="text-slate-400 group-hover:text-primary-600" />
                      </div>
                      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Click to upload image</p>
                      <p className="text-xs text-slate-400 mt-1">1280x720 recommended</p>
                  </div>
              </div>

              {/* Requirements */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Instructor Profile</h3>
                  <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-500 uppercase">
                          {currentUser?.displayName?.charAt(0) || currentUser?.email?.charAt(0)}
                      </div>
                      <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{currentUser?.displayName || 'Instructor'}</p>
                          <p className="text-xs text-slate-500">Course Creator</p>
                      </div>
                  </div>
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/10 rounded-lg text-sm text-blue-700 dark:text-blue-300 flex gap-2">
                      <CheckCircle size={16} className="shrink-0 mt-0.5" />
                      <span>Your instructor account is verified.</span>
                  </div>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadCourse;
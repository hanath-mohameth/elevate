import React from 'react';
import { Star, Users, PlayCircle, ShoppingCart } from 'lucide-react';
import { Course } from '../types';
import { Link } from 'react-router-dom';

interface CourseCardProps {
  course: Course;
  isEnrolled?: boolean;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, isEnrolled }) => {
  return (
    <div className="group bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-md hover:shadow-xl hover:shadow-primary-500/10 dark:hover:shadow-primary-900/20 border border-slate-100 dark:border-slate-700 transition-all duration-300 h-full flex flex-col">
      {/* Thumbnail */}
      <Link to={isEnrolled ? `/course/${course.id}` : `/course/${course.id}`} className="relative aspect-video overflow-hidden block">
        <img
          src={course.thumbnail}
          alt={course.title}
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <div className="bg-white/20 backdrop-blur-sm p-3 rounded-full hover:bg-white/30 transition-colors">
                 <PlayCircle className="text-white w-10 h-10 fill-white/20" />
            </div>
        </div>
        {!isEnrolled && (
          <div className="absolute top-3 right-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-semibold text-primary-700 dark:text-primary-300 shadow-sm">
            {course.category}
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
            <Link to={`/course/${course.id}`} className="font-bold text-lg text-slate-900 dark:text-white line-clamp-2 leading-tight group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
            {course.title}
            </Link>
        </div>
        
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{course.instructor}</p>

        {isEnrolled && course.progress !== undefined ? (
            <div className="mt-auto space-y-3">
                 <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span>{course.progress}% Complete</span>
                    <span>{course.completedLessons}/{course.totalLessons} Lessons</span>
                 </div>
                 <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                     <div 
                        className="bg-primary-500 h-full rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${course.progress}%` }}
                     ></div>
                 </div>
                 <Link to={`/course/${course.id}`} className="block w-full text-center mt-2 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm transition-colors">
                     Continue Learning
                 </Link>
            </div>
        ) : (
            <>
                 {/* Metadata */}
                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mb-4 mt-auto">
                <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                    <span className="font-medium text-slate-700 dark:text-slate-200">{course.rating}</span>
                </div>
                <div className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    <span>{(course.students / 1000).toFixed(1)}k students</span>
                </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700">
                  <span className="text-lg font-bold text-slate-900 dark:text-white">{course.price}</span>
                  <div className="flex gap-2">
                    <Link to={`/payment/${course.id}`} className="p-2 rounded-lg bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors" title="Enroll Now">
                        <ShoppingCart size={18} />
                    </Link>
                    <Link to={`/course/${course.id}`} className="text-slate-500 dark:text-slate-400 text-sm font-semibold flex items-center hover:text-slate-900 dark:hover:text-white transition-colors">
                        Details
                    </Link>
                  </div>
                </div>
            </>
        )}
       
      </div>
    </div>
  );
};

export default CourseCard;
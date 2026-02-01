import React from 'react';
import { TEAM } from '../constants';
import { Target, Users, Globe } from 'lucide-react';

const About: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">About Elevate</h1>
          <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
            We are on a mission to democratize education and make high-quality learning accessible to everyone, everywhere.
          </p>
        </div>
      </div>

      {/* Values */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm text-center">
                    <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mx-auto mb-6">
                        <Target size={28} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Our Mission</h3>
                    <p className="text-slate-600 dark:text-slate-400">To help people reach their full potential through accessible, affordable, and engaging online education.</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm text-center">
                    <div className="w-14 h-14 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-xl flex items-center justify-center mx-auto mb-6">
                        <Users size={28} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Community First</h3>
                    <p className="text-slate-600 dark:text-slate-400">We believe learning is better together. We foster a supportive community where students help students.</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm text-center">
                    <div className="w-14 h-14 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center mx-auto mb-6">
                        <Globe size={28} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Global Reach</h3>
                    <p className="text-slate-600 dark:text-slate-400">Breaking down geographical barriers to bring world-class instructors to learners in over 100 countries.</p>
                </div>
            </div>
        </div>
      </div>

      {/* Team */}
      <div className="py-20 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Meet the Team</h2>
            <p className="text-slate-600 dark:text-slate-400">The passionate people behind the platform.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {TEAM.map((member) => (
              <div key={member.id} className="text-center group">
                <div className="relative w-48 h-48 mx-auto mb-6 rounded-full overflow-hidden shadow-lg border-4 border-slate-50 dark:border-slate-800 group-hover:border-primary-500 transition-colors duration-300">
                  <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{member.name}</h3>
                <p className="text-primary-600 dark:text-primary-400 font-medium mb-3">{member.role}</p>
                <p className="text-slate-500 dark:text-slate-400 text-sm">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
import React from 'react';

export interface Lesson {
  title: string;
  duration?: string;
  completed?: boolean;
  locked?: boolean;
  description?: string;
}

export interface Section {
  title: string;
  lessons: Lesson[];
  duration?: string;
}

export interface Course {
  id: string;
  title: string;
  instructor: string;
  instructorId?: string;
  description?: string;
  thumbnail: string;
  rating: number;
  students: number;
  category: string;
  price: string;
  progress?: number; // Only for enrolled courses
  totalLessons?: number;
  completedLessons?: number;
  curriculum?: Section[];
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  avatar: string;
  content: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  image: string;
  bio: string;
}

export interface NavItem {
  label: string;
  path: string;
  icon?: React.ReactNode;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'info' | 'success' | 'alert';
}
import { Course, TeamMember, Testimonial, Notification } from './types';

export const CATEGORIES = ['All', 'Development', 'Design', 'Marketing', 'Data Science', 'Business', 'Photography'];

export const FEATURED_COURSES: Course[] = [
  {
    id: '1',
    title: 'Modern React & TypeScript Masterclass',
    instructor: 'Sarah Jenkins',
    thumbnail: 'https://picsum.photos/seed/react/600/400',
    rating: 4.9,
    students: 12400,
    category: 'Development',
    price: '$89.99'
  },
  {
    id: '2',
    title: 'UI/UX Design Fundamentals',
    instructor: 'Michael Chen',
    thumbnail: 'https://picsum.photos/seed/design/600/400',
    rating: 4.8,
    students: 8500,
    category: 'Design',
    price: '$79.99'
  },
  {
    id: '3',
    title: 'Digital Marketing Strategy 2024',
    instructor: 'Emma Wilson',
    thumbnail: 'https://picsum.photos/seed/marketing/600/400',
    rating: 4.7,
    students: 6200,
    category: 'Marketing',
    price: '$69.99'
  },
  {
    id: '4',
    title: 'Data Science for Beginners',
    instructor: 'Dr. James Miller',
    thumbnail: 'https://picsum.photos/seed/data/600/400',
    rating: 4.9,
    students: 15100,
    category: 'Data Science',
    price: '$99.99'
  }
];

export const ALL_COURSES: Course[] = [
  ...FEATURED_COURSES,
  {
    id: '5',
    title: 'Advanced Python Programming',
    instructor: 'Alex Rivera',
    thumbnail: 'https://picsum.photos/seed/python/600/400',
    rating: 4.8,
    students: 5300,
    category: 'Development',
    price: '$94.99'
  },
  {
    id: '6',
    title: 'Business Analytics 101',
    instructor: 'Robert Fox',
    thumbnail: 'https://picsum.photos/seed/business/600/400',
    rating: 4.6,
    students: 3200,
    category: 'Business',
    price: '$59.99'
  },
  {
    id: '7',
    title: 'Photography Masterclass: A Complete Guide',
    instructor: 'Jenny Wilson',
    thumbnail: 'https://picsum.photos/seed/photo/600/400',
    rating: 4.9,
    students: 8900,
    category: 'Photography',
    price: '$49.99'
  },
  {
    id: '8',
    title: 'Machine Learning A-Z',
    instructor: 'Dr. James Miller',
    thumbnail: 'https://picsum.photos/seed/ml/600/400',
    rating: 4.8,
    students: 11200,
    category: 'Data Science',
    price: '$129.99'
  },
  {
    id: '9',
    title: 'Figma UI Design Course',
    instructor: 'Michael Chen',
    thumbnail: 'https://picsum.photos/seed/figma/600/400',
    rating: 4.7,
    students: 6700,
    category: 'Design',
    price: '$84.99'
  },
  {
    id: '10',
    title: 'SEO & Content Marketing',
    instructor: 'Emma Wilson',
    thumbnail: 'https://picsum.photos/seed/seo/600/400',
    rating: 4.5,
    students: 4100,
    category: 'Marketing',
    price: '$54.99'
  }
];

export const MY_COURSES: Course[] = [
  {
    id: '1',
    title: 'Modern React & TypeScript Masterclass',
    instructor: 'Sarah Jenkins',
    thumbnail: 'https://picsum.photos/seed/react/600/400',
    rating: 4.9,
    students: 12400,
    category: 'Development',
    price: '$89.99',
    progress: 75,
    totalLessons: 40,
    completedLessons: 30
  },
  {
    id: '5',
    title: 'Advanced Python Programming',
    instructor: 'Alex Rivera',
    thumbnail: 'https://picsum.photos/seed/python/600/400',
    rating: 4.8,
    students: 5300,
    category: 'Development',
    price: '$94.99',
    progress: 12,
    totalLessons: 50,
    completedLessons: 6
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: '1',
    name: 'Jessica Lee',
    role: 'Frontend Developer',
    avatar: 'https://picsum.photos/seed/user1/100/100',
    content: "Elevate transformed my career. The React course was incredibly detailed and practical. I landed my dream job 3 months later!"
  },
  {
    id: '2',
    name: 'David Kim',
    role: 'Product Designer',
    avatar: 'https://picsum.photos/seed/user2/100/100',
    content: "The quality of instruction here is unmatched. The instructors truly care about your understanding, not just rushing through slides."
  },
  {
    id: '3',
    name: 'Samantha Hall',
    role: 'Marketing Manager',
    avatar: 'https://picsum.photos/seed/user3/100/100',
    content: "I love the flexibility. Being able to learn at my own pace with such high-quality material has been a game changer for my schedule."
  }
];

export const TEAM: TeamMember[] = [
  {
    id: '1',
    name: 'Elena Rostova',
    role: 'Founder & CEO',
    image: 'https://picsum.photos/seed/ceo/300/300',
    bio: 'Former EdTech executive with a passion for democratizing education.'
  },
  {
    id: '2',
    name: 'Markus Henderson',
    role: 'Head of Content',
    image: 'https://picsum.photos/seed/cto/300/300',
    bio: 'Award-winning educator ensuring every course meets our high standards.'
  },
  {
    id: '3',
    name: 'Priya Patel',
    role: 'Lead Developer',
    image: 'https://picsum.photos/seed/lead/300/300',
    bio: 'Building the seamless platform experience you use every day.'
  }
];

export const NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    title: 'Course Completed',
    message: 'Congratulations! You successfully finished "UI/UX Design Fundamentals".',
    time: '2 hours ago',
    read: false,
    type: 'success'
  },
  {
    id: '2',
    title: 'New Assignment',
    message: 'A new assignment has been uploaded for "Modern React & TypeScript Masterclass".',
    time: '5 hours ago',
    read: false,
    type: 'info'
  },
  {
    id: '3',
    title: 'Payment Successful',
    message: 'Your payment for "Advanced Python Programming" was successful.',
    time: '1 day ago',
    read: true,
    type: 'success'
  },
   {
    id: '4',
    title: 'System Update',
    message: 'The platform will undergo scheduled maintenance tonight at 2 AM.',
    time: '2 days ago',
    read: true,
    type: 'alert'
  }
];

CREATE DATABASE IF NOT EXISTS elevate_db;
USE elevate_db;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('student', 'instructor') DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    instructor VARCHAR(100) NOT NULL,
    instructor_id INT DEFAULT NULL,
    price DECIMAL(10, 2) NOT NULL,
    thumbnail VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    rating DECIMAL(3, 1) DEFAULT 0.0,
    students INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (instructor_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS lessons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    video_url VARCHAR(255) NOT NULL,
    duration VARCHAR(20) DEFAULT '00:00',
    order_index INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    user_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS enrollments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    course_id INT NOT NULL,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

CREATE TABLE IF NOT EXISTS password_resets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) NOT NULL,
    token VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed Data
INSERT INTO courses (id, title, description, instructor, price, thumbnail, category, rating, students) VALUES
(1, 'Modern React & TypeScript Masterclass', 'Master the fundamentals of React and TypeScript in this comprehensive course.', 'Sarah Jenkins', 89.99, 'https://picsum.photos/seed/react/600/400', 'Development', 4.9, 12400),
(2, 'UI/UX Design Fundamentals', 'Learn to design beautiful user interfaces and experiences.', 'Michael Chen', 79.99, 'https://picsum.photos/seed/design/600/400', 'Design', 4.8, 8500),
(3, 'Digital Marketing Strategy 2024', 'Grow your business with modern marketing strategies.', 'Emma Wilson', 69.99, 'https://picsum.photos/seed/marketing/600/400', 'Marketing', 4.7, 6200),
(4, 'Data Science for Beginners', 'Introduction to Python and Data Science concepts.', 'Dr. James Miller', 99.99, 'https://picsum.photos/seed/data/600/400', 'Data Science', 4.9, 15100),
(5, 'Advanced Python Programming', 'Take your Python skills to the next level.', 'Alex Rivera', 94.99, 'https://picsum.photos/seed/python/600/400', 'Development', 4.8, 5300),
(6, 'Photography Masterclass', 'A complete guide to photography.', 'Jenny Wilson', 49.99, 'https://picsum.photos/seed/photo/600/400', 'Photography', 4.9, 8900)
ON DUPLICATE KEY UPDATE title=title;

-- Seed Lessons (Using sample videos)
INSERT INTO lessons (course_id, title, video_url, duration, order_index) VALUES
(1, 'Introduction to React', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', '10:00', 1),
(1, 'Setup Environment', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', '15:30', 2),
(1, 'Components & Props', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', '12:45', 3),
(2, 'What is UX?', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', '08:20', 1),
(2, 'Wireframing Basics', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', '20:10', 2);

-- Seed Reviews
INSERT INTO reviews (course_id, user_id, rating, comment) VALUES
(1, 1, 5, 'Great course! Very clear explanation.'),
(1, 1, 4, 'Good content, but sound quality could be better.');

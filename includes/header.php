<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
$current_page = basename($_SERVER['PHP_SELF']);
?>
<!DOCTYPE html>
<html lang="en" class="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Elevate - Elevate Your Skills</title>
    
    <!-- Tailwind CSS (CDN for simplicity as requested) -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
      tailwind.config = {
        darkMode: 'class',
        theme: {
          extend: {
            colors: {
              primary: {
                50: '#f5f3ff', 100: '#ede9fe', 200: '#ddd6fe', 300: '#c4b5fd',
                400: '#a78bfa', 500: '#8b5cf6', 600: '#7c3aed', 700: '#6d28d9',
                800: '#5b21b6', 900: '#4c1d95',
              }
            },
            fontFamily: {
              sans: ['Inter', 'sans-serif'],
            },
          },
        },
      }
    </script>
    
    <!-- Custom CSS -->
    <link rel="stylesheet" href="assets/css/style.css">
    
    <!-- Lucide Icons -->
    <script src="https://unpkg.com/lucide@latest"></script>

    <!-- Firebase SDK & Auth Logic -->
    <script type="module">
      import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
      import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

      const firebaseConfig = {
        apiKey: "AIzaSyAUi8LiPUYwcKrywyo8k2u4b4Oa-ppgwkM",
        authDomain: "elevate-12345.firebaseapp.com",
        projectId: "elevate-12345",
        storageBucket: "elevate-12345.firebasestorage.app",
        messagingSenderId: "774050130766",
        appId: "1:774050130766:web:c77791ad41d554fc764c1f"
      };

      // Initialize Firebase
      const app = initializeApp(firebaseConfig);
      const auth = getAuth(app);

      // Page Protection Logic
      const currentPage = window.location.pathname.split('/').pop();
      
      const protectedPages = [
        'dashboard.php',
        'create-course.php',
        'add-lesson.php',
        'enroll.php'
      ];
      
      const authPages = [
        'signin.php',
        'signup.php',
        'forgot-password.php'
      ];

      onAuthStateChanged(auth, (user) => {
        if (user) {
          // User is signed in
          if (authPages.includes(currentPage)) {
            window.location.href = 'dashboard.php';
          }
        } else {
          // User is signed out
          if (protectedPages.includes(currentPage)) {
            window.location.href = 'signin.php';
          }
        }
      });
      
      // Expose auth to window for other scripts to use
      window.firebaseAuth = auth;
    </script>
  </head>
  <body class="bg-slate-50 text-slate-900 transition-colors duration-300">
    
    <?php if ($current_page !== 'signin.php' && $current_page !== 'signup.php' && $current_page !== 'dashboard.php'): ?>
    <nav class="sticky top-0 z-50 w-full glass-nav border-b border-slate-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <!-- Logo -->
          <a href="index.php" class="flex items-center gap-2">
            <div class="p-2 bg-primary-600 rounded-lg shadow-lg shadow-primary-500/30">
              <i data-lucide="graduation-cap" class="h-6 w-6 text-white"></i>
            </div>
            <span class="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-indigo-600">
              Elevate
            </span>
          </a>

          <!-- Desktop Nav -->
          <div class="hidden md:flex items-center space-x-6">
            <a href="index.php" class="<?= $current_page == 'index.php' ? 'text-primary-600' : 'text-slate-600 hover:text-primary-600' ?> text-sm font-medium transition-colors">Home</a>
            <a href="courses.php" class="<?= $current_page == 'courses.php' ? 'text-primary-600' : 'text-slate-600 hover:text-primary-600' ?> text-sm font-medium transition-colors">Courses</a>
            <a href="about.php" class="<?= $current_page == 'about.php' ? 'text-primary-600' : 'text-slate-600 hover:text-primary-600' ?> text-sm font-medium transition-colors">About</a>

            <!-- Auth Buttons -->
            <?php if (isset($_SESSION['user_id'])): ?>
               <a href="dashboard.php" class="flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 text-primary-600 font-medium hover:bg-primary-100 transition-all">
                 <i data-lucide="user" class="w-4 h-4"></i>
                 <span>Dashboard</span>
               </a>
            <?php else: ?>
              <div class="flex items-center gap-4">
                <a href="signin.php" class="text-sm font-medium text-slate-600 hover:text-primary-600 transition-colors">Sign In</a>
                <a href="signup.php" class="px-5 py-2.5 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium shadow-lg shadow-primary-500/25 transition-all hover:scale-105">
                  Get Started
                </a>
              </div>
            <?php endif; ?>
          </div>

          <!-- Mobile Menu Button -->
          <div class="flex items-center gap-4 md:hidden">
            <button id="mobile-menu-btn" class="text-slate-600 hover:text-primary-600 focus:outline-none">
              <i data-lucide="menu" class="menu-icon h-6 w-6"></i>
              <i data-lucide="x" class="close-icon h-6 w-6 hidden"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile Menu Dropdown -->
      <div id="mobile-menu" class="hidden md:hidden bg-white border-b border-slate-200 animate-in fade-in">
        <div class="px-4 pt-2 pb-6 space-y-2">
            <a href="index.php" class="block px-3 py-2 rounded-md text-base font-medium text-slate-600 hover:bg-slate-50">Home</a>
            <a href="courses.php" class="block px-3 py-2 rounded-md text-base font-medium text-slate-600 hover:bg-slate-50">Courses</a>
            <a href="about.php" class="block px-3 py-2 rounded-md text-base font-medium text-slate-600 hover:bg-slate-50">About</a>
            
            <div class="pt-4 border-t border-slate-100 flex flex-col gap-3">
               <?php if (isset($_SESSION['user_id'])): ?>
                  <a href="dashboard.php" class="block w-full text-center px-5 py-3 rounded-xl bg-primary-600 text-white font-medium">Go to Dashboard</a>
               <?php else: ?>
                  <a href="signin.php" class="block w-full text-center px-5 py-3 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50">Sign In</a>
                  <a href="signup.php" class="block w-full text-center px-5 py-3 rounded-xl bg-primary-600 text-white font-medium shadow-lg">Create Account</a>
               <?php endif; ?>
            </div>
        </div>
      </div>
    </nav>
    <?php endif; ?>
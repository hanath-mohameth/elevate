<?php
require_once 'includes/db.php';
include 'includes/header.php';

// Fetch featured courses
$stmt = $pdo->query("SELECT * FROM courses LIMIT 4");
$featured_courses = $stmt->fetchAll();
?>

<div class="overflow-x-hidden">
    <!-- Hero Section -->
    <section class="relative pt-20 pb-32 overflow-hidden">
        <div class="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div class="absolute top-0 -right-4 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div class="absolute -bottom-8 left-20 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-sm font-medium mb-8 animate-fade-in-up">
                <span class="flex h-2 w-2 rounded-full bg-indigo-600"></span>
                New courses released every week
            </div>
          
            <h1 class="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6 leading-tight">
                Elevate Your Skills.<br />
                <span class="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-500">
                    Elevate Your Future.
                </span>
            </h1>
          
            <p class="mt-4 max-w-2xl mx-auto text-xl text-slate-600 mb-10">
                Master the skills that matter today. Join a community of lifelong learners and industry experts on a journey of growth.
            </p>
          
            <div class="flex flex-col sm:flex-row gap-4 justify-center">
                <a href="signup.php" class="px-8 py-4 rounded-full bg-primary-600 hover:bg-primary-700 text-white font-bold text-lg shadow-lg shadow-primary-500/30 transition-all hover:scale-105 flex items-center justify-center gap-2">
                    Get Started Now
                    <i data-lucide="arrow-right" class="w-5 h-5"></i>
                </a>
                <a href="courses.php" class="px-8 py-4 rounded-full bg-white text-slate-900 font-bold text-lg border border-slate-200 hover:bg-slate-50 transition-all hover:scale-105">
                    Browse Courses
                </a>
            </div>
        </div>
    </section>

    <!-- Featured Courses -->
    <section class="py-24 bg-slate-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16">
                <h2 class="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Featured Courses</h2>
                <p class="text-slate-600 max-w-2xl mx-auto">
                    Explore our highest-rated courses handpicked for you.
                </p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <?php foreach($featured_courses as $course): ?>
                <div class="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl hover:shadow-primary-500/10 border border-slate-100 transition-all duration-300 h-full flex flex-col">
                    <a href="course-detail.php?id=<?= $course['id'] ?>" class="relative aspect-video overflow-hidden block">
                        <img src="<?= htmlspecialchars($course['thumbnail']) ?>" alt="<?= htmlspecialchars($course['title']) ?>" class="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500">
                        <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-semibold text-primary-700 shadow-sm">
                            <?= htmlspecialchars($course['category']) ?>
                        </div>
                    </a>
                    <div class="p-5 flex flex-col flex-grow">
                        <a href="course-detail.php?id=<?= $course['id'] ?>" class="font-bold text-lg text-slate-900 line-clamp-2 leading-tight group-hover:text-primary-600 transition-colors mb-2">
                            <?= htmlspecialchars($course['title']) ?>
                        </a>
                        <p class="text-sm text-slate-500 mb-4"><?= htmlspecialchars($course['instructor']) ?></p>
                        
                        <div class="mt-auto">
                            <div class="flex items-center gap-4 text-xs text-slate-500 mb-4">
                                <div class="flex items-center gap-1">
                                    <i data-lucide="star" class="w-3.5 h-3.5 text-yellow-400 fill-yellow-400"></i>
                                    <span class="font-medium text-slate-700"><?= $course['rating'] ?></span>
                                </div>
                                <div class="flex items-center gap-1">
                                    <i data-lucide="users" class="w-3.5 h-3.5"></i>
                                    <span><?= number_format($course['students']) ?> students</span>
                                </div>
                            </div>
                            <div class="flex items-center justify-between pt-4 border-t border-slate-100">
                                <span class="text-lg font-bold text-slate-900">$<?= $course['price'] ?></span>
                                <a href="course-detail.php?id=<?= $course['id'] ?>" class="text-slate-500 text-sm font-semibold hover:text-slate-900 transition-colors">Details</a>
                            </div>
                        </div>
                    </div>
                </div>
                <?php endforeach; ?>
            </div>
        </div>
    </section>

    <!-- CTA Section -->
    <section class="py-24">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-10 md:p-16 text-center text-white shadow-2xl shadow-indigo-500/30 relative overflow-hidden">
                 <h2 class="text-3xl md:text-5xl font-bold mb-6 relative z-10">Ready to start your journey?</h2>
                 <p class="text-indigo-100 text-lg md:text-xl mb-10 max-w-2xl mx-auto relative z-10">
                     Join thousands of students learning on Elevate today.
                 </p>
                 <a href="signup.php" class="inline-block px-10 py-4 bg-white text-indigo-700 font-bold rounded-full shadow-lg hover:shadow-xl hover:bg-gray-50 transition-all transform hover:-translate-y-1 relative z-10">
                     Join Elevate Free
                 </a>
            </div>
        </div>
    </section>
</div>

<?php include 'includes/footer.php'; ?>
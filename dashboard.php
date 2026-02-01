<?php
session_start();
if (!isset($_SESSION['user_id'])) {
    header("Location: signin.php");
    exit();
}
require_once 'includes/db.php';
include 'includes/header.php';

$user_id = $_SESSION['user_id'];
$user_name = $_SESSION['user_name'];
$user_role = isset($_SESSION['user_role']) ? $_SESSION['user_role'] : 'student';

// Data fetching based on role
$courses = [];
$total_students = 0;

if ($user_role === 'instructor') {
    // Fetch courses created by this instructor
    $stmt = $pdo->prepare("SELECT * FROM courses WHERE instructor_id = ? ORDER BY created_at DESC");
    $stmt->execute([$user_id]);
    $courses = $stmt->fetchAll();

    // Calculate total students across all their courses
    foreach ($courses as $c) {
        $total_students += $c['students'];
    }
} else {
    // Student: Fetch enrolled courses
    $stmt = $pdo->prepare("
        SELECT c.* 
        FROM courses c 
        JOIN enrollments e ON c.id = e.course_id 
        WHERE e.user_id = ?
    ");
    $stmt->execute([$user_id]);
    $courses = $stmt->fetchAll();
}
?>

<div class="min-h-screen bg-slate-50 flex">
    <!-- Sidebar -->
    <aside id="sidebar" class="fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-slate-200 transform -translate-x-full lg:translate-x-0 transition-transform duration-300 flex flex-col">
        <div class="p-6 border-b border-slate-100">
            <a href="index.php" class="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-indigo-600">Elevate</a>
            <span class="block text-xs font-semibold text-slate-400 mt-1 uppercase tracking-wider"><?= ucfirst($user_role) ?> Workspace</span>
        </div>
        
        <nav class="flex-1 p-4 space-y-1">
            <a href="dashboard.php" class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium bg-primary-50 text-primary-600">
                <i data-lucide="layout-dashboard" class="w-5 h-5"></i>
                Dashboard
            </a>
            
            <?php if($user_role === 'instructor'): ?>
                <a href="create-course.php" class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                    <i data-lucide="plus-circle" class="w-5 h-5"></i>
                    Create Course
                </a>
            <?php else: ?>
                 <a href="courses.php" class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                    <i data-lucide="book-open" class="w-5 h-5"></i>
                    Browse Courses
                </a>
            <?php endif; ?>

            <a href="index.php" class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                <i data-lucide="home" class="w-5 h-5"></i>
                Back to Home
            </a>
        </nav>

        <div class="p-4 border-t border-slate-100">
            <div class="px-4 pb-4">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
                        <?= strtoupper(substr($user_name, 0, 1)) ?>
                    </div>
                    <div>
                        <p class="text-sm font-medium text-slate-900 truncate w-32"><?= htmlspecialchars($user_name) ?></p>
                        <p class="text-xs text-slate-500 capitalize"><?= $user_role ?></p>
                    </div>
                </div>
            </div>
            <a href="logout.php" class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors w-full">
                <i data-lucide="log-out" class="w-5 h-5"></i>
                Log Out
            </a>
        </div>
    </aside>
    
    <!-- Overlay for mobile sidebar -->
    <div id="sidebar-overlay" class="fixed inset-0 bg-slate-900/50 z-40 hidden lg:hidden"></div>

    <!-- Main Content -->
    <main class="flex-1 min-w-0">
        <!-- Top Header Mobile -->
        <header class="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-4 flex items-center justify-between lg:hidden">
            <button id="sidebar-toggle" class="p-2 -ml-2 text-slate-600">
                <i data-lucide="menu" class="w-6 h-6"></i>
            </button>
            <span class="font-bold text-slate-800">Dashboard</span>
            <div class="w-8"></div> <!-- Spacer -->
        </header>

        <div class="p-4 sm:p-8 max-w-7xl mx-auto">
            
            <?php if ($user_role === 'student'): ?>
                <!-- STUDENT DASHBOARD -->
                <div class="bg-gradient-to-r from-primary-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl shadow-primary-900/20 relative overflow-hidden mb-8">
                    <div class="relative z-10">
                        <h1 class="text-3xl font-bold mb-2">Welcome back, <?= htmlspecialchars($user_name) ?>! 👋</h1>
                        <p class="text-primary-100 mb-6 max-w-xl">You've enrolled in <?= count($courses) ?> courses. Keep learning and growing!</p>
                        <a href="courses.php" class="px-6 py-2.5 bg-white text-primary-700 font-bold rounded-lg shadow-sm hover:bg-gray-50 transition-all inline-block">
                            Find More Courses
                        </a>
                    </div>
                    <!-- Decorative element -->
                    <div class="absolute right-0 bottom-0 opacity-10 transform translate-x-10 translate-y-10">
                        <i data-lucide="book-open" width="250" height="250"></i>
                    </div>
                </div>

                <div>
                    <h3 class="text-xl font-bold text-slate-900 mb-6">Your Courses</h3>
                    
                    <?php if (count($courses) > 0): ?>
                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <?php foreach($courses as $course): ?>
                            <div class="group bg-white rounded-2xl overflow-hidden shadow-md border border-slate-100 h-full flex flex-col">
                                <a href="course-detail.php?id=<?= $course['id'] ?>" class="relative aspect-video overflow-hidden block">
                                    <img src="<?= htmlspecialchars($course['thumbnail']) ?>" class="w-full h-full object-cover">
                                    <div class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <div class="bg-white/20 backdrop-blur-sm p-3 rounded-full">
                                             <i data-lucide="play-circle" class="text-white w-8 h-8"></i>
                                        </div>
                                    </div>
                                </a>
                                <div class="p-5 flex flex-col flex-grow">
                                    <h4 class="font-bold text-lg text-slate-900 mb-2"><?= htmlspecialchars($course['title']) ?></h4>
                                    <div class="mt-auto">
                                         <div class="w-full bg-slate-100 rounded-full h-2 overflow-hidden mb-3">
                                             <div class="bg-primary-500 h-full rounded-full" style="width: 10%"></div>
                                         </div>
                                         <a href="course-detail.php?id=<?= $course['id'] ?>" class="block w-full text-center py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm transition-colors">
                                             Continue Learning
                                         </a>
                                    </div>
                                </div>
                            </div>
                            <?php endforeach; ?>
                        </div>
                    <?php else: ?>
                        <div class="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
                            <i data-lucide="book-open" class="w-12 h-12 text-slate-300 mx-auto mb-3"></i>
                            <p class="text-slate-500 mb-4">You haven't enrolled in any courses yet.</p>
                            <a href="courses.php" class="text-primary-600 font-medium hover:underline">Browse Catalog</a>
                        </div>
                    <?php endif; ?>
                </div>

            <?php else: ?>
                <!-- INSTRUCTOR DASHBOARD -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <div class="flex items-center gap-4">
                            <div class="p-3 bg-blue-50 text-blue-600 rounded-xl">
                                <i data-lucide="book-open" class="w-6 h-6"></i>
                            </div>
                            <div>
                                <p class="text-sm font-medium text-slate-500">Total Courses</p>
                                <h3 class="text-2xl font-bold text-slate-900"><?= count($courses) ?></h3>
                            </div>
                        </div>
                    </div>
                    <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <div class="flex items-center gap-4">
                            <div class="p-3 bg-green-50 text-green-600 rounded-xl">
                                <i data-lucide="users" class="w-6 h-6"></i>
                            </div>
                            <div>
                                <p class="text-sm font-medium text-slate-500">Total Students</p>
                                <h3 class="text-2xl font-bold text-slate-900"><?= number_format($total_students) ?></h3>
                            </div>
                        </div>
                    </div>
                    <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <div class="flex items-center gap-4">
                            <div class="p-3 bg-purple-50 text-purple-600 rounded-xl">
                                <i data-lucide="dollar-sign" class="w-6 h-6"></i>
                            </div>
                            <div>
                                <p class="text-sm font-medium text-slate-500">Total Earnings</p>
                                <h3 class="text-2xl font-bold text-slate-900"><?= number_format($total_students * 49.99, 2) ?></h3>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-bold text-slate-900">Your Created Courses</h3>
                    <a href="create-course.php" class="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors flex items-center gap-2">
                        <i data-lucide="plus" class="w-4 h-4"></i> New Course
                    </a>
                </div>

                <?php if (count($courses) > 0): ?>
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <?php foreach($courses as $course): ?>
                        <div class="group bg-white rounded-2xl overflow-hidden shadow-md border border-slate-100 h-full flex flex-col relative">
                            <div class="relative aspect-video overflow-hidden block">
                                <img src="<?= htmlspecialchars($course['thumbnail']) ?>" class="w-full h-full object-cover">
                                <div class="absolute top-2 right-2 bg-white/90 px-2 py-1 rounded text-xs font-bold text-slate-700 shadow-sm">
                                    $<?= $course['price'] ?>
                                </div>
                            </div>
                            <div class="p-5 flex flex-col flex-grow">
                                <h4 class="font-bold text-lg text-slate-900 mb-2"><?= htmlspecialchars($course['title']) ?></h4>
                                <div class="flex items-center gap-4 text-xs text-slate-500 mb-4">
                                    <div class="flex items-center gap-1">
                                        <i data-lucide="star" class="w-3.5 h-3.5 text-yellow-400 fill-yellow-400"></i>
                                        <span class="font-medium text-slate-700"><?= $course['rating'] ?></span>
                                    </div>
                                    <div class="flex items-center gap-1">
                                        <i data-lucide="users" class="w-3.5 h-3.5"></i>
                                        <span><?= number_format($course['students']) ?> enrolled</span>
                                    </div>
                                </div>
                                <div class="mt-auto pt-4 border-t border-slate-100 flex gap-2">
                                     <a href="add-lesson.php?course_id=<?= $course['id'] ?>" class="flex-1 py-2 rounded-lg border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors text-center">Add Lesson</a>
                                     <a href="course-detail.php?id=<?= $course['id'] ?>" class="flex-1 py-2 rounded-lg bg-primary-50 text-primary-700 font-medium text-sm text-center hover:bg-primary-100 transition-colors">View</a>
                                </div>
                            </div>
                        </div>
                        <?php endforeach; ?>
                    </div>
                <?php else: ?>
                    <div class="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
                        <div class="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i data-lucide="presentation" class="w-8 h-8 text-slate-400"></i>
                        </div>
                        <h3 class="text-lg font-bold text-slate-900 mb-1">Create your first course</h3>
                        <p class="text-slate-500 mb-6 max-w-sm mx-auto">Share your knowledge with the world. Create a curriculum, add lessons, and publish.</p>
                        <a href="create-course.php" class="px-6 py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors inline-flex items-center gap-2">
                            <i data-lucide="plus" class="w-4 h-4"></i> Create Course
                        </a>
                    </div>
                <?php endif; ?>

            <?php endif; ?>
        </div>
    </main>
</div>

<?php include 'includes/footer.php'; ?>
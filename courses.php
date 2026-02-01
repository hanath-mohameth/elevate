<?php
require_once 'includes/db.php';
include 'includes/header.php';

$search = isset($_GET['q']) ? trim($_GET['q']) : '';

if ($search) {
    $stmt = $pdo->prepare("SELECT * FROM courses WHERE title LIKE ? OR category LIKE ?");
    $stmt->execute(["%$search%", "%$search%"]);
} else {
    $stmt = $pdo->query("SELECT * FROM courses");
}
$courses = $stmt->fetchAll();
?>

<div class="min-h-screen bg-slate-50">
    <div class="bg-white border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
            <h1 class="text-4xl md:text-5xl font-bold text-slate-900 mb-4">Explore Our Courses</h1>
            <p class="text-xl text-slate-600 max-w-2xl mx-auto">
                Discover a world of knowledge. Choose from our collection of premium courses.
            </p>
        </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Search -->
        <div class="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
            <form action="courses.php" method="GET" class="relative w-full md:max-w-md">
                <i data-lucide="search" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5"></i>
                <input 
                  type="text" 
                  name="q"
                  value="<?= htmlspecialchars($search) ?>"
                  placeholder="Search courses..." 
                  class="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none shadow-sm transition-all"
                >
            </form>
        </div>

        <?php if (count($courses) > 0): ?>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <?php foreach($courses as $course): ?>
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
        <?php else: ?>
            <div class="text-center py-20 bg-white rounded-2xl border border-slate-100">
                <h3 class="text-xl font-bold text-slate-900 mb-2">No courses found</h3>
                <p class="text-slate-500">Try adjusting your search terms.</p>
                <a href="courses.php" class="mt-4 inline-block text-primary-600 hover:underline">Clear Search</a>
            </div>
        <?php endif; ?>
    </div>
</div>

<?php include 'includes/footer.php'; ?>
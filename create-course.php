<?php
session_start();
if (!isset($_SESSION['user_id']) || !isset($_SESSION['user_role']) || $_SESSION['user_role'] !== 'instructor') {
    header("Location: dashboard.php");
    exit();
}
require_once 'includes/db.php';

$error = '';
$success = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $title = trim($_POST['title']);
    $description = trim($_POST['description']);
    $price = (float)$_POST['price'];
    $category = trim($_POST['category']);
    // For simplicity, we'll use a placeholder for thumbnail if not handled by real file upload logic in this demo
    $thumbnail = 'https://picsum.photos/seed/'.rand(0,1000).'/600/400'; 
    $instructor_name = $_SESSION['user_name'];
    $instructor_id = $_SESSION['user_id'];

    if (!empty($title) && !empty($price)) {
        $stmt = $pdo->prepare("INSERT INTO courses (title, description, instructor, instructor_id, price, thumbnail, category) VALUES (?, ?, ?, ?, ?, ?, ?)");
        if ($stmt->execute([$title, $description, $instructor_name, $instructor_id, $price, $thumbnail, $category])) {
            header("Location: dashboard.php");
            exit;
        } else {
            $error = "Failed to create course.";
        }
    } else {
        $error = "Title and Price are required.";
    }
}
include 'includes/header.php';
?>

<div class="min-h-screen bg-slate-50 py-12">
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <a href="dashboard.php" class="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-8">
            <i data-lucide="arrow-left" class="w-4 h-4"></i>
            Back to Dashboard
        </a>

        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div class="p-8 border-b border-slate-100">
                <h1 class="text-2xl font-bold text-slate-900">Create New Course</h1>
                <p class="text-slate-500 mt-1">Fill in the details to publish your course.</p>
            </div>
            
            <div class="p-8">
                <?php if($error): ?>
                    <div class="mb-6 p-4 rounded-xl bg-red-50 text-red-600 text-sm flex items-start gap-3">
                        <i data-lucide="alert-circle" class="w-5 h-5 shrink-0"></i>
                        <span><?= htmlspecialchars($error) ?></span>
                    </div>
                <?php endif; ?>

                <form method="POST" class="space-y-6">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Course Title</label>
                        <input type="text" name="title" required class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none" placeholder="e.g. Advanced Photography Masterclass">
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Description</label>
                        <textarea name="description" rows="4" class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none" placeholder="What will students learn?"></textarea>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-2">Category</label>
                            <select name="category" class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none bg-white">
                                <option value="Development">Development</option>
                                <option value="Design">Design</option>
                                <option value="Marketing">Marketing</option>
                                <option value="Business">Business</option>
                                <option value="Photography">Photography</option>
                                <option value="Data Science">Data Science</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-2">Price ($)</label>
                            <input type="number" name="price" step="0.01" required class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none" placeholder="49.99">
                        </div>
                    </div>

                    <div class="pt-4 flex items-center justify-end gap-4">
                        <a href="dashboard.php" class="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-colors">Cancel</a>
                        <button type="submit" class="px-6 py-3 rounded-xl bg-primary-600 text-white font-bold hover:bg-primary-700 shadow-lg shadow-primary-500/20 transition-all">
                            Publish Course
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>

<?php include 'includes/footer.php'; ?>
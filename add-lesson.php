<?php
session_start();
if (!isset($_SESSION['user_id']) || !isset($_SESSION['user_role']) || $_SESSION['user_role'] !== 'instructor') {
    header("Location: dashboard.php");
    exit();
}
require_once 'includes/db.php';

$course_id = isset($_GET['course_id']) ? (int)$_GET['course_id'] : 0;
$error = '';
$success = '';

// Verify ownership
$stmt = $pdo->prepare("SELECT * FROM courses WHERE id = ? AND instructor_id = ?");
$stmt->execute([$course_id, $_SESSION['user_id']]);
$course = $stmt->fetch();

if (!$course) {
    header("Location: dashboard.php");
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $title = trim($_POST['title']);
    $video_url = trim($_POST['video_url']);
    $duration = trim($_POST['duration']);
    
    // Determine order index (last + 1)
    $orderStmt = $pdo->prepare("SELECT MAX(order_index) as max_order FROM lessons WHERE course_id = ?");
    $orderStmt->execute([$course_id]);
    $maxOrder = $orderStmt->fetch()['max_order'];
    $order_index = $maxOrder ? $maxOrder + 1 : 1;

    if (!empty($title) && !empty($video_url)) {
        $insert = $pdo->prepare("INSERT INTO lessons (course_id, title, video_url, duration, order_index) VALUES (?, ?, ?, ?, ?)");
        if ($insert->execute([$course_id, $title, $video_url, $duration, $order_index])) {
            $success = "Lesson added successfully!";
        } else {
            $error = "Failed to add lesson.";
        }
    } else {
        $error = "Title and Video URL are required.";
    }
}
include 'includes/header.php';
?>

<div class="min-h-screen bg-slate-50 py-12">
    <div class="max-w-xl mx-auto px-4 sm:px-6 lg:px-8">
        <a href="dashboard.php" class="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-8">
            <i data-lucide="arrow-left" class="w-4 h-4"></i>
            Back to Dashboard
        </a>

        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div class="p-8 border-b border-slate-100">
                <h1 class="text-2xl font-bold text-slate-900">Add Lesson</h1>
                <p class="text-slate-500 mt-1">Add content to: <strong><?= htmlspecialchars($course['title']) ?></strong></p>
            </div>
            
            <div class="p-8">
                <?php if($error): ?>
                    <div class="mb-6 p-4 rounded-xl bg-red-50 text-red-600 text-sm flex items-start gap-3">
                        <i data-lucide="alert-circle" class="w-5 h-5 shrink-0"></i>
                        <span><?= htmlspecialchars($error) ?></span>
                    </div>
                <?php endif; ?>

                <?php if($success): ?>
                    <div class="mb-6 p-4 rounded-xl bg-green-50 text-green-700 text-sm flex items-start gap-3">
                        <i data-lucide="check-circle" class="w-5 h-5 shrink-0"></i>
                        <span><?= htmlspecialchars($success) ?></span>
                    </div>
                <?php endif; ?>

                <form method="POST" class="space-y-6">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Lesson Title</label>
                        <input type="text" name="title" required class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none" placeholder="e.g. Introduction to Variables">
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Video URL (MP4)</label>
                        <input type="url" name="video_url" required class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none" placeholder="https://example.com/video.mp4">
                        <p class="text-xs text-slate-400 mt-1">Link to a direct .mp4 file or compatible video stream.</p>
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Duration</label>
                        <input type="text" name="duration" class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none" placeholder="05:30">
                    </div>

                    <div class="pt-4 flex items-center justify-end gap-4">
                        <a href="dashboard.php" class="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-colors">Cancel</a>
                        <button type="submit" class="px-6 py-3 rounded-xl bg-primary-600 text-white font-bold hover:bg-primary-700 shadow-lg shadow-primary-500/20 transition-all">
                            Add Lesson
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>

<?php include 'includes/footer.php'; ?>
<?php
require_once 'includes/db.php';
include 'includes/header.php';

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
// Fetch course details
$stmt = $pdo->prepare("SELECT * FROM courses WHERE id = ?");
$stmt->execute([$id]);
$course = $stmt->fetch();

if (!$course) {
    echo "<div class='min-h-screen flex items-center justify-center bg-slate-50'><div class='text-center'><h2 class='text-2xl font-bold text-slate-900'>Course not found</h2><a href='courses.php' class='text-primary-600 hover:underline mt-2 inline-block'>Return to Courses</a></div></div>";
    include 'includes/footer.php';
    exit;
}

// Handle Rating Submission
$user_id = isset($_SESSION['user_id']) ? $_SESSION['user_id'] : 0;
$user_has_reviewed = false;

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['rating']) && $user_id) {
    $rating = (int)$_POST['rating'];
    $comment = trim($_POST['comment']);
    
    // Check if already reviewed to prevent duplicates
    $checkReview = $pdo->prepare("SELECT id FROM reviews WHERE course_id = ? AND user_id = ?");
    $checkReview->execute([$id, $user_id]);
    
    if (!$checkReview->fetch()) {
        $insertReview = $pdo->prepare("INSERT INTO reviews (course_id, user_id, rating, comment) VALUES (?, ?, ?, ?)");
        $insertReview->execute([$id, $user_id, $rating, $comment]);
        
        // Recalculate and update course average rating
        $avgStmt = $pdo->prepare("SELECT AVG(rating) as avg_rating FROM reviews WHERE course_id = ?");
        $avgStmt->execute([$id]);
        $avgResult = $avgStmt->fetch();
        $newRating = number_format((float)$avgResult['avg_rating'], 1, '.', '');
        
        $updateCourse = $pdo->prepare("UPDATE courses SET rating = ? WHERE id = ?");
        $updateCourse->execute([$newRating, $id]);
        
        // Refresh course data
        $stmt->execute([$id]);
        $course = $stmt->fetch();
        $user_has_reviewed = true;
    }
}

// Check enrollment status
$is_enrolled = false;
if ($user_id) {
    // Instructor owns their course
    if ($course['instructor_id'] == $user_id) {
        $is_enrolled = true;
    } else {
        $enroll_stmt = $pdo->prepare("SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?");
        $enroll_stmt->execute([$user_id, $id]);
        if ($enroll_stmt->fetch()) {
            $is_enrolled = true;
        }
    }
    
    // Check if user has already reviewed (for form visibility)
    if (!$user_has_reviewed) {
        $revCheck = $pdo->prepare("SELECT id FROM reviews WHERE course_id = ? AND user_id = ?");
        $revCheck->execute([$id, $user_id]);
        if ($revCheck->fetch()) {
            $user_has_reviewed = true;
        }
    }
}

// Fetch Lessons
$lessonStmt = $pdo->prepare("SELECT * FROM lessons WHERE course_id = ? ORDER BY order_index ASC");
$lessonStmt->execute([$id]);
$lessons = $lessonStmt->fetchAll();

// Fetch Reviews
$reviewStmt = $pdo->prepare("
    SELECT r.*, u.name as user_name 
    FROM reviews r 
    JOIN users u ON r.user_id = u.id 
    WHERE r.course_id = ? 
    ORDER BY r.created_at DESC
");
$reviewStmt->execute([$id]);
$reviews = $reviewStmt->fetchAll();

// Determine initial video state
$current_video = '';
$current_title = 'No lessons available';
if (count($lessons) > 0) {
    $current_video = $lessons[0]['video_url'];
    $current_title = $lessons[0]['title'];
}
?>

<div class="min-h-screen bg-slate-50">
    <!-- Top Navigation -->
    <div class="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <a href="courses.php" class="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium">
                <i data-lucide="chevron-left" class="w-4 h-4"></i>
                Back to Courses
            </a>
            <h1 class="hidden md:block font-bold truncate max-w-lg text-sm md:text-base"><?= htmlspecialchars($course['title']) ?></h1>
            <?php if ($is_enrolled): ?>
                <div class="flex items-center gap-3">
                    <span class="text-xs font-semibold bg-green-500/10 text-green-400 px-3 py-1 rounded-full border border-green-500/20">Student Access</span>
                </div>
            <?php endif; ?>
        </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Left Column: Video & Reviews -->
            <div class="lg:col-span-2 space-y-8">
                
                <!-- Video Player Container -->
                <div class="bg-black rounded-xl overflow-hidden shadow-2xl relative group aspect-video bg-slate-900 flex flex-col">
                    <?php if ($is_enrolled && count($lessons) > 0): ?>
                        <video 
                            id="course-video" 
                            class="w-full h-full object-contain flex-1" 
                            src="<?= htmlspecialchars($current_video) ?>" 
                            controls
                            poster="<?= htmlspecialchars($course['thumbnail']) ?>"
                            controlsList="nodownload"
                        ></video>
                    <?php else: ?>
                        <!-- Locked State / No Lessons -->
                        <div class="relative w-full h-full">
                            <img src="<?= htmlspecialchars($course['thumbnail']) ?>" class="w-full h-full object-cover <?= $is_enrolled ? '' : 'opacity-40 blur-sm' ?>">
                            <?php if (!$is_enrolled): ?>
                                <div class="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                                    <div class="bg-slate-900/90 backdrop-blur-md p-8 rounded-2xl border border-slate-700 max-w-sm shadow-2xl">
                                        <div class="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <i data-lucide="lock" class="w-6 h-6 text-white"></i>
                                        </div>
                                        <h3 class="text-white font-bold text-lg mb-2">This course is locked</h3>
                                        <p class="text-slate-300 text-sm mb-6">Enroll now to access full video content, resources, and certification.</p>
                                        <div class="text-xl font-bold text-white mb-4">$<?= $course['price'] ?></div>
                                    </div>
                                </div>
                            <?php elseif (count($lessons) === 0): ?>
                                <div class="absolute inset-0 flex flex-col items-center justify-center text-white bg-black/50">
                                    <i data-lucide="film" class="w-12 h-12 mb-4 opacity-50"></i>
                                    <p class="font-medium">No lessons uploaded yet.</p>
                                    <?php if($course['instructor_id'] == $user_id): ?>
                                        <a href="add-lesson.php?course_id=<?= $course['id'] ?>" class="mt-4 px-4 py-2 bg-primary-600 rounded-lg text-sm font-bold hover:bg-primary-700 transition-colors">Add First Lesson</a>
                                    <?php endif; ?>
                                </div>
                            <?php endif; ?>
                        </div>
                    <?php endif; ?>
                </div>

                <!-- Custom Controls Bar (Visible only when enrolled) -->
                <?php if ($is_enrolled && count($lessons) > 0): ?>
                <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
                    <div class="flex items-center gap-3">
                        <button id="play-pause-btn" class="flex items-center justify-center w-10 h-10 rounded-full bg-primary-600 text-white hover:bg-primary-700 transition-all shadow-lg shadow-primary-500/30">
                            <i data-lucide="play" id="icon-play" class="w-5 h-5 ml-0.5"></i>
                            <i data-lucide="pause" id="icon-pause" class="w-5 h-5 hidden"></i>
                        </button>
                        
                        <div class="h-8 w-px bg-slate-200 mx-2 hidden sm:block"></div>
                        
                        <div class="flex items-center gap-2">
                            <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Speed</span>
                            <select id="speed-select" class="bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2 outline-none cursor-pointer">
                                <option value="0.5">0.5x</option>
                                <option value="1.0" selected>1.0x</option>
                                <option value="1.25">1.25x</option>
                                <option value="1.5">1.5x</option>
                                <option value="2.0">2.0x</option>
                            </select>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                         <div class="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                         <span class="text-sm font-medium text-slate-500">Playing: <strong class="text-slate-900" id="current-title-display"><?= htmlspecialchars($current_title) ?></strong></span>
                    </div>
                </div>
                <?php endif; ?>

                <!-- Course Details -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
                    <div class="flex flex-wrap gap-2 mb-4">
                        <span class="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-full"><?= htmlspecialchars($course['category']) ?></span>
                        <div class="flex items-center gap-1 px-3 py-1 bg-yellow-50 text-yellow-700 text-xs font-bold rounded-full border border-yellow-100">
                             <i data-lucide="star" class="w-3 h-3 fill-yellow-500 text-yellow-500"></i> <?= $course['rating'] ?>
                        </div>
                    </div>
                    
                    <h2 class="text-2xl font-bold text-slate-900 mb-4"><?= htmlspecialchars($course['title']) ?></h2>
                    <p class="text-slate-600 leading-relaxed mb-6"><?= nl2br(htmlspecialchars($course['description'])) ?></p>
                    
                    <div class="flex items-center gap-3 pt-6 border-t border-slate-100">
                        <div class="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">
                             <?= strtoupper(substr($course['instructor'], 0, 1)) ?>
                        </div>
                        <div>
                            <p class="text-sm text-slate-500">Instructor</p>
                            <p class="font-bold text-slate-900"><?= htmlspecialchars($course['instructor']) ?></p>
                        </div>
                    </div>

                    <!-- Reviews Section -->
                    <div class="mt-10 pt-10 border-t border-slate-100">
                        <h3 class="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                            Student Reviews
                            <span class="text-sm font-normal text-slate-500">(<?= count($reviews) ?>)</span>
                        </h3>
                        
                        <!-- Rating Form -->
                        <?php if ($is_enrolled && !$user_has_reviewed): ?>
                            <div class="mb-8 bg-slate-50 p-6 rounded-2xl border border-slate-200">
                                <h4 class="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                    <i data-lucide="message-square-plus" class="w-5 h-5 text-primary-600"></i>
                                    Write a Review
                                </h4>
                                <form method="POST" class="space-y-4">
                                    <div>
                                        <label class="block text-xs font-bold text-slate-500 uppercase mb-1.5">Rating</label>
                                        <div class="relative">
                                            <select name="rating" required class="w-full appearance-none p-3 pl-4 pr-10 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-primary-500 outline-none cursor-pointer">
                                                <option value="5">⭐⭐⭐⭐⭐ (Excellent)</option>
                                                <option value="4">⭐⭐⭐⭐ (Very Good)</option>
                                                <option value="3">⭐⭐⭐ (Good)</option>
                                                <option value="2">⭐⭐ (Fair)</option>
                                                <option value="1">⭐ (Poor)</option>
                                            </select>
                                            <i data-lucide="chevron-down" class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"></i>
                                        </div>
                                    </div>
                                    <div>
                                        <label class="block text-xs font-bold text-slate-500 uppercase mb-1.5">Your Experience</label>
                                        <textarea name="comment" rows="3" required class="w-full p-3 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-primary-500 outline-none" placeholder="What did you like about this course?"></textarea>
                                    </div>
                                    <button type="submit" class="px-6 py-2.5 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10">
                                        Submit Review
                                    </button>
                                </form>
                            </div>
                        <?php endif; ?>

                        <!-- Reviews List -->
                        <div class="space-y-6">
                            <?php if (count($reviews) > 0): ?>
                                <?php foreach($reviews as $review): ?>
                                <div class="bg-slate-50/50 p-5 rounded-xl border border-slate-100">
                                    <div class="flex items-center justify-between mb-3">
                                        <div class="flex items-center gap-2">
                                            <div class="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center font-bold text-xs text-primary-600 shadow-sm">
                                                <?= strtoupper(substr($review['user_name'], 0, 1)) ?>
                                            </div>
                                            <span class="font-bold text-sm text-slate-900"><?= htmlspecialchars($review['user_name']) ?></span>
                                        </div>
                                        <span class="text-xs text-slate-400 font-medium"><?= date('M d, Y', strtotime($review['created_at'])) ?></span>
                                    </div>
                                    <div class="flex text-yellow-400 mb-2">
                                        <?php for($i=0; $i<5; $i++): ?>
                                            <i data-lucide="star" class="w-3.5 h-3.5 <?= $i < $review['rating'] ? 'fill-current' : 'text-slate-200 fill-slate-200' ?>"></i>
                                        <?php endfor; ?>
                                    </div>
                                    <p class="text-slate-600 text-sm leading-relaxed"><?= htmlspecialchars($review['comment']) ?></p>
                                </div>
                                <?php endforeach; ?>
                            <?php else: ?>
                                <div class="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                    <p class="text-slate-500">No reviews yet. Be the first to rate this course!</p>
                                </div>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Column: Curriculum & Enrollment -->
            <div class="lg:col-span-1">
                <?php if (!$is_enrolled): ?>
                <div class="bg-white rounded-2xl shadow-lg border border-primary-100 overflow-hidden mb-6 sticky top-24 z-20">
                     <div class="p-6">
                        <h2 class="text-3xl font-bold text-slate-900 mb-1">$<?= $course['price'] ?></h2>
                        <p class="text-slate-500 text-sm mb-6">One-time payment</p>
                        
                        <?php if (isset($_SESSION['user_id'])): ?>
                            <form method="POST" action="enroll.php">
                                <input type="hidden" name="course_id" value="<?= $course['id'] ?>">
                                <button type="submit" class="w-full py-3.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl shadow-lg shadow-primary-500/25 transition-all flex items-center justify-center gap-2">
                                    Enroll Now
                                    <i data-lucide="arrow-right" class="w-4 h-4"></i>
                                </button>
                            </form>
                        <?php else: ?>
                            <a href="signin.php" class="block w-full py-3.5 bg-primary-600 hover:bg-primary-700 text-white text-center font-bold rounded-xl shadow-lg shadow-primary-500/25 transition-all">
                                Sign In to Enroll
                            </a>
                        <?php endif; ?>
                        
                        <div class="mt-6 space-y-3 text-sm text-slate-600">
                            <div class="flex items-center gap-2">
                                <i data-lucide="check-circle" class="w-4 h-4 text-green-500"></i> <span>Full Lifetime Access</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <i data-lucide="check-circle" class="w-4 h-4 text-green-500"></i> <span>Access on Mobile & TV</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <i data-lucide="check-circle" class="w-4 h-4 text-green-500"></i> <span>Certificate of Completion</span>
                            </div>
                        </div>
                     </div>
                </div>
                <?php endif; ?>

                <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 <?= $is_enrolled ? 'sticky top-24' : '' ?>">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="font-bold text-slate-900">Course Content</h3>
                        <span class="text-xs font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded-md"><?= count($lessons) ?> Lessons</span>
                    </div>
                    
                    <div class="space-y-1 max-h-[60vh] overflow-y-auto pr-1">
                        <?php if (count($lessons) > 0): ?>
                            <?php foreach($lessons as $index => $lesson): ?>
                                <?php if ($is_enrolled): ?>
                                    <div 
                                        onclick="changeVideo('<?= htmlspecialchars($lesson['video_url']) ?>', '<?= addslashes(htmlspecialchars($lesson['title'])) ?>', this)"
                                        class="lesson-item p-3 rounded-xl flex items-center gap-3 cursor-pointer transition-all border border-transparent hover:bg-slate-50 <?= $index === 0 ? 'bg-primary-50 border-primary-100' : '' ?>"
                                    >
                                        <div class="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shrink-0 shadow-sm text-primary-600">
                                            <i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i>
                                        </div>
                                        <div class="min-w-0">
                                            <p class="text-sm font-bold text-slate-700 truncate"><?= htmlspecialchars($lesson['title']) ?></p>
                                            <p class="text-xs text-slate-500"><?= htmlspecialchars($lesson['duration']) ?></p>
                                        </div>
                                    </div>
                                <?php else: ?>
                                    <div class="p-3 opacity-60 rounded-xl flex items-center gap-3 border border-transparent">
                                        <div class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                                            <i data-lucide="lock" class="w-4 h-4 text-slate-400"></i>
                                        </div>
                                        <div class="min-w-0">
                                            <p class="text-sm font-medium text-slate-600 truncate"><?= htmlspecialchars($lesson['title']) ?></p>
                                            <p class="text-xs text-slate-400"><?= htmlspecialchars($lesson['duration']) ?></p>
                                        </div>
                                    </div>
                                <?php endif; ?>
                            <?php endforeach; ?>
                        <?php else: ?>
                             <div class="text-center py-6">
                                 <p class="text-sm text-slate-500 italic">No lessons available yet.</p>
                             </div>
                        <?php endif; ?>
                    </div>
                    
                    <?php if ($is_enrolled && $course['instructor_id'] == $user_id): ?>
                        <div class="mt-6 pt-4 border-t border-slate-100">
                            <a href="add-lesson.php?course_id=<?= $course['id'] ?>" class="flex items-center justify-center gap-2 w-full py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors">
                                <i data-lucide="plus-circle" class="w-4 h-4"></i> Add New Lesson
                            </a>
                        </div>
                    <?php endif; ?>
                </div>
            </div>
        </div>
    </div>
</div>

<script>
function changeVideo(url, title, element) {
    const video = document.getElementById('course-video');
    const titleDisplay = document.getElementById('current-title-display');
    const iconPlay = document.getElementById('icon-play');
    const iconPause = document.getElementById('icon-pause');
    
    // Update Video
    video.src = url;
    video.play();
    
    // Update UI Text
    if(titleDisplay) titleDisplay.textContent = title;
    
    // Reset Play/Pause Icon
    if(iconPlay && iconPause) {
        iconPlay.classList.add('hidden');
        iconPause.classList.remove('hidden');
    }
    
    // Update Active Lesson Styling
    document.querySelectorAll('.lesson-item').forEach(el => {
        el.classList.remove('bg-primary-50', 'border-primary-100');
        el.classList.add('hover:bg-slate-50');
    });
    element.classList.remove('hover:bg-slate-50');
    element.classList.add('bg-primary-50', 'border-primary-100');
}

document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('course-video');
    const playBtn = document.getElementById('play-pause-btn');
    const iconPlay = document.getElementById('icon-play');
    const iconPause = document.getElementById('icon-pause');
    const speedSelect = document.getElementById('speed-select');

    if(video && playBtn) {
        // Play/Pause Toggle
        playBtn.addEventListener('click', () => {
            if (video.paused) {
                video.play();
            } else {
                video.pause();
            }
        });

        // Sync Icons
        video.addEventListener('play', () => {
            iconPlay.classList.add('hidden');
            iconPause.classList.remove('hidden');
        });

        video.addEventListener('pause', () => {
            iconPlay.classList.remove('hidden');
            iconPause.classList.add('hidden');
        });
        
        // Speed Control
        if(speedSelect) {
            speedSelect.addEventListener('change', (e) => {
                video.playbackRate = parseFloat(e.target.value);
            });
        }
    }
});
</script>

<?php include 'includes/footer.php'; ?>
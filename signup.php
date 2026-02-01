<?php
require_once 'includes/db.php';

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = trim($_POST['name']);
    $email = trim($_POST['email']);
    $password = trim($_POST['password']);
    $role = trim($_POST['role']); // student or instructor
    
    // Validate role
    if ($role !== 'student' && $role !== 'instructor') {
        $role = 'student';
    }
    
    if (!empty($name) && !empty($email) && !empty($password)) {
        // Check if email exists
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$email]);
        
        if ($stmt->rowCount() > 0) {
            $error = "Email already registered.";
        } else {
            $hashed_password = password_hash($password, PASSWORD_DEFAULT);
            $insert = $pdo->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");
            
            if ($insert->execute([$name, $email, $hashed_password, $role])) {
                header("Location: signin.php");
                exit;
            } else {
                $error = "Registration failed.";
            }
        }
    } else {
        $error = "All fields are required.";
    }
}
include 'includes/header.php';
?>

<div class="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
    <div class="max-w-md w-full bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8 sm:p-12 border border-slate-100">
        <div class="text-center mb-10">
            <a href="index.php" class="inline-flex items-center gap-2 mb-6">
                <div class="p-2 bg-primary-600 rounded-lg">
                    <i data-lucide="graduation-cap" class="h-6 w-6 text-white"></i>
                </div>
                <span class="text-2xl font-bold text-slate-900">Elevate</span>
            </a>
            <h2 class="text-3xl font-bold text-slate-900 mb-2">Create Account</h2>
            <p class="text-slate-500">Start your learning journey today</p>
        </div>

        <?php if($error): ?>
            <div class="mb-6 p-4 rounded-xl bg-red-50 text-red-600 text-sm flex items-start gap-3">
                <i data-lucide="alert-circle" class="w-5 h-5 shrink-0"></i>
                <span><?= htmlspecialchars($error) ?></span>
            </div>
        <?php endif; ?>

        <form method="POST" class="space-y-6">
            <div>
                <label class="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
                <div class="relative">
                    <i data-lucide="user" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5"></i>
                    <input type="text" name="name" required class="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary-500 outline-none" placeholder="John Doe">
                </div>
            </div>

            <div>
                <label class="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                <div class="relative">
                    <i data-lucide="mail" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5"></i>
                    <input type="email" name="email" required class="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary-500 outline-none" placeholder="you@example.com">
                </div>
            </div>
            
            <div>
                <label class="block text-sm font-medium text-slate-700 mb-2">Password</label>
                <div class="relative">
                    <i data-lucide="lock" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5"></i>
                    <input type="password" name="password" required class="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary-500 outline-none" placeholder="••••••••">
                </div>
            </div>

            <div>
                <label class="block text-sm font-medium text-slate-700 mb-2">I want to...</label>
                <div class="grid grid-cols-2 gap-4">
                    <label class="cursor-pointer">
                        <input type="radio" name="role" value="student" checked class="peer sr-only">
                        <div class="p-4 rounded-xl border border-slate-200 peer-checked:border-primary-600 peer-checked:bg-primary-50 transition-all text-center">
                            <i data-lucide="book-open" class="w-6 h-6 mx-auto mb-2 text-slate-500 peer-checked:text-primary-600"></i>
                            <span class="block text-sm font-medium text-slate-700 peer-checked:text-primary-900">Learn</span>
                        </div>
                    </label>
                    <label class="cursor-pointer">
                        <input type="radio" name="role" value="instructor" class="peer sr-only">
                        <div class="p-4 rounded-xl border border-slate-200 peer-checked:border-primary-600 peer-checked:bg-primary-50 transition-all text-center">
                            <i data-lucide="presentation" class="w-6 h-6 mx-auto mb-2 text-slate-500 peer-checked:text-primary-600"></i>
                            <span class="block text-sm font-medium text-slate-700 peer-checked:text-primary-900">Teach</span>
                        </div>
                    </label>
                </div>
            </div>

            <button type="submit" class="w-full py-3.5 px-6 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-lg shadow-lg shadow-primary-500/25 transition-all flex items-center justify-center gap-2">
                Create Account
                <i data-lucide="arrow-right" class="w-5 h-5"></i>
            </button>
        </form>

        <p class="mt-8 text-center text-slate-600">
            Already have an account? 
            <a href="signin.php" class="font-bold text-primary-600 hover:underline">Sign In</a>
        </p>
    </div>
</div>

<?php include 'includes/footer.php'; ?>
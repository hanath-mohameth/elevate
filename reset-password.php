<?php
require_once 'includes/db.php';

$token = isset($_GET['token']) ? $_GET['token'] : (isset($_POST['token']) ? $_POST['token'] : '');
$email = isset($_GET['email']) ? $_GET['email'] : (isset($_POST['email']) ? $_POST['email'] : '');

$error = '';
$success = '';
$valid_request = false;

// Verify Token Validity
if ($token && $email) {
    $stmt = $pdo->prepare("SELECT * FROM password_resets WHERE email = ? AND token = ? AND expires_at > NOW()");
    $stmt->execute([$email, $token]);
    if ($stmt->rowCount() > 0) {
        $valid_request = true;
    } else {
        $error = "This password reset link is invalid or has expired.";
    }
} else {
    $error = "Invalid request.";
}

// Handle POST Request
if ($_SERVER['REQUEST_METHOD'] === 'POST' && $valid_request) {
    $password = trim($_POST['password']);
    $confirm_password = trim($_POST['confirm_password']);

    if (empty($password) || empty($confirm_password)) {
        $error = "Please fill in all fields.";
    } elseif (strlen($password) < 6) {
        $error = "Password must be at least 6 characters.";
    } elseif ($password !== $confirm_password) {
        $error = "Passwords do not match.";
    } else {
        // Hash new password
        $hashed_password = password_hash($password, PASSWORD_DEFAULT);
        
        // Update User
        $updateUser = $pdo->prepare("UPDATE users SET password = ? WHERE email = ?");
        if ($updateUser->execute([$hashed_password, $email])) {
            // Delete Used Token
            $delToken = $pdo->prepare("DELETE FROM password_resets WHERE email = ?");
            $delToken->execute([$email]);
            
            $success = "Password has been reset successfully!";
            $valid_request = false; // Disable form
        } else {
            $error = "Failed to update password.";
        }
    }
}

include 'includes/header.php';
?>

<div class="min-h-screen flex items-center justify-center bg-slate-50 px-4">
    <div class="max-w-md w-full bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8 sm:p-12 border border-slate-100">
        <div class="text-center mb-10">
            <a href="index.php" class="inline-flex items-center gap-2 mb-6">
                <div class="p-2 bg-primary-600 rounded-lg">
                    <i data-lucide="graduation-cap" class="h-6 w-6 text-white"></i>
                </div>
                <span class="text-2xl font-bold text-slate-900">Elevate</span>
            </a>
            <h2 class="text-3xl font-bold text-slate-900 mb-2">Reset Password</h2>
            <p class="text-slate-500">Create a new secure password</p>
        </div>

        <?php if($error): ?>
            <div class="mb-6 p-4 rounded-xl bg-red-50 text-red-600 text-sm flex items-start gap-3">
                <i data-lucide="alert-circle" class="w-5 h-5 shrink-0"></i>
                <span><?= htmlspecialchars($error) ?></span>
            </div>
            <?php if(!$valid_request && !$success): ?>
                <div class="text-center">
                    <a href="forgot-password.php" class="text-primary-600 font-bold hover:underline">Request a new link</a>
                </div>
            <?php endif; ?>
        <?php endif; ?>

        <?php if($success): ?>
            <div class="mb-6 p-4 rounded-xl bg-green-50 text-green-700 text-sm flex items-start gap-3">
                <i data-lucide="check-circle" class="w-5 h-5 shrink-0"></i>
                <span><?= htmlspecialchars($success) ?></span>
            </div>
            <a href="signin.php" class="block w-full py-3.5 px-6 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-center font-bold text-lg shadow-lg shadow-primary-500/25 transition-all">
                Sign In Now
            </a>
        <?php elseif ($valid_request): ?>
            <form method="POST" class="space-y-6">
                <input type="hidden" name="token" value="<?= htmlspecialchars($token) ?>">
                <input type="hidden" name="email" value="<?= htmlspecialchars($email) ?>">
                
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-2">New Password</label>
                    <div class="relative">
                        <i data-lucide="lock" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5"></i>
                        <input type="password" name="password" required class="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary-500 outline-none" placeholder="••••••••">
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-2">Confirm Password</label>
                    <div class="relative">
                        <i data-lucide="lock" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5"></i>
                        <input type="password" name="confirm_password" required class="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary-500 outline-none" placeholder="••••••••">
                    </div>
                </div>

                <button type="submit" class="w-full py-3.5 px-6 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-lg shadow-lg shadow-primary-500/25 transition-all flex items-center justify-center gap-2">
                    Update Password
                    <i data-lucide="arrow-right" class="w-5 h-5"></i>
                </button>
            </form>
        <?php endif; ?>
    </div>
</div>

<?php include 'includes/footer.php'; ?>
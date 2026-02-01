<?php
require_once 'includes/db.php';

$success = '';
$error = '';
$debug_link = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim($_POST['email']);
    
    if (!empty($email)) {
        // Check if user exists
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$email]);
        
        if ($stmt->rowCount() > 0) {
            // Generate token
            $token = bin2hex(random_bytes(32));
            // Expire in 30 minutes
            $expires_at = date('Y-m-d H:i:s', time() + (30 * 60)); 
            
            // Delete old valid tokens for this email to keep DB clean
            $delStmt = $pdo->prepare("DELETE FROM password_resets WHERE email = ?");
            $delStmt->execute([$email]);
            
            // Insert new token
            $insStmt = $pdo->prepare("INSERT INTO password_resets (email, token, expires_at) VALUES (?, ?, ?)");
            if ($insStmt->execute([$email, $token, $expires_at])) {
                
                // Construct link
                $scheme = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http";
                $host = $_SERVER['HTTP_HOST'];
                $path = dirname($_SERVER['PHP_SELF']);
                $resetLink = "$scheme://$host$path/reset-password.php?token=$token&email=" . urlencode($email);
                
                // In a real production server, you would use:
                // mail($email, "Reset Your Password", "Click here: $resetLink");
                
                // For demonstration/local testing, we show the link:
                $success = "We have sent a password reset link to your email.";
                $debug_link = $resetLink; 
            } else {
                $error = "Something went wrong. Please try again.";
            }
        } else {
            // Security: Don't reveal if email exists or not, but for UX we usually say "If account exists..."
            $success = "If an account exists with that email, we have sent a reset link.";
        }
    } else {
        $error = "Please enter your email address.";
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
            <h2 class="text-3xl font-bold text-slate-900 mb-2">Forgot Password?</h2>
            <p class="text-slate-500">No worries! Enter your email and we'll send you reset instructions.</p>
        </div>

        <?php if($error): ?>
            <div class="mb-6 p-4 rounded-xl bg-red-50 text-red-600 text-sm flex items-start gap-3">
                <i data-lucide="alert-circle" class="w-5 h-5 shrink-0"></i>
                <span><?= htmlspecialchars($error) ?></span>
            </div>
        <?php endif; ?>

        <?php if($success): ?>
            <div class="mb-6 p-4 rounded-xl bg-green-50 text-green-700 text-sm flex items-start gap-3">
                <i data-lucide="check-circle" class="w-5 h-5 shrink-0"></i>
                <div>
                    <p><?= htmlspecialchars($success) ?></p>
                    <?php if($debug_link): ?>
                        <div class="mt-3 p-3 bg-white rounded border border-green-200 text-xs break-all">
                            <strong>Developer Note (Simulated Email):</strong><br>
                            <a href="<?= $debug_link ?>" class="text-primary-600 hover:underline"><?= $debug_link ?></a>
                        </div>
                    <?php endif; ?>
                </div>
            </div>
        <?php else: ?>
            <form method="POST" class="space-y-6">
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                    <div class="relative">
                        <i data-lucide="mail" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5"></i>
                        <input type="email" name="email" required class="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary-500 outline-none" placeholder="you@example.com">
                    </div>
                </div>

                <button type="submit" class="w-full py-3.5 px-6 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-lg shadow-lg shadow-primary-500/25 transition-all flex items-center justify-center gap-2">
                    Send Reset Link
                    <i data-lucide="arrow-right" class="w-5 h-5"></i>
                </button>
            </form>
        <?php endif; ?>

        <p class="mt-8 text-center text-slate-600">
            Remember your password? 
            <a href="signin.php" class="font-bold text-primary-600 hover:underline">Sign In</a>
        </p>
    </div>
</div>

<?php include 'includes/footer.php'; ?>
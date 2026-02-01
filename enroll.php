<?php
session_start();
require_once 'includes/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_SESSION['user_id']) && isset($_POST['course_id'])) {
    $user_id = $_SESSION['user_id'];
    $course_id = (int)$_POST['course_id'];
    
    // Check if already enrolled
    $check = $pdo->prepare("SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?");
    $check->execute([$user_id, $course_id]);
    
    if (!$check->fetch()) {
        $stmt = $pdo->prepare("INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)");
        $stmt->execute([$user_id, $course_id]);
    }
    
    header("Location: dashboard.php");
    exit;
}

header("Location: courses.php");
exit;
?>
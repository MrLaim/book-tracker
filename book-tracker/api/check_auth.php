<?php
// api/check_auth.php
error_reporting(0);
session_start();
header('Content-Type: application/json');

if (isset($_SESSION['user_id'])) {
    echo json_encode([
        'success' => true,
        'user' => [
            'id' => $_SESSION['user_id'],
            'login' => $_SESSION['user_login'],
            'role' => $_SESSION['role'] ?? false
        ]
    ]);
} else {
    echo json_encode(['success' => false]);
}
?>
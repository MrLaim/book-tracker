<?php
session_start();
header('Content-Type: application/json');

try {
    $pdo = require __DIR__ . '/../includes/db.php';
    
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    
    $login = trim($data['login'] ?? '');
    $password = $data['password'] ?? '';
    
    if (empty($login) || empty($password)) {
        echo json_encode(['success' => false, 'error' => 'Empty fields']);
        exit;
    }
    
    $stmt = $pdo->prepare("SELECT id, login, password, role FROM users WHERE login = ?");
    $stmt->execute([$login]);
    $user = $stmt->fetch();
    
    if (!$user) {
        echo json_encode(['success' => false, 'error' => 'Wrong password']);
        exit;
    }
    
    if (!password_verify($password, $user['password'])) {
        echo json_encode(['success' => false, 'error' => 'Wrong password']);
        exit;
    }
    
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['login'] = $user['login'];
    $_SESSION['role'] = $user['role'];
    
    echo json_encode([
        'success' => true,
        'user' => [
            'id' => $user['id'],
            'login' => $user['login'],
            'role' => $user['role']
        ]
    ]);
    
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => 'Server error']);
}
<?php
session_start();
header('Content-Type: application/json');

$pdo = require '../includes/db.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!$data) {
    echo json_encode([
        'success' => false,
        'error' => 'Некорректные данные'
    ]);
    exit;
}

$login = trim($data['login'] ?? '');
$password = $data['password'] ?? '';
$role = $data['role'] ?? 'user';

if (empty($login) || empty($password)) {
    echo json_encode(['success' => false, 'error' => 'Заполните все поля']);
    exit;
}

if (strlen($login) < 3) {
    echo json_encode(['success' => false, 'error' => 'Логин должен содержать минимум 3 символа']);
    exit;
}

if (strlen($password) < 3) {
    echo json_encode(['success' => false, 'error' => 'Пароль должен содержать минимум 3 символа']);
    exit;
}

$stmt = $pdo->prepare("SELECT id FROM users WHERE login = ?");
$stmt->execute([$login]);

if ($stmt->fetch()) {
    echo json_encode(['success' => false, 'error' => 'Пользователь с таким логином уже существует']);
    exit;
}

$hashedPassword = password_hash($password, PASSWORD_DEFAULT);
$stmt = $pdo->prepare("INSERT INTO users (login, password, role) VALUES (?, ?, ?)");
$stmt->execute([$login, $hashedPassword, $role]);

$userId = $pdo->lastInsertId();
$_SESSION['user_id'] = $userId;
$_SESSION['user_login'] = $login;
$_SESSION['role'] = $role;

echo json_encode([
    'success' => true,
    'user' => [
        'id' => $userId,
        'login' => $login,
        'role' => $role
    ]
]);
?>
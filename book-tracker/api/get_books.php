<?php
error_reporting(0);
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'error' => 'Не авторизован']);
    exit;
}

try {
    $pdo = require __DIR__ . '/../includes/db.php';
    
    $isAdmin = isset($_SESSION['role']) && $_SESSION['role'] === 'admin';
    
    if ($isAdmin) {
        $sql = "SELECT b.*, u.login as user_login 
                FROM books b 
                JOIN users u ON b.user_id = u.id 
                ORDER BY b.created_at DESC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute();
        $books = $stmt->fetchAll();
    } else {
        $stmt = $pdo->prepare("SELECT * FROM books WHERE user_id = ? ORDER BY created_at DESC");
        $stmt->execute([$_SESSION['user_id']]);
        $books = $stmt->fetchAll();
    }
    
    echo json_encode(['success' => true, 'books' => $books]);
    
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => 'Ошибка сервера']);
}
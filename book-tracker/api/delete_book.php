<?php
// api/delete_book.php
error_reporting(0);
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'error' => 'Не авторизован']);
    exit;
}

$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data) {
    echo json_encode(['success' => false, 'error' => 'Неверный формат данных']);
    exit;
}

$id = (int)($data['id'] ?? 0);

try {
    $pdo = require '../includes/db.php';
    
    $isAdmin = isset($_SESSION['role']) && $_SESSION['role'] === 'admin';
    
    if ($isAdmin) {
        $stmt = $pdo->prepare("DELETE FROM books WHERE id = ?");
        $stmt->execute([$id]);
    } else {
        $stmt = $pdo->prepare("DELETE FROM books WHERE id = ? AND user_id = ?");
        $stmt->execute([$id, $_SESSION['user_id']]);
    }
    
    if ($stmt->rowCount() > 0) {
        echo json_encode(['success' => true, 'message' => 'Книга удалена']);
    } else {
        echo json_encode(['success' => false, 'error' => 'Книга не найдена или нет прав']);
    }
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false, 
        'error' => 'Ошибка базы данных'
    ]);
} catch (Exception $e) {
    echo json_encode([
        'success' => false, 
        'error' => 'Ошибка сервера'
    ]);
}
?>
<?php
// api/update_status.php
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
$status = $data['status'] ?? 'want';

$allowedStatuses = ['want', 'reading', 'read'];
if (!in_array($status, $allowedStatuses)) {
    echo json_encode(['success' => false, 'error' => 'Недопустимый статус']);
    exit;
}

try {
    $pdo = require '../includes/db.php';
    
    $isAdmin = isset($_SESSION['role']) && $_SESSION['role'] === 'admin';
    
    if ($isAdmin) {
        $sql = "UPDATE books SET status = ? WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $result = $stmt->execute([$status, $id]);
    } else {
        $sql = "UPDATE books SET status = ? WHERE id = ? AND user_id = ?";
        $stmt = $pdo->prepare($sql);
        $result = $stmt->execute([$status, $id, $_SESSION['user_id']]);
    }
    
    if ($result && $stmt->rowCount() > 0) {
        echo json_encode([
            'success' => true,
            'message' => 'Статус обновлён'
        ]);
    } else {
        echo json_encode([
            'success' => false, 
            'error' => 'Книга не найдена или нет прав'
        ]);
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
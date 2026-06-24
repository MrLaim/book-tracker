<?php
// api/edit_book.php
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
$title = trim($data['title'] ?? '');
$author = trim($data['author'] ?? '');
$genre = trim($data['genre'] ?? '');
$year = isset($data['year']) && !empty($data['year']) ? (int)$data['year'] : null;
$cover = trim($data['cover'] ?? '');
$status = $data['status'] ?? 'want';
$rating = isset($data['rating']) ? (int)$data['rating'] : 0;
$review = trim($data['review'] ?? '');

if (empty($title) || empty($author)) {
    echo json_encode(['success' => false, 'error' => 'Название и автор обязательны']);
    exit;
}

if ($rating < 0) $rating = 0;
if ($rating > 5) $rating = 5;

try {
    $pdo = require '../includes/db.php';
    
    $isAdmin = isset($_SESSION['role']) && $_SESSION['role'] === 'admin';
    
    if ($isAdmin) {
        $sql = "UPDATE books SET 
                    title = ?, 
                    author = ?, 
                    genre = ?, 
                    year = ?, 
                    cover = ?, 
                    status = ?, 
                    rating = ?, 
                    review = ? 
                WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $result = $stmt->execute([
            $title, $author, $genre, $year, $cover, $status, $rating, $review, $id
        ]);
    } else {
        $sql = "UPDATE books SET 
                    title = ?, 
                    author = ?, 
                    genre = ?, 
                    year = ?, 
                    cover = ?, 
                    status = ?, 
                    rating = ?, 
                    review = ? 
                WHERE id = ? AND user_id = ?";
        $stmt = $pdo->prepare($sql);
        $result = $stmt->execute([
            $title, $author, $genre, $year, $cover, $status, $rating, $review, $id, $_SESSION['user_id']
        ]);
    }
    
    if ($result && $stmt->rowCount() > 0) {
        echo json_encode([
            'success' => true,
            'message' => 'Книга успешно обновлена'
        ]);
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
<?php
// api/add_book.php
error_reporting(0);
ini_set('display_errors', 0);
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
    
    $sql = "INSERT INTO books (user_id, title, author, genre, year, cover, status, rating, review) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        $_SESSION['user_id'], 
        $title, 
        $author, 
        $genre, 
        $year, 
        $cover, 
        $status, 
        $rating, 
        $review
    ]);
    
    echo json_encode([
        'success' => true, 
        'id' => $pdo->lastInsertId(),
        'message' => 'Книга успешно добавлена'
    ]);
    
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
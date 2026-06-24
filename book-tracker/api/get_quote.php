<?php
// api/get_quote.php
error_reporting(0);
session_start();
header('Content-Type: application/json');

try {
    $pdo = require '../includes/db.php';
    
    $stmt = $pdo->prepare("
        SELECT b.title, b.author, b.review, u.login as user_login 
        FROM books b
        JOIN users u ON b.user_id = u.id
        WHERE b.status = 'read' 
        AND b.review IS NOT NULL 
        AND b.review != ''
        ORDER BY RAND()
        LIMIT 10
    ");
    $stmt->execute();
    $readBooks = $stmt->fetchAll();
    
    if (empty($readBooks)) {
        echo json_encode([
            'success' => true,
            'quotes' => [[
                'text' => 'Пока нет отзывов у прочитанных книг. Добавьте книгу со статусом «Прочитал» и напишите отзыв!',
                'source' => 'Библиотека',
                'user' => 'Система'
            ]]
        ]);
        exit;
    }
    
    shuffle($readBooks);
    $selected = array_slice($readBooks, 0, 3);
    
    $quotes = array_map(function($book) {
        $text = mb_substr($book['review'], 0, 120, 'UTF-8');
        if (mb_strlen($book['review'], 'UTF-8') > 120) $text .= '…';
        return [
            'text' => $text,
            'source' => $book['title'] . ' — ' . $book['author'],
            'user' => $book['user_login']
        ];
    }, $selected);
    
    echo json_encode(['success' => true, 'quotes' => $quotes]);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => true,
        'quotes' => [[
            'text' => 'Добавьте первую книгу со статусом «Прочитал» и напишите отзыв!',
            'source' => 'Библиотека',
            'user' => 'Система'
        ]]
    ]);
}
?>
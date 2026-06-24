<?php
// api/logout.php
error_reporting(0);
session_start();
session_unset();
session_destroy();
header('Content-Type: application/json');
echo json_encode(['success' => true]);
?>
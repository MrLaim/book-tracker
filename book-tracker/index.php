<?php
session_start();
?>
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <title>Книжный шкаф | Трекер чтения</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
<div id="appRoot">
    <div class="loading-container">
        <div class="loader">Загрузка...</div>
    </div>
</div>

<style>
    .loading-container {
        display: flex;
        justify-content: center;
        align-items: center;
        height: 100vh;
        background: #F4F6FA;
    }
    .loader {
        font-size: 1.2rem;
        color: #3B82F6;
        animation: pulse 1.5s ease-in-out infinite;
    }
    @keyframes pulse {
        0%, 100% { opacity: 0.4; }
        50% { opacity: 1; }
    }
</style>

<script>
    window.sessionData = {
        user_id: <?php echo json_encode($_SESSION['user_id'] ?? null); ?>,
        user_login: <?php echo json_encode($_SESSION['user_login'] ?? null); ?>,
        role: <?php echo json_encode($_SESSION['role'] ?? false); ?>
    };
</script>
<script src="js/app.js"></script>
</body>
</html>
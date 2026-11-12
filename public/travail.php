<?php
    $id = $_GET['id'] ?? '';

    if (!is_string($id) || !preg_match('/^[a-z0-9-]{1,30}$/', $id)) {
        http_response_code(404);
        require __DIR__ . '/404.php';
        exit;
    }

    $titre = 'Travail';
    require __DIR__ . '/includes/header.php';
?>

<div id="app" data-id="<?= htmlspecialchars($id) ?>"></div>

<?php
    require __DIR__ . '/includes/footer.php'; 
?>
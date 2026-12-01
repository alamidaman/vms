<?php require_once __DIR__.'/app/bootstrap.php'; header('Location: '.(is_logged_in()?'admin/dashboard.php':'login.php')); exit;

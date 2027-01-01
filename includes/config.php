<?php
// Settings. To change them on your own server, copy config.local.example.php
// to config.local.php and edit that. It is never uploaded to GitHub.
return array_merge([
    'db_host' => '127.0.0.1',
    'db_port' => 3306,
    'db_name' => 'cleanherbs_db',
    'db_user' => 'root',   // XAMPP default
    'db_pass' => '',       // XAMPP default
    'free_delivery_from' => 499,
    'delivery_fee' => 49,
    'show_errors' => false,
], is_file(__DIR__ . '/config.local.php') ? require __DIR__ . '/config.local.php' : []);

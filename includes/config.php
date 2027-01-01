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
    'pack_until' => 14,    // orders before 2 pm are packed the same day
    'return_days' => 7,    // how long after delivery a customer can ask for a return
    // For the GST bill. These are samples. Ask an accountant for the right rate and HSN codes
    'shop_address' => '12 Sample Street, Pune',
    'shop_state' => 'Maharashtra',
    'shop_pincode' => '411001',
    'gstin' => '27ABCDE1234F1Z5 (sample)',
    'gst_rate' => 5,       // percent, already inside the prices
    'hsn' => ['turmeric' => '0910', 'methi' => '0910', 'cinnamon' => '0906', 'beetroot' => '0712', 'multani-mitti' => '2508', 'other' => '1211'],
    'ga4_id' => '',        // your Google Analytics 4 ID, like G-ABC123. Empty means no tracking
    'setup_code' => '',    // needed to create the admin account on a public server. See README
    'show_errors' => false,
], is_file(__DIR__ . '/config.local.php') ? require __DIR__ . '/config.local.php' : []);

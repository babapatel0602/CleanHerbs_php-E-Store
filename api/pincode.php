<?php
// Answers "when does it reach me?" for one PIN code, and remembers the code for the next page.
require __DIR__ . '/../includes/functions.php';
require __DIR__ . '/../includes/delivery.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') go('../shop.php');
check_csrf();
$pin = preg_replace('/\D/', '', posted('pin', 12));
$delivery = delivery_to($pin, time());
$problem = is_string($delivery) ? $delivery : null;
if (!$problem) $_SESSION['pin'] = $pin;
if (wants_json()) send_json($problem ? ['error' => $problem] : ['text' => delivery_words($delivery), 'state' => count($delivery['states']) === 1 ? $delivery['states'][0] : '', 'from' => date('Y-m-d', $delivery['from']), 'to' => date('Y-m-d', $delivery['to'])]);
if ($problem) flash($problem, 'bad');
$herb = posted('herb', 120);
go(preg_match('/^[a-z0-9-]+$/', $herb) ? '../product.php?herb=' . $herb . '#delivery' : '../shop.php');

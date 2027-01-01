<?php
// Returns. The customer asks within a few days of delivery, and the shop owner approves or refuses.
require_once __DIR__ . '/bill.php';

const RETURN_REASONS = ['torn' => 'The pouch arrived torn', 'wrong' => 'I got the wrong herb', 'missing' => 'A pouch was missing'];

/** The packs of an order, always in the same sequence. */
function order_packs(int $order_id): array
{
    return run('SELECT i.*, p.slug, p.image, p.color_field, p.color_pigment, p.color_ink FROM order_items i LEFT JOIN products p ON p.id = i.product_id WHERE i.order_id = ? ORDER BY i.id', [$order_id])->fetchAll();
}

/** The return of an order with its packs, or null. */
function return_of(int $order_id): ?array
{
    $return = run('SELECT * FROM order_returns WHERE order_id = ?', [$order_id])->fetch();
    if (!$return) return null;
    $return['packs'] = run('SELECT i.name, i.grams, i.size_id, r.quantity FROM return_items r JOIN order_items i ON i.id = r.item_id WHERE r.return_id = ? ORDER BY i.id', [$return['id']])->fetchAll();
    return $return;
}

/** Only delivered orders, only for a few days, and only once. */
function can_return(array $order): bool
{
    global $config;
    return $order['status'] === 'Delivered' && $order['delivered_at'] && strtotime($order['delivered_at']) > time() - $config['return_days'] * 86400 && !return_of($order['id']);
}

/** What the customer gets back, in paise: what they really paid for these packs. Delivery comes back only with the whole order. */
function refund_for(array $order, array $items, array $picked): int
{
    $lines = bill_lines($order, $items);
    $refund = 0;
    foreach ($items as $i => $item) $refund += intdiv($lines[$i]['total'] * $picked[$i], (int) $item['quantity']);
    $whole = array_sum($picked) === array_sum(array_map(fn($item) => (int) $item['quantity'], $items));
    return $refund + ($whole && $order['delivery'] > 0 ? (int) round($order['delivery'] * 100) : 0);
}

/** What the customer reads about their return. */
function return_news(array $return): string
{
    return match ($return['status']) {
        'Asked' => 'We are looking at it. The answer will show here.',
        'Approved' => $return['reason'] === 'missing' ? 'Approved. We will refund you soon.' : 'Approved. Please keep the packs ready for the courier. We refund you when they reach us.',
        'Refunded' => 'Refunded on ' . date('j F Y', strtotime($return['refunded_at'])) . '.',
        'Refused' => 'We could not accept this return.',
    };
}

/** "Rose petal 100 g, 2 packs" */
function pack_line(array $pack): string
{
    return $pack['name'] . ' ' . size_label($pack['grams']) . ', ' . $pack['quantity'] . ((int) $pack['quantity'] === 1 ? ' pack' : ' packs');
}

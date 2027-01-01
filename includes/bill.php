<?php
// The GST bill. Shop prices already include GST, so the tax is worked out backwards from what the customer paid.
// The rate, the HSN codes and the GST number are in config.php. Ask an accountant before you use this for a real business.

/** The financial year runs from April to March: 1 January 2027 is in 26-27. */
function bill_year(int $time): string
{
    $year = (int) date('Y', $time) - (date('n', $time) < 4 ? 1 : 0);
    return sprintf('%02d-%02d', $year % 100, ($year + 1) % 100);
}

/** Gives an order the next bill number of this year. Call it inside a transaction. An order keeps its first number. */
function give_bill(int $order_id): void
{
    $start = 'CH/' . bill_year(time()) . '/';
    $last = run('SELECT MAX(bill) FROM orders WHERE bill LIKE ? FOR UPDATE', [$start . '%'])->fetchColumn();
    run('UPDATE orders SET bill = ?, billed_at = NOW() WHERE id = ? AND bill IS NULL', [$start . sprintf('%05d', (int) substr((string) $last, -5) + 1), $order_id]);
}

/** Every line of the bill, in paise, so nothing is lost by rounding. The discount is shared out over the packs. */
function bill_lines(array $order, array $items): array
{
    global $config;
    $paise = fn($rupees) => (int) round((float) $rupees * 100);
    $rate = $config['gst_rate'];
    $subtotal = $paise($order['subtotal']);
    $left = $paise($order['discount']);
    $lines = [];
    foreach ($items as $i => $item) {
        $full = $paise($item['price']) * (int) $item['quantity'];
        $off = $i === count($items) - 1 ? $left : (int) round($paise($order['discount']) * $full / $subtotal);
        $left -= $off;
        $lines[] = ['name' => $item['name'] . ', ' . size_label($item['grams']), 'hsn' => $config['hsn'][$item['slug'] ?? ''] ?? $config['hsn']['other'], 'quantity' => (int) $item['quantity'], 'price' => $paise($item['price']), 'off' => $off, 'total' => $full - $off];
    }
    if ($order['delivery'] > 0) $lines[] = ['name' => 'Delivery', 'hsn' => '', 'quantity' => 1, 'price' => $paise($order['delivery']), 'off' => 0, 'total' => $paise($order['delivery'])];
    foreach ($lines as &$line) {
        // Inside the shop's own state the tax is split into two equal halves, so each half is rounded.
        $line['tax'] = $order['state'] === $config['shop_state'] ? 2 * (int) round($line['total'] * $rate / (200 + 2 * $rate)) : (int) round($line['total'] * $rate / (100 + $rate));
        $line['before'] = $line['total'] - $line['tax'];
    }
    return $lines;
}

/** 1234.50 becomes "One thousand two hundred thirty-four rupees and fifty paise only". */
function in_words(int $paise): string
{
    $small = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    $tens = [2 => 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    $say = function (int $n) use (&$say, $small, $tens): string {
        foreach ([10000000 => 'crore', 100000 => 'lakh', 1000 => 'thousand', 100 => 'hundred'] as $size => $name) {
            if ($n >= $size) return trim($say(intdiv($n, $size)) . ' ' . $name . ' ' . $say($n % $size));
        }
        return $n < 20 ? $small[$n] : $tens[intdiv($n, 10)] . ($n % 10 ? '-' . $small[$n % 10] : '');
    };
    $rupees = intdiv($paise, 100);
    return ucfirst(($rupees ? $say($rupees) : 'zero') . ($rupees === 1 ? ' rupee' : ' rupees') . ($paise % 100 ? ' and ' . $say($paise % 100) . ' paise' : '') . ' only');
}

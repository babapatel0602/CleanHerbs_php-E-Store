<?php
// When does a parcel arrive? Worked out from the PIN code, the time of the order and the days off.

// The first digits of a PIN code tell the state. Longer starts win over shorter ones. Some codes cross a border, so they have two states.
const PIN_STATES = [
    '11' => ['Delhi'], '12' => ['Haryana'], '13' => ['Haryana'], '14' => ['Punjab'], '15' => ['Punjab'], '16' => ['Chandigarh', 'Punjab'], '17' => ['Himachal Pradesh'], '18' => ['Jammu and Kashmir'], '19' => ['Jammu and Kashmir'], '194' => ['Ladakh'],
    '20' => ['Uttar Pradesh'], '21' => ['Uttar Pradesh'], '22' => ['Uttar Pradesh'], '23' => ['Uttar Pradesh'], '24' => ['Uttar Pradesh', 'Uttarakhand'], '25' => ['Uttar Pradesh'], '26' => ['Uttar Pradesh', 'Uttarakhand'], '27' => ['Uttar Pradesh'], '28' => ['Uttar Pradesh'],
    '30' => ['Rajasthan'], '31' => ['Rajasthan'], '32' => ['Rajasthan'], '33' => ['Rajasthan'], '34' => ['Rajasthan'], '36' => ['Gujarat'], '37' => ['Gujarat'], '38' => ['Gujarat'], '39' => ['Gujarat'], '396' => ['Gujarat', 'Dadra and Nagar Haveli and Daman and Diu'],
    '40' => ['Maharashtra'], '41' => ['Maharashtra'], '42' => ['Maharashtra'], '43' => ['Maharashtra'], '44' => ['Maharashtra'], '403' => ['Goa'], '45' => ['Madhya Pradesh'], '46' => ['Madhya Pradesh'], '47' => ['Madhya Pradesh'], '48' => ['Madhya Pradesh'], '49' => ['Chhattisgarh'],
    '50' => ['Telangana'], '51' => ['Andhra Pradesh'], '52' => ['Andhra Pradesh'], '53' => ['Andhra Pradesh'], '56' => ['Karnataka'], '57' => ['Karnataka'], '58' => ['Karnataka'], '59' => ['Karnataka'],
    '60' => ['Tamil Nadu'], '61' => ['Tamil Nadu'], '62' => ['Tamil Nadu'], '63' => ['Tamil Nadu'], '64' => ['Tamil Nadu'], '605' => ['Puducherry', 'Tamil Nadu'], '67' => ['Kerala'], '68' => ['Kerala'], '69' => ['Kerala'], '68255' => ['Lakshadweep'],
    '70' => ['West Bengal'], '71' => ['West Bengal'], '72' => ['West Bengal'], '73' => ['West Bengal'], '74' => ['West Bengal'], '737' => ['Sikkim'], '744' => ['Andaman and Nicobar Islands'], '75' => ['Odisha'], '76' => ['Odisha'], '77' => ['Odisha'],
    '78' => ['Assam'], '790' => ['Arunachal Pradesh'], '791' => ['Arunachal Pradesh'], '792' => ['Arunachal Pradesh'], '793' => ['Meghalaya'], '794' => ['Meghalaya'], '795' => ['Manipur'], '796' => ['Mizoram'], '797' => ['Nagaland'], '798' => ['Nagaland'], '799' => ['Tripura'],
    '80' => ['Bihar'], '81' => ['Bihar', 'Jharkhand'], '82' => ['Bihar', 'Jharkhand'], '83' => ['Jharkhand'], '84' => ['Bihar'], '85' => ['Bihar', 'Jharkhand'],
];
const SLOW_STATES = ['Jammu and Kashmir', 'Ladakh', 'Sikkim', 'Assam', 'Arunachal Pradesh', 'Meghalaya', 'Manipur', 'Mizoram', 'Nagaland', 'Tripura', 'Andaman and Nicobar Islands', 'Lakshadweep'];

function pin_states(string $pin): array
{
    foreach ([5, 3, 2] as $length) if (isset(PIN_STATES[substr($pin, 0, $length)])) return PIN_STATES[substr($pin, 0, $length)];
    return [];
}

/** Sundays and the three national holidays. Nothing is packed or delivered on these days. */
function day_off(int $day): bool
{
    return date('w', $day) === '0' || in_array(date('j-n', $day), ['26-1', '15-8', '2-10'], true);
}

function working_days_later(int $day, int $count): int
{
    while ($count > 0) { $day = strtotime('+1 day', $day); if (!day_off($day)) $count--; }
    return $day;
}

/** Where and when: states, first day and last day. Or a sentence that says what is wrong with the PIN code. */
function delivery_to(string $pin, int $now): array|string
{
    global $config;
    if (!preg_match('/^[1-9]\d{5}$/', $pin)) return 'Enter a 6-digit PIN code.';
    if ($pin[0] === '9') return 'We cannot deliver to army post offices yet.';
    $states = pin_states($pin);
    if (!$states) return 'We do not know this PIN code. Please check it.';
    $shop = $config['shop_pincode'];
    [$least, $most] = match (true) {
        substr($pin, 0, 3) === substr($shop, 0, 3) => [1, 2],
        in_array($config['shop_state'], $states, true) => [2, 3],
        (bool) array_intersect($states, SLOW_STATES) => [6, 9],
        $pin[0] === $shop[0] => [3, 4],
        default => [4, 6],
    };
    $packed = strtotime('today', $now);
    if ((int) date('G', $now) >= $config['pack_until'] || day_off($packed)) $packed = working_days_later($packed, 1);
    return ['states' => $states, 'from' => working_days_later($packed, $least), 'to' => working_days_later($packed, $most)];
}

function delivery_words(array $delivery): string
{
    return 'Arrives in ' . implode(' or ', $delivery['states']) . ' between ' . date('l j F', $delivery['from']) . ' and ' . date('l j F', $delivery['to']) . '. You can pay on delivery.';
}

/** Is this order later than we promised? */
function is_late(array $order): bool
{
    return $order['expected_by'] && in_array($order['status'], ['Placed', 'Packed', 'Shipped'], true) && $order['expected_by'] < date('Y-m-d');
}

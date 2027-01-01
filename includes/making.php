<?php
// The 3D story on every herb page: from the plant on the tray to the powder in your glass or bowl.
// piece: what lies on the tray (leaf, root, fruit, pod, lump, quill, slice, petal or seed). fresh and dried: its colour before and after drying.
// use: glass or bowl. base, done and deep: the mixture before, after, and where the powder is thick. thin: how cloudy it is, before and after.
$milk = ['use' => 'glass', 'base' => '#F7F0E2', 'thin' => [13, 13], 'foam' => .8, 'steam' => 1];
$tea = ['use' => 'glass', 'base' => '#EAF0E6', 'thin' => [.3, 2.6], 'foam' => .1, 'steam' => 1];
$paste = ['use' => 'bowl', 'base' => '#FAF4EA', 'thin' => [30, 30], 'foam' => 0, 'steam' => 0];
return [
    'moringa' => ['piece' => 'leaf', 'fresh' => '#5C9E2B', 'dried' => '#7E9B47', 'done' => '#BDCB84', 'deep' => '#6C8B36', 'foam' => .5, 'steam' => 0] + $milk + ['steps' => [
        'The small leaves are stripped from the stem and laid out in the shade. They are ready when they crumble between two fingers.',
        'They are ground in small lots. A hot grinder would turn the green to brown.',
        'A fine sieve holds back the bits of stem.',
        'One teaspoon turns a glass of banana smoothie soft green.']],
    'hibiscus' => ['piece' => 'petal', 'fresh' => '#D3143F', 'dried' => '#7E1236', 'done' => '#D690A4', 'deep' => '#9C2F55'] + $paste + ['steps' => [
        'The red petals are pulled from the flower and dried until they feel like thin paper.',
        'Grinding breaks the petals down to a deep pink powder.',
        'The powder is sieved, so it rinses out of hair more easily.',
        'Stir it into curd. The pink spreads in seconds.']],
    'amla' => ['piece' => 'fruit', 'fresh' => '#B5C24A', 'dried' => '#7D6A34', 'done' => '#D5C592', 'deep' => '#8F7B35'] + $paste + ['steps' => [
        'The sour green fruit is cut from its seed and dried until it is dark and wrinkled.',
        'The dry fruit is hard, so it takes time to grind.',
        'Only the fine, pale powder goes through the sieve.',
        'Mix it with curd in a steel or glass bowl, never an iron one.']],
    'ashwagandha' => ['piece' => 'root', 'fresh' => '#CDAF7E', 'dried' => '#AE8A58', 'done' => '#E6D2AC', 'deep' => '#B98D57'] + $milk + ['steps' => [
        'The thin roots are washed, cut and dried until they snap.',
        'The snapped roots are ground. This is when the strong, earthy smell comes out.',
        'Sieving takes out the woody fibres.',
        'Stir a quarter teaspoon into warm milk, and keep stirring as you drink.']],
    'triphala' => ['piece' => 'fruit', 'fresh' => '#A2935A', 'dried' => '#63452B', 'done' => '#B98A55', 'deep' => '#7A4E2A', 'thin' => [.3, 3.4]] + $tea + ['steps' => [
        'Three dried fruits make triphala: amla, bibhitaki and haritaki.',
        'Each fruit is ground on its own, because one is softer than the others.',
        'The three powders are sieved and mixed in equal parts.',
        'Stir half a teaspoon into warm water, after dinner.']],
    'reetha' => ['piece' => 'fruit', 'fresh' => '#C08A45', 'dried' => '#7B4620', 'done' => '#C79A62', 'deep' => '#8A5626', 'thin' => [.3, 2.2], 'foam' => 1, 'steam' => 0] + $tea + ['steps' => [
        'The round soapnuts dry until the shell turns brown and wrinkled. The hard seed is taken out.',
        'Only the shell is ground. That is where the natural soap is.',
        'The powder is sieved fine. It can make you sneeze, so open the pouch gently.',
        'Stir it into warm water and a soft foam appears.']],
    'turmeric' => ['piece' => 'root', 'fresh' => '#D98A1E', 'dried' => '#B9781C', 'done' => '#EFC04F', 'deep' => '#D08A12'] + $milk + ['steps' => [
        'Turmeric fingers are boiled first, then dried until they are hard and ring like wood.',
        'Grinding turns the dull fingers a bright, deep gold.',
        'The sieve catches the last hard pieces.',
        'Half a teaspoon colours a whole glass of warm milk.']],
    'neem' => ['piece' => 'leaf', 'fresh' => '#3F8A35', 'dried' => '#5C7B45', 'done' => '#8FA972', 'deep' => '#4A7038'] + $paste + ['steps' => [
        'The long, toothed leaves are washed and dried in the shade.',
        'They are ground to a dark green powder that smells sharp and bitter.',
        'The sieve holds back the stalks.',
        'Mix it with rose water or curd for a thin, smooth pack.']],
    'shikakai' => ['piece' => 'pod', 'fresh' => '#8E6A3A', 'dried' => '#5B3724', 'done' => '#B98C6E', 'deep' => '#7C4A34'] + $paste + ['steps' => [
        'The flat pods dry on the tray until the seeds rattle inside.',
        'The dry pods are broken and ground.',
        'A pod is full of fibre, so this powder is sieved with care.',
        'Mix it with warm water to a thin, brown paste. It hardly foams, and that is normal.']],
    'rose' => ['piece' => 'petal', 'fresh' => '#E87C98', 'dried' => '#C07388', 'done' => '#F2C6CB', 'deep' => '#D0798C', 'steam' => 0] + $milk + ['steps' => [
        'Damask roses are picked early in the morning. The petals dry gently, so the smell stays in.',
        'Petals are light. A full tray makes only a little powder.',
        'The dusty pink powder falls through the sieve.',
        'Let a teaspoon soak in cold milk, then make lassi with it.']],
    'tulsi' => ['piece' => 'leaf', 'fresh' => '#5E8C3A', 'dried' => '#6F7B45', 'done' => '#A58F3C', 'deep' => '#5B5C22'] + $tea + ['steps' => [
        'The leaves and a few flower tips are dried in the shade.',
        'Grinding brings out a smell close to clove.',
        'The sieve takes out the little stems.',
        'Steep it in hot water with a lid on, so the smell stays in the cup.']],
    'safed-musli' => ['piece' => 'root', 'fresh' => '#E4DCC6', 'dried' => '#CFC3A6', 'done' => '#F3EAD6', 'deep' => '#CDBF9F'] + $milk + ['steps' => [
        'The thin white roots are washed and peeled by hand, then dried until they are brittle.',
        'The dry roots break easily and grind to a pale powder.',
        'Good powder is cream white, with no dark specks of skin.',
        'Stir it into warm milk and wait two minutes. It thickens a little.']],
    'shatavari' => ['piece' => 'root', 'fresh' => '#E8DABB', 'dried' => '#C4A877', 'done' => '#EAD6AE', 'deep' => '#C7A66B'] + $milk + ['steps' => [
        'The long, juicy roots are peeled while they are fresh, then dried until they shrink and harden.',
        'The dry roots are tough, so they are ground slowly.',
        'The sieve holds back the stringy fibre from the middle of the root.',
        'Stir half a teaspoon into warm milk. It tastes mild and slightly sweet.']],
    'mulethi' => ['piece' => 'quill', 'fresh' => '#B98F4A', 'dried' => '#8F6530', 'done' => '#D9B56A', 'deep' => '#A97A2B', 'thin' => [.3, 2.4]] + $tea + ['steps' => [
        'The roots are cut into sticks and dried. They are brown outside and yellow inside.',
        'The woody sticks are ground until the yellow shows.',
        'Mulethi is stringy, so it is sieved more than once.',
        'Stir a quarter teaspoon into hot water. It sweetens the cup by itself.']],
    'cinnamon' => ['piece' => 'quill', 'fresh' => '#B56A3A', 'dried' => '#8A4B24', 'done' => '#D8A577', 'deep' => '#A4532A'] + $milk + ['steps' => [
        'The inner bark is peeled from the branch. It rolls up by itself as it dries.',
        'The rolls are ground just before packing, because the smell fades quickly.',
        'The sieve catches splinters of bark.',
        'A pinch is enough for a glass of warm milk.']],
    'indigo' => ['piece' => 'leaf', 'fresh' => '#4E8A5A', 'dried' => '#4C6B66', 'base' => '#C9D3CF', 'done' => '#3F5F78', 'deep' => '#1E3150'] + $paste + ['steps' => [
        'The small green leaves are dried quickly, so the blue inside them is kept for later.',
        'The powder looks green, not blue. That is how it should be.',
        'It is sieved very fine, because lumps leave pale patches in the hair.',
        'Mix it with warm water and wait ten minutes. The blue begins to show on top.']],
    'beetroot' => ['piece' => 'slice', 'fresh' => '#A3184A', 'dried' => '#6F1431', 'done' => '#E58CA8', 'deep' => '#A8264F', 'steam' => 0, 'foam' => .5] + $milk + ['steps' => [
        'Fresh beetroot is washed, sliced thin and dried until the slices curl.',
        'The dry slices are ground to a deep red powder.',
        'It pulls water from the air, so it is sieved and packed straight away.',
        'Half a teaspoon turns a glass of buttermilk bright pink.']],
    'bhringraj' => ['piece' => 'leaf', 'fresh' => '#55823A', 'dried' => '#5A6640', 'base' => '#F3E6B0', 'done' => '#7E8A3A', 'deep' => '#3F5220', 'thin' => [.8, 3], 'foam' => 0, 'steam' => .4] + $tea + ['steps' => [
        'The whole leafy tops are picked when the small white flowers open, then dried in the shade.',
        'The leaves darken as they dry, so the powder is a dull olive green.',
        'The sieve takes out the stems and flower heads.',
        'Stir it into warm coconut oil to make a simple hair oil.']],
    'manjistha' => ['piece' => 'root', 'fresh' => '#B9543A', 'dried' => '#8C3A28', 'done' => '#D79A83', 'deep' => '#A63A26'] + $paste + ['steps' => [
        'The thin red roots of this climbing plant are washed and dried.',
        'They were once used to dye cloth, and the colour comes out as they are ground.',
        'The brick-red powder is sieved fine for the skin.',
        'Mix a teaspoon with curd. It can leave a light tint, so test it first.']],
    'multani-mitti' => ['piece' => 'lump', 'fresh' => '#C9AC78', 'dried' => '#D9C193', 'base' => '#EFE8DA', 'done' => '#D8BE92', 'deep' => '#AE8C57'] + $paste + ['steps' => [
        'This one is not a herb. It is a soft natural clay, dug up in lumps and dried in the air.',
        'The dry lumps crumble easily.',
        'Sieving removes sand and grit that could scratch the skin.',
        'Mix it with rose water to a smooth paste, as thick as curd.']],
    'henna' => ['piece' => 'leaf', 'fresh' => '#6E9636', 'dried' => '#87894A', 'base' => '#DAD8A6', 'done' => '#8A8434', 'deep' => '#5A4018'] + $paste + ['steps' => [
        'Mehndi leaves are picked, dried in the shade and sorted.',
        'They are ground to a khaki-green powder that smells like hay.',
        'Hair henna must be very fine, or it is hard to rinse out.',
        'Mix it with warm black tea and let it rest. The top turns darker as the colour is released.']],
    'orange-peel' => ['piece' => 'petal', 'fresh' => '#F08A1D', 'dried' => '#C96E1E', 'done' => '#F0BC7C', 'deep' => '#DC8024'] + $paste + ['steps' => [
        'The peel is cut from washed oranges and dried until it snaps.',
        'Grinding fills the room with the smell of orange.',
        'The sieve holds back the hard bits of white pith.',
        'Mix a teaspoon with curd or clay for a face pack.']],
    'brahmi' => ['piece' => 'leaf', 'fresh' => '#4FA052', 'dried' => '#64895B', 'base' => '#F3E6B0', 'done' => '#8BA556', 'deep' => '#45682F', 'thin' => [.8, 3], 'foam' => 0, 'steam' => .4] + $tea + ['steps' => [
        'This small plant grows near water. The thick little leaves take days to dry.',
        'Dry brahmi is light and grinds to a soft green powder.',
        'The sieve takes out the thin stems.',
        'Warm it in coconut oil, then strain it for a light hair oil.']],
    'methi' => ['piece' => 'seed', 'fresh' => '#C2A23A', 'dried' => '#B08A2A', 'done' => '#EAD189', 'deep' => '#B8902A'] + $paste + ['steps' => [
        'The hard golden seeds are cleaned and spread out to dry.',
        'They are roasted lightly, then ground. The bitterness softens and the smell turns nutty.',
        'The sieve separates the tough seed coats.',
        'Mix it with curd and it turns smooth and slippery, good for hair or for dough.']],
];

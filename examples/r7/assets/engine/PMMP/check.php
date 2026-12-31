<?php
declare(strict_types=1);

use RubySeven\Catalog;
use RubySeven\Menu;
use RubySeven\ProfileStore;

/** Проверка готового архива без сервера, игроков и записи в рабочую базу. */
function check(bool $test, string $context) : void{
    if(!$test){
        throw new RuntimeException($context);
    }
}

function art(Menu $menu, int $index) : string{
    return $menu->form()['buttons'][$index]['image']['data'] ?? '';
}

$root = 'phar://' . __DIR__ . '/R7Demo.phar';
foreach(['Catalog', 'Profile', 'ProfileStore', 'Menu'] as $class){
    require "$root/src/RubySeven/$class.php";
}
$source = is_file(__DIR__ . '/../screens.json') ? __DIR__ . '/../screens.json' : __DIR__ . '/resources/screens.json';
check(file_get_contents($source) === file_get_contents($root . '/resources/screens.json'), 'Пересоберите архив');
$screens = Catalog::load($root . '/resources/screens.json');
$tested = 0;
foreach($screens as $id => $screen){
    foreach($screen['buttons'] as $index => $button){
        $context = "$id / $index";
        $menu = new Menu($screens, 'Алекс');
        check($menu->open($id), $context);
        $form = $menu->form();
        check($form['type'] === 'form' && count($form['buttons']) === count($screen['buttons']), $context);
        if(isset($screens['home']['live'])){
            check(!preg_match('/\{(player|day|level|xp|goal|remaining|available|mineXp|mineGoal|balance|tier|gems|coins|keys|amount|cost)\}/', json_encode($form)), "$context / переменные");
        }
        $payload = $form['buttons'][$index];
        check(!array_diff(array_keys($payload), ['text','image']), "$context / скрытые поля");
        if(isset($payload['image'])){
            check($payload['image']['type'] === 'path', "$context / тип");
        }
        check(!$menu->choose(-1) && !$menu->choose(count($screen['buttons'])), "$context / границы");
        check($menu->choose($index) === ($button['action'] !== 'close'), "$context / обработка");
        $after = $menu->form();
        if(str_starts_with($button['action'], 'open:')){
            $other = new Menu($screens, 'Алекс');
            check($other->open(substr($button['action'], 5)) && $other->form() === $after, "$context / переход");
        }
        if($button['action'] === 'toggle'){
            check($after !== $form && $menu->choose($index) && $menu->form() === $form, "$context / возврат");
        }
        ++$tested;
    }
}
echo 'Проверено кнопок — ' . $tested . ', экранов — ' . count($screens) . PHP_EOL;

$classic = new Menu(['home'=>['title'=>'Меню','body'=>'Демо','buttons'=>[
    ['action'=>'claim','text'=>'Взять','altText'=>'Получено']]]]);
check($classic->choose(0) && $classic->form()['buttons'][0]['text'] === 'Получено' && $classic->snapshot() === null, 'v1');
if(!isset($screens['home']['live'])){
    exit(0);
}

// Подставляем воспроизводимый тестовый профиль независимо от выбранных в Студии значений.
$screens['home']['live'] = array_replace($screens['home']['live'], [
    'level'=>17,'xp'=>3265,'goal'=>4500,'mineXp'=>5247,'mineGoal'=>6500,'balance'=>325,'claimedThrough'=>13
]);
$screens['home']['body'] = '{player} {level} {balance}';
$screens['shop']['buttons'][0]['cost'] = 150;
$screens['shop']['buttons'][1]['cost'] = 180;
$screens['shop']['buttons'][0]['text'] = 'Товар за {cost}';
$screens['pass']['buttons'][3]['text'] = '{tier} ×{amount}';
$screens['pass']['buttons'][3]['amount'] = 17;
$screens['pass']['buttons'][3]['reward'] = 'balance';
foreach(Catalog::PAGES as $id){
    $screens[$id]['body'] = 'Осталось {remaining}';
    $screens[$id]['buttons'][13]['text'] = 'Забрать {available}';
}
$menu = new Menu($screens, 'Алекс');
$initial = $menu->snapshot();
$overflow = new Menu($screens, 'Алекс', array_replace($initial, ['xp' => 9999]));
check($overflow->open('pass') && $overflow->form()['content'] === 'Осталось 0', 'Отрицательный остаток при изменении цели');
check($menu->form()['content'] === 'Алекс 17 325', 'Вывод переменных');
$menu->open('pass');
check($menu->form()['content'] === 'Осталось 1235' && $menu->form()['buttons'][13]['text'] === 'Забрать 4', 'Счётчики пропуска');
check($menu->form()['buttons'][3]['text'] === '14 ×17', 'Поля награды');
foreach([0=>'_taken',3=>'_ready',7=>'_next',8=>'_locked',16=>'/p13'] as $i=>$suffix){
    check(str_ends_with(art($menu, $i), $suffix), "Статус кнопки $i");
}
$menu->choose(8);
check($menu->snapshot() === $initial && $menu->choose(0), 'Закрытый уровень');
$menu->choose(3);
$first = $menu->snapshot();
check($first['balance'] === 342 && str_ends_with(art($menu,3), '_taken'), 'Первая награда');
check($menu->form()['buttons'][13]['text'] === 'Забрать 3', 'Осталось три награды');
$menu->choose(3);
check($menu->snapshot() === $first, 'Повторная выдача');
$menu->open('pass5');
check($menu->form()['buttons'][13]['text'] === 'Забрать 3', 'Доступные награды с другой страницы');
$menu->choose(13);
$all = $menu->snapshot();
check(count($all['claims']) === 17, 'Сбор по всем страницам');
check($menu->form()['buttons'][13]['text'] === 'Забрать 0', 'Все доступные награды получены');
$menu->choose(13);
check($all === $menu->snapshot(), 'Повторный сбор');
$menu->advance(1235);
$menu->open('pass');
check($menu->snapshot()['level'] === 18 && str_ends_with(art($menu,7), '_ready') && str_ends_with(art($menu,16), '/p0'), 'Переход на уровень');
check($menu->form()['content'] === 'Осталось 4500' && $menu->form()['buttons'][13]['text'] === 'Забрать 1', 'Счётчики нового уровня');
$menu->open('mine');
check(str_ends_with(art($menu,17), '/p20'), 'Шахта');
$menu->advance(100000);
$menu->advance(100000);
$menu->open('pass5');
check($menu->snapshot()['level'] === 50 && str_ends_with(art($menu,16), '/p18'), 'Максимум');
check($menu->form()['content'] === 'Осталось 0' && $menu->form()['buttons'][13]['text'] === 'Забрать 33', 'Награды на всех страницах');
$menu->choose(13);
check(count($menu->snapshot()['claims']) === 50, 'Полная коллекция');
$menu->open('style');
$menu->choose(0);
$style = $menu->form();
$menu->open('vote');
$menu->choose(4);
$vote = $menu->form();
foreach($screens['vote']['buttons'] as $i=>$button){
    if($button['action'] === 'vote'){
        check(art($menu, $i) === ($i === 4 ? $button['altImage'] : $button['image']), 'Один голос');
    }
}

$store = new ProfileStore(':memory:');
$store->save('a', null, $initial);
$store->save('a', $initial, $menu->snapshot());
$saved = $store->load('a');
check($saved === $menu->snapshot() && $store->load('b') === null, 'Раздельные профили SQLite');
try{
    $store->save('a', $initial, $first);
    check(false, 'Ошибочно прошла устаревшая запись');
}catch(RuntimeException $e){
    check($store->load('a') === $saved && str_contains($e->getMessage(), 'уже изменился'), 'Защита от конфликта');
}
$store->close();
$menu = new Menu($screens, 'Алекс', $saved);
check($menu->open('style') && $menu->form() === $style, 'Персонализация после входа');
check($menu->open('vote') && $menu->form() === $vote, 'Выбор после входа');
$menu->open('pass5');
$menu->choose(13);
check($menu->snapshot() === $saved, 'Прежние награды после входа');

$today = '2026-01-01';
$clock = static function() use (&$today) : string{ return $today; };
$menu = new Menu($screens, 'Игрок', null, $clock);
for($i = 0; $i < 8; ++$i){
    $today = '2026-01-0' . ($i + 1);
    $n = $i % 7;
    $menu->open('daily');
    check(str_ends_with(art($menu, $n), '/' . ($n + 1) . '_ready'), "День $i");
    $before = $menu->snapshot();
    $menu->choose($i % 2 ? 7 : $n);
    $after = $menu->snapshot();
    $b = $screens['daily']['buttons'][$n];
    check($after[$b['reward']] === $before[$b['reward']] + $b['amount'] && str_ends_with(art($menu, $n), '_taken'), "Начисление дня $i");
    $menu = new Menu($screens, 'Игрок', $after, $clock);
    $menu->open('daily');
    $menu->choose(7);
    check($menu->snapshot() === $after, "Защита дня $i");
}
$menu = new Menu($screens, 'Алекс');
$menu->open('shop');
check(str_ends_with(art($menu, 1), '_afford'), 'Доступно');
check($menu->form()['buttons'][0]['text'] === 'Товар за 150', 'Шаблон цены');
$menu->choose(0);
check(count($menu->form()['buttons']) === 2 && !$menu->choose(2), 'Отдельное подтверждение');
$menu->choose(1);
check($menu->snapshot() === $initial, 'Отмена');
$menu->choose(0);
$menu->choose(0);
$paid = $menu->snapshot();
check($paid['balance'] === 175 && $paid['owned'][$screens['shop']['buttons'][0]['sku']] === 1, 'Покупка');
$menu->choose(0);
check(str_ends_with(art($menu, 1), '_costly'), 'Недостаточно средств');
$menu->choose(1);
$menu->choose(0);
check($menu->snapshot() === $paid, 'Средства не списаны');
foreach([['shop','cost',-1],['daily','reward','admin'],['pass','icon','../other'],['pass','tier',1]] as [$id,$key,$bad]){
    $broken = $screens;
    $broken[$id]['buttons'][0][$key] = $bad;
    try{
        Catalog::validateLive($broken);
        check(false, "Принято неверное поле $key");
    }catch(UnexpectedValueException){}
}
echo 'OK — уровни, награды, UTC, магазин, голос, настройки, SQLite и проверка входных данных.' . PHP_EOL;

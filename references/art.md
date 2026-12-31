# Рисунок и текстуры

При сборке `scripts/lib/art.cjs` создаёт PNG на пиксельной сетке самого компонента. Генерация работает локально в Node.js 18+ без зависимостей. Для повторяемого результата зафиксируй целочисленный `seed`. Общие свойства типа положи в `styles`, изменения для конкретного узла — в его `style`. На верхнем уровне узла `color` относится к подписи, а `style.color` управляет заливкой.

## Чистый лист

Пример отдельных узлов в массиве children. Чтобы игрок читал текст на фоне, оставь яркие ориентиры справа. В упрощённом примере определи переменные `xp` и `target` в данных проекта.

```json
[
  {"id":"ridge","type":"scene","rect":[0,0,300,70],
   "style":{"variant":"aurora","shade":0.8,"seed":73,"border":true}},
  {"id":"rank","type":"text","rect":[12,8,153,22],"layer":2,
   "align":"left","text":"Северный перевал","fontScale":1.2},
  {"id":"xpbar","type":"bar","rect":[12,38,156,10],"layer":2,
   "meter":{"value":"xp","max":"target","steps":32},
   "style":{"segments":8,"accent":"#61e2bf","color":"#13233d"}},
  {"id":"guide","type":"button","rect":[0,77,136,30],
   "text":"Маршрут","action":"event:route",
   "style":{"icon":"compass","color":"#214778","edge":"#64a5dd"}}
]
```

## Внешний вид

| Тип | Свойства style |
| --- | --- |
| panel, button, card, badge, tab, toggle | `color` задаёт фон, `edge` — светлый ободок, `ink` — внешний контур, `accent` — выделение. Цвета задаются в формате #RRGGBB. Фактура `texture` принимает none, grain, stripes, grid. Для плоской заливки годится `variant: "flat"` или `border: false` |
| icon | Укажи имя из каталога или из icons проекта. Квадрат занимает меньшую сторону прямоугольника, центрируется и сохраняет пропорции |
| bar, slider | Заливка `accent` поверх фона `color`. В статике задай `ratio` от 0 до 1. При наличии meter сервер выбирает один из сгенерированных кадров. `segments` управляет делениями независимо от шага. Для мелких полос число видимых делений ограничено шириной |
| scene | `variant` принимает aurora, sunset, night, forest, desert, gradient. Для пейзажей `shade` от 0 до 1 регулирует плотность подложки слева, `color` задаёт оттенок подложки. У градиента `color` и `end` задают цвета, `horizontal: true` направляет переход вправо. Для обводки укажи `border: true` |
| sprite | Своя сетка `pixels` и таблица `palette`. Точка прозрачна по умолчанию. В палитре допустим #RRGGBBAA. Строки должны быть одинаковой длины |
| image | `src` на верхнем уровне узла указывает путь готовой текстуры в паке без .png |

Для фона со значком укажи `icon`. По умолчанию он расположен слева с отступом 4 и занимает до 24 пикселей. `iconSize` и `iconAlign` принимают целый размер и одно из left, center, right. Для компоновки с нестандартной позицией значка задай явную область подписи `box: [x,y,w,h]` относительно узла. Справа у переключателя оставь не менее 25 пикселей. Для текста на светлом фоне задай тёмный цвет и `shadow: false`.

При динамической смене оформления в `variants` значение `state` может быть normal, selected, taken, ready, locked, on, off, hover или pressed. Для card статусы taken, ready и locked добавляют галочку, звезду и замок. Блокировка остаётся обязанностью сервера. В серверной форме slider — рисованный индикатор, для перетаскивания с выдачей значения используй собственный контрол JSON UI или нативный слайдер custom form.

## Свои спрайты и PNG

```json
{"id":"beacon","type":"sprite","rect":[8,8,18,18],
 "style":{"pixels":["..a...","..ab..",".acca.","abccba","..bb..","..a..."],
          "palette":{"a":"#f7bc47","b":"#b9534e","c":"#fffed6"}}}
```

Выбирай размеры, кратные длине и высоте сетки. Добавь имеющуюся текстуру через `"files": {"textures/harbor/boat.png":"art/boat.png"}` и укажи в узле `"src":"textures/harbor/boat"`. Исходный PNG копируется в пак как есть. Декодер для превью поддерживает серый цвет, RGB, палитру, прозрачность, RGBA и развертку Adam7. Для клиентских ресурсов предпочтителен обычный RGBA8. У растрового движка лимит 8192 пикселя по стороне и 16 мегапикселей по площади. Ограничения компоновки проверяются отдельно.

## Значки

Для своей графики прочитай [рисование иконок по размерам](icons.md). Все встроенные значки тоже рисуются на целевой сетке, включая состояния кнопок и отметки карточек.

- Навигация и действия — back, next, close, check, lock, plus, minus, settings, compass, map, pin, scroll, arrow, chat, bell, person, users, mail, music.
- Ценности — shard, gift, gem, gold, coins, key, key_blue, key_green, key_red, emerald, pearl, egg, crate, chest, bag, shop, trophy, crown, sapphire, xp.
- Герои и ремесло — wing, flask, forge, anvil, fire, helm, sword, disc, skull, tag, ice, box, heart, heart_full, flag, pick, shield, clock, mask, eye, book, bow, potion, hammer, axe, bread.
- Мир — leaf, home, star, tower, sun, moon, cloud, lightning, fish, sail, ship, anchor, tree, mountain, wave, snow, starfish.

## Проверка

`node scripts/tests/art.cjs` проверяет отрисовку, состояния, фильтры и развертку PNG, прозрачность и упаковку. Добавь путь нового файла последним аргументом, например `node scripts/tests/art.cjs gallery.png`, чтобы открыть галерею и визуально сравнить рисунки. Кириллический шрифт превью приблизительный. Игровой клиент отрисует подписи своим шрифтом.

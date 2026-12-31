# UIX · Minecraft Bedrock JSON UI

Скилл для Codex и локальный сборщик интерфейсов Minecraft Bedrock. Опиши экран в чате или создай проект в JSON. UIX соберёт ресурс-пак, превью и код для PocketMine-MP 5, Cloudburst Nukkit или Bedrock Dedicated Server.

[Скачать систему](https://github.com/teanus/minecraft-bedrock-json-ui/releases/download/v3.1.0/UIX-System.zip) · [Скачать скилл](https://github.com/teanus/minecraft-bedrock-json-ui/releases/download/v3.1.0/UIX-Skill.zip) · [Все сборки](https://github.com/teanus/minecraft-bedrock-json-ui/releases/tag/v3.1.0)

![Маяк, главное окно морских экспедиций](preview/UIX-Beacon.png)

## Быстрый старт

Для установки в Codex распакуй `UIX-Skill.zip` и помести папку `minecraft-bedrock-json-ui` в `~/.codex/skills/`. В новом чате укажи скилл и опиши задачу.

> $minecraft-bedrock-json-ui Сделай меню экспедиций для PMMP 5. Слева список островов, справа награда и прогресс. Нарисуй компас и янтарный фонарь под сетки 16 и 24 пикселя. Подготовь проект, превью и архив.

Чтобы пользоваться сборщиком отдельно, установи Node.js 18 или новее. Для ресурс-пака достаточно Node.js. Выполни команды в терминале.

```sh
git clone https://github.com/teanus/minecraft-bedrock-json-ui.git
cd minecraft-bedrock-json-ui
node scripts/uix.cjs example beacon port.json
node scripts/uix.cjs check port.json
node scripts/uix.cjs build port.json port-out rp
node scripts/uix.cjs audit port-out
```

Открой `port-out/Preview.html` в браузере. В `port-out/RP` лежат файлы ресурс-пака, рядом — `beacon.mcpack` и архив с проектом. Каждый раз собирай в новую или пустую папку.

Для нового окна выполни `node scripts/uix.cjs init menu.json mymenu` и заполни `screens.main.children`. Начни с [макетов](references/layout.md) и [передачи данных](references/bridge.md). Для изменения HUD, инвентаря или чата смотри [нативный режим](references/native.md).

## Серверы

Замени цель `rp` в команде сборки на `pmmp`, `nukkit`, `bds` или `all`. Выбери один пример UIX для установки на сервер. В разных сборках используется одно имя плагина.

| Платформа | Для сборки | Открыть «Маяк» |
| --- | --- | --- |
| [PocketMine-MP 5](references/pmmp.md) | PHP 8.1+ с Phar, путь в `UIX_PHP` или PATH | `/uix harbor` |
| [Cloudburst Nukkit](references/nukkit.md) | JDK 17 и серверный файл в `UIX_NUKKIT_JAR` | `/uix harbor` |
| [Bedrock Dedicated Server](references/bds.md) | Пак ресурсов и набор поведения со Script API | `/scriptevent uix:open harbor` |

В `START.md` каждой сборки есть инструкция по установке. В `report.json` указано, какие плагины скомпилированы. Демонстрационные значения UIX живут в сеансе. Проверку прав, списание валюты и выдачу предметов подключай в серверных обработчиках событий.

## Пиксельные иконки

Встроены 82 значка. Для нового предмета опиши силуэт и палитру в `icons` проекта. В `sizes` можно задать точные варианты для небольших кнопок. Пример [лунного фонаря](assets/examples/lantern.json) содержит отдельные рисунки для 16, 22 и 32 пикселей.

![Лунный фонарь на трёх пиксельных сетках](preview/UIX-Moon-Lantern.png)

```sh
node scripts/uix.cjs icons
node scripts/uix.cjs icon anchor 18 anchor.png
node scripts/uix.cjs icon moon_lantern 22 lantern.png assets/examples/lantern.json
```

[Как рисовать свои иконки](references/icons.md) · [Фоны и текстуры](references/art.md) · [Все 82 значка](preview/UIX-Icons-82.png) · [659 PNG и локальная галерея](https://github.com/teanus/minecraft-bedrock-json-ui/releases/download/v3.1.0/UIX-Icons.zip)

## Проекты

| Пример | Возможности |
| --- | --- |
| [Маяк](assets/examples/beacon.json) | Вкладки, прокрутка маршрутов, опыт и звук |
| [Кузница](assets/examples/forge.json) | Шкала прочности, закалка, четыре действия рецептов |
| [Лунный фонарь](assets/examples/lantern.json) | Свои иконки под размер кнопок |
| [Почта](assets/examples/small.json) | Минимальная персональная форма |
| [Параметры неба](assets/examples/settings.json) | Нативный ввод текста, ползунок, список и переключатель |
| [Сигнал](assets/examples/hud.json) | Анимированный виджет HUD |
| [Чат и инвентарь](assets/examples/native.json) | Правки нативных контролов |

![Кузница с выбором рецепта](preview/forge.png)

В [examples/r7](examples/r7) сохранены прежний генератор и семь меню «Рубина». Дополнительный [проект острова](examples/r7/island.project.json) включает пример восьмого экрана. Для исходного набора выполни `node examples/r7/scripts/r7.cjs build - r7-out all`. Подробнее в [каталоге примеров](references/examples.md).

[Превью R7](preview/R7-preview.png) · [Боевой пропуск](preview/R7-pass.png) · [Остров](preview/R7-Island.png)

## Проверка

```sh
node scripts/uix.cjs test
node scripts/uix.cjs wire assets/examples/beacon.json harbor
```

Браузерное превью имитирует данные и нажатия. Нативные привязки, масштаб текста, анимации, ввод и совместимость с другими паками проверяй в целевой версии Bedrock. В [памятке по проверке](references/qa.md) перечислены сценарии и типичные ошибки.

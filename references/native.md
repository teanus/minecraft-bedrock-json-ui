# Нативная разметка Bedrock

Проверь, где отрисовывается нужный экран в целевом клиенте. Сверяй ui-файлы собственной версии или ветку [Mojang Bedrock Samples](https://github.com/Mojang/bedrock-samples/tree/main/resource_pack/ui). Имена меняются. Если экран перешёл на Ore UI или не предоставляет нужной привязки, ресурс-пак JSON UI сам по себе не добавит отсутствующий обработчик. Не возлагай серверную проверку условий на клиента.

## Четыре уровня

1. `props` на сцене либо листовом узле сливается с итоговым контролом напрямую. Так можно настроить bindings, variables, anchor или анимацию. Массивы заменяются полностью. Не удаляй необходимые для маршрута bindings и построенные controls.
2. Узел `{"id":"user","type":"native","rect":[4,3,80,12],"control":{"type":"label","text":"#my_text","bindings":[{"binding_name":"#my_text"}]}}` переносит разметку в сцену. Внутри control доступны любые поддерживаемые поля, включая вложенные controls, factory и variables. Имя #my_text условно, проверь доступную привязку. Для наследования задай extends в виде namespace.control. При наличии preview.src PNG послужит заглушкой в превью. Нативные вставки не добавляют слоты формы автоматически.
3. В overlays размещай интерфейс через target. Используй минимальный insert_front или insert_back к controls. Пример assets/examples/hud.json добавляет метку в [hud.root_panel](https://github.com/Mojang/bedrock-samples/blob/main/resource_pack/ui/hud_screen.json). Укажи file, namespace, control, при необходимости operation и props. У панели без target генерируется определение для дальнейшего подключения. Элементы HUD не получают переменные серверной формы сами собой.
4. Для любых собственных документов укажи nativeFiles как объект «путь внутри RP → JSON». Разметка не ограничена набором компонентов. Для внешних файлов используй files как объект «путь в RP → относительный путь рядом с проектом». Поддерживаются JSON/JSONC с комментариями и конечными запятыми, PNG, TGA, lang и txt. Храни файлы под исходным каталогом без абсолютных путей, точек перехода и ссылок наружу. Сторонние сценарии в RP не подключаются.

```json
{
  "format":"uix/1",
  "namespace":"aurora",
  "version":[1,0,2],
  "nativeFiles":{
    "ui/aurora/badge.json":{"namespace":"aurora","badge":{"type":"label","text":"I","anchor_from":"top_right","anchor_to":"top_right","offset":[-12,8]}},
    "ui/hud_screen.json":{"namespace":"hud","root_panel":{"modifications":[{"array_name":"controls","operation":"insert_back","value":[{"new_badge@aurora.badge":{}}]}]}}
  }
}
```

Определения внутри nativeFiles с путём ui/<namespace>/ автоматически перечисляются в ui/_ui_defs.json. Для внешнего files или другого пути перечисли собственные определения в uiDefs либо предоставь ui/_ui_defs.json. Файлы переопределения vanilla обычно не нужно дублировать в ui_defs. Собственные nativeFiles с ui/server_form.json или ui/hud_screen.json должны совпадать по namespace с генерируемой правкой. Пример assets/examples/native.json демонстрирует общий контрол для [chat_screen_content](https://github.com/Mojang/bedrock-samples/blob/main/resource_pack/ui/chat_screen.json) и [recipe_inventory_screen_content](https://github.com/Mojang/bedrock-samples/blob/main/resource_pack/ui/inventory_screen.json). Нужна отдельная проверка карманного варианта и размещения относительно других контролов.

## Нативная форма с вводом

Смотри assets/examples/settings.json. Ключ customForms задаёт размер, title без переменных, fields и ровно один узел form. Он использует server_form.custom_form_panel со стандартными полями и кнопкой отправки. Фабрика выбирает custom_form по метке, остальные формы сохраняют штатную компоновку. Список полей и поддержка зависят от [server_form целевой версии](https://github.com/Mojang/bedrock-samples/blob/main/resource_pack/ui/server_form.json).

В результате custom/<id>/ содержит пример пакета и функции на PHP, Java, JavaScript для поддерживаемых полей. Подключи их к событию или команде своего плагина. Это отдельный путь вызова, /uix обслуживает screens. Для неподдерживаемого поля прочитай README рядом с пакетом, расширь адаптер и проверь типы, диапазоны, отмену и порядок ответов на сервере. Для собственного оформления каждой строки работай с нативным custom_form, сохраняя штатные методы ввода и отправки формы.

## Существующий проект

Сохрани локализацию, существующие пространства имён, UUID обоих модулей и приоритет паков. Если ресурсный пакет уже имеет множество материалов, звуки или другую систему сборки, измени его оригинальные файлы точечно и используй его штатный сборщик. Сравни изменения до установки. Не вкладывай целую копию ванильного UI туда, где достаточно точечной правки.

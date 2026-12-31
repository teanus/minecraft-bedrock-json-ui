# BDS и локальные миры Bedrock

Для серверных форм сборка создаёт поведенческий пак BP с модулями `@minecraft/server` и `@minecraft/server-ui` 2.0.0. Проекты с одними клиентскими патчами обычно требуют только RP.

1. Остановите тестовый мир. Поместите RP в `resource_packs/<имя>_rp/`, а BP в `behavior_packs/<имя>_bp/`. Файл manifest.json должен быть в корне каждого из двух паков.
2. В папке мира добавьте записи соответствующих файлов `world_resource_packs.example.json` и `world_behavior_packs.example.json` в массивы `world_resource_packs.json` и `world_behavior_packs.json`. Сохраните остальные записи. Обновите версию при совпадении UUID. В одиночной игре можно импортировать .mcaddon и включить оба пака.
3. Выполните от лица игрока с доступом к командам `/scriptevent uix:open main`. Замените main на ключ экрана. Этот способ требует прав и включённых команд. Вызов из консоли без игрока ничего не покажет. Для обычного игрока привяжите открытие к событию в коде. В каждом мире включайте только один обработчик `uix:open` либо смените канал в скрипте.

## Работа с игровыми данными

Добавьте интеграцию в копию `BP/scripts/main.js` после определения функций. Для теста ниже нужны экран main с переменными xp, goal и кнопка с действием event:stats. Поле player заполняется именем текущего игрока. Названия переменных соответствуют `[a-z][a-z0-9_]*`, значения передаются строками.

```js
world.beforeEvents.playerInteractWithBlock.subscribe(event => {
  if (event.itemStack?.typeId !== "minecraft:clock") return;
  event.cancel = true;
  if (!event.isFirstEvent) return;
  const player = event.player;
  system.run(() => {
    if (!player.isValid) return;
    setVariables(player, {xp: String(player.level), goal: "50"});
    openMenu(player, "main");
  });
});
onAction((player, screen, button, event, vars) => {
  if (screen !== "main" || event !== "stats") return false;
  setVariables(player, {xp: String(player.level)});
  return true;
});
```

Этот пример отменяет стандартное действие часов по блоку. Установите его только для мира, где такой жест свободен. Из обработчика beforeEvents отложите вызов через system.run. Данные в `setVariables` сохраняются до выхода или перезагрузки скрипта. Для постоянного прогресса читайте авторитетное хранилище сервера при открытии, записывайте туда изменения после повторной проверки операции.

Одна форма активна для каждого игрока. Изменение значений во время показа делает старый ответ неактуальным. Следующее нажатие в таком случае обновит форму. Отмена завершает диалог. Для UserBusy есть не более шести попыток. Возврат true из обработчика onAction перерисует текущий экран. Отсутствие обработчика выдаст предупреждение и закроет окно. Действия toggle, set и inc меняют лишь значения сеанса. Каждую награду, оплату и право доступа проверяйте на сервере независимо от этих полей.

Пак включает готовый модуль `BP/scripts/contract.js`. После правки проекта пересоберите BP и перенесите собственные обработчики. Для разработки удобно хранить изменения в копии `assets/bridges/bds/main.js`. UUID привязан к namespace, при обновлении того же проекта сохраняйте namespace.

## Нативные настройки

Для экрана из customForms подключите сгенерированный custom/ключ/form.js в scripts поведенческого пака и вызовите его функцию show. Эти формы используют ModalFormData. Они не входят в маршрут ActionFormData. Для мира, где нужны только нативные поля, подключите помощник к своему Script API паку.

## Проверки

Из каталога скилла выполните `node assets/bridges/bds/check.cjs bds-test`, где bds-test — новая папка. Тест проверяет пакет и JavaScript с имитацией событий. На живом мире отдельно проверьте загрузку RP и BP, нажатия, отмену формы, две одновременные сессии, смену значений при открытой форме и повторный вход.

Справка Microsoft по [ActionFormData](https://learn.microsoft.com/en-us/minecraft/creator/scriptapi/minecraft/server-ui/actionformdata), [SystemAfterEvents](https://learn.microsoft.com/en-us/minecraft/creator/scriptapi/minecraft/server/systemafterevents) и [scriptevent](https://learn.microsoft.com/en-us/minecraft/creator/commands/commands/scriptevent).

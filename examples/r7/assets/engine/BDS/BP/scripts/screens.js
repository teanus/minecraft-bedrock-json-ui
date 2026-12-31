export default {
  "home": {
    "title": "Рубин  /  Меню сервера",
    "body": "Привет, {player}!\nФрагменты  {balance}    •    Ключи  {keys}\nСапфиры  {gems}    •    Монеты  {coins}\nНаграды и покупки действуют внутри R7.",
    "buttons": [
      {
        "text": "Боевой пропуск",
        "action": "open:pass"
      },
      {
        "text": "Задания шахтёра",
        "action": "open:mine"
      },
      {
        "text": "Ежедневные награды",
        "action": "open:daily"
      },
      {
        "text": "Клан «Аврора»",
        "action": "open:clan"
      },
      {
        "text": "Голосование за событие",
        "action": "open:vote"
      },
      {
        "text": "Персонализация",
        "action": "open:style"
      },
      {
        "text": "Магазин фрагментов",
        "action": "open:shop"
      }
    ],
    "live": {
      "version": 2,
      "level": 17,
      "xp": 3265,
      "goal": 4500,
      "balance": 325,
      "claimedThrough": 13,
      "mineXp": 5247,
      "mineGoal": 6500,
      "icons": [
        "shard",
        "gift",
        "gem",
        "gold",
        "coins",
        "key",
        "key_blue",
        "key_green",
        "key_red",
        "leaf",
        "wing",
        "flask",
        "forge",
        "anvil",
        "fire",
        "emerald",
        "helm",
        "home",
        "sword",
        "disc",
        "skull",
        "star",
        "tag",
        "ice",
        "box",
        "pearl",
        "heart",
        "egg",
        "flag",
        "pick",
        "shield",
        "clock",
        "crate",
        "mask",
        "eye",
        "tower",
        "sun",
        "chest"
      ]
    }
  },
  "pass": {
    "title": "[R7:pass] Боевой пропуск",
    "body": "Уровень {level} / 50    •    Фрагменты  {balance}",
    "buttons": [
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass_00",
        "action": "info:Награда уже получена.",
        "tier": 11,
        "icon": "shard",
        "amount": 15,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass_01",
        "action": "info:Награда уже получена.",
        "tier": 12,
        "icon": "shard",
        "amount": 16,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass_02",
        "action": "info:Награда уже получена.",
        "tier": 13,
        "icon": "shard",
        "amount": 16,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass_03",
        "action": "claim",
        "altImage": "textures/r7/cards/pass_03_alt",
        "tier": 14,
        "icon": "shard",
        "amount": 17,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass_04",
        "action": "claim",
        "altImage": "textures/r7/cards/pass_04_alt",
        "tier": 15,
        "icon": "gem",
        "amount": 40,
        "reward": "gems"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass_05",
        "action": "claim",
        "altImage": "textures/r7/cards/pass_05_alt",
        "tier": 16,
        "icon": "shard",
        "amount": 18,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass_06",
        "action": "claim",
        "altImage": "textures/r7/cards/pass_06_alt",
        "tier": 17,
        "icon": "shard",
        "amount": 18,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass_07",
        "action": "info:Достигните уровня 18, чтобы забрать награду.",
        "tier": 18,
        "icon": "shard",
        "amount": 19,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass_08",
        "action": "info:Достигните уровня 19, чтобы забрать награду.",
        "tier": 19,
        "icon": "shard",
        "amount": 19,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\nКлюч",
        "image": "textures/r7/cards/pass_09",
        "action": "info:Достигните уровня 20, чтобы забрать награду.",
        "tier": 20,
        "icon": "key",
        "amount": 1,
        "reward": "keys"
      },
      {
        "text": "Ранее",
        "image": "textures/r7/cards/pass_10",
        "action": "open:pass1"
      },
      {
        "text": "2 / 5",
        "image": "textures/r7/cards/pass_11",
        "action": "info:Доступно 50 уровней. Листайте стрелками. Золотые карточки можно забрать."
      },
      {
        "text": "Магазин",
        "image": "textures/r7/cards/pass_12",
        "action": "open:shop"
      },
      {
        "text": "Забрать всё ({available})",
        "image": "textures/r7/cards/pass_13",
        "action": "all"
      },
      {
        "text": "Далее",
        "image": "textures/r7/cards/pass_14",
        "action": "open:pass3"
      },
      {
        "text": "Назад",
        "image": "textures/r7/cards/pass_15",
        "action": "open:home"
      },
      {
        "text": "Опыт {xp} / {goal}   •   ещё {remaining}",
        "image": "textures/r7/cards/pass_16",
        "action": "refresh",
        "meter": "pass"
      }
    ]
  },
  "pass1": {
    "title": "[R7:pass] Боевой пропуск",
    "body": "Уровень {level} / 50    •    Фрагменты  {balance}",
    "buttons": [
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass1_00",
        "action": "info:Награда уже получена.",
        "tier": 1,
        "icon": "shard",
        "amount": 10,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass1_01",
        "action": "info:Награда уже получена.",
        "tier": 2,
        "icon": "shard",
        "amount": 11,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass1_02",
        "action": "info:Награда уже получена.",
        "tier": 3,
        "icon": "shard",
        "amount": 11,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass1_03",
        "action": "info:Награда уже получена.",
        "tier": 4,
        "icon": "shard",
        "amount": 12,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass1_04",
        "action": "info:Награда уже получена.",
        "tier": 5,
        "icon": "gem",
        "amount": 40,
        "reward": "gems"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass1_05",
        "action": "info:Награда уже получена.",
        "tier": 6,
        "icon": "shard",
        "amount": 13,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass1_06",
        "action": "info:Награда уже получена.",
        "tier": 7,
        "icon": "shard",
        "amount": 13,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass1_07",
        "action": "info:Награда уже получена.",
        "tier": 8,
        "icon": "shard",
        "amount": 14,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass1_08",
        "action": "info:Награда уже получена.",
        "tier": 9,
        "icon": "shard",
        "amount": 14,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\nКлюч",
        "image": "textures/r7/cards/pass1_09",
        "action": "info:Награда уже получена.",
        "tier": 10,
        "icon": "key",
        "amount": 1,
        "reward": "keys"
      },
      {
        "text": "Ранее",
        "image": "textures/r7/cards/pass1_10",
        "action": "open:pass5"
      },
      {
        "text": "1 / 5",
        "image": "textures/r7/cards/pass1_11",
        "action": "info:Доступно 50 уровней. Листайте стрелками. Золотые карточки можно забрать."
      },
      {
        "text": "Магазин",
        "image": "textures/r7/cards/pass1_12",
        "action": "open:shop"
      },
      {
        "text": "Забрать всё ({available})",
        "image": "textures/r7/cards/pass1_13",
        "action": "all"
      },
      {
        "text": "Далее",
        "image": "textures/r7/cards/pass1_14",
        "action": "open:pass"
      },
      {
        "text": "Назад",
        "image": "textures/r7/cards/pass1_15",
        "action": "open:home"
      },
      {
        "text": "Опыт {xp} / {goal}   •   ещё {remaining}",
        "image": "textures/r7/cards/pass1_16",
        "action": "refresh",
        "meter": "pass"
      }
    ]
  },
  "pass3": {
    "title": "[R7:pass] Боевой пропуск",
    "body": "Уровень {level} / 50    •    Фрагменты  {balance}",
    "buttons": [
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass3_00",
        "action": "info:Достигните уровня 21, чтобы забрать награду.",
        "tier": 21,
        "icon": "shard",
        "amount": 20,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass3_01",
        "action": "info:Достигните уровня 22, чтобы забрать награду.",
        "tier": 22,
        "icon": "shard",
        "amount": 21,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass3_02",
        "action": "info:Достигните уровня 23, чтобы забрать награду.",
        "tier": 23,
        "icon": "shard",
        "amount": 21,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass3_03",
        "action": "info:Достигните уровня 24, чтобы забрать награду.",
        "tier": 24,
        "icon": "shard",
        "amount": 22,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass3_04",
        "action": "info:Достигните уровня 25, чтобы забрать награду.",
        "tier": 25,
        "icon": "gem",
        "amount": 40,
        "reward": "gems"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass3_05",
        "action": "info:Достигните уровня 26, чтобы забрать награду.",
        "tier": 26,
        "icon": "shard",
        "amount": 23,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass3_06",
        "action": "info:Достигните уровня 27, чтобы забрать награду.",
        "tier": 27,
        "icon": "shard",
        "amount": 23,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass3_07",
        "action": "info:Достигните уровня 28, чтобы забрать награду.",
        "tier": 28,
        "icon": "shard",
        "amount": 24,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass3_08",
        "action": "info:Достигните уровня 29, чтобы забрать награду.",
        "tier": 29,
        "icon": "shard",
        "amount": 24,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\nКлюч",
        "image": "textures/r7/cards/pass3_09",
        "action": "info:Достигните уровня 30, чтобы забрать награду.",
        "tier": 30,
        "icon": "key",
        "amount": 1,
        "reward": "keys"
      },
      {
        "text": "Ранее",
        "image": "textures/r7/cards/pass3_10",
        "action": "open:pass"
      },
      {
        "text": "3 / 5",
        "image": "textures/r7/cards/pass3_11",
        "action": "info:Доступно 50 уровней. Листайте стрелками. Золотые карточки можно забрать."
      },
      {
        "text": "Магазин",
        "image": "textures/r7/cards/pass3_12",
        "action": "open:shop"
      },
      {
        "text": "Забрать всё ({available})",
        "image": "textures/r7/cards/pass3_13",
        "action": "all"
      },
      {
        "text": "Далее",
        "image": "textures/r7/cards/pass3_14",
        "action": "open:pass4"
      },
      {
        "text": "Назад",
        "image": "textures/r7/cards/pass3_15",
        "action": "open:home"
      },
      {
        "text": "Опыт {xp} / {goal}   •   ещё {remaining}",
        "image": "textures/r7/cards/pass3_16",
        "action": "refresh",
        "meter": "pass"
      }
    ]
  },
  "pass4": {
    "title": "[R7:pass] Боевой пропуск",
    "body": "Уровень {level} / 50    •    Фрагменты  {balance}",
    "buttons": [
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass4_00",
        "action": "info:Достигните уровня 31, чтобы забрать награду.",
        "tier": 31,
        "icon": "shard",
        "amount": 25,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass4_01",
        "action": "info:Достигните уровня 32, чтобы забрать награду.",
        "tier": 32,
        "icon": "shard",
        "amount": 26,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass4_02",
        "action": "info:Достигните уровня 33, чтобы забрать награду.",
        "tier": 33,
        "icon": "shard",
        "amount": 26,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass4_03",
        "action": "info:Достигните уровня 34, чтобы забрать награду.",
        "tier": 34,
        "icon": "shard",
        "amount": 27,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass4_04",
        "action": "info:Достигните уровня 35, чтобы забрать награду.",
        "tier": 35,
        "icon": "gem",
        "amount": 40,
        "reward": "gems"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass4_05",
        "action": "info:Достигните уровня 36, чтобы забрать награду.",
        "tier": 36,
        "icon": "shard",
        "amount": 28,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass4_06",
        "action": "info:Достигните уровня 37, чтобы забрать награду.",
        "tier": 37,
        "icon": "shard",
        "amount": 28,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass4_07",
        "action": "info:Достигните уровня 38, чтобы забрать награду.",
        "tier": 38,
        "icon": "shard",
        "amount": 29,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass4_08",
        "action": "info:Достигните уровня 39, чтобы забрать награду.",
        "tier": 39,
        "icon": "shard",
        "amount": 29,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\nКлюч",
        "image": "textures/r7/cards/pass4_09",
        "action": "info:Достигните уровня 40, чтобы забрать награду.",
        "tier": 40,
        "icon": "key",
        "amount": 1,
        "reward": "keys"
      },
      {
        "text": "Ранее",
        "image": "textures/r7/cards/pass4_10",
        "action": "open:pass3"
      },
      {
        "text": "4 / 5",
        "image": "textures/r7/cards/pass4_11",
        "action": "info:Доступно 50 уровней. Листайте стрелками. Золотые карточки можно забрать."
      },
      {
        "text": "Магазин",
        "image": "textures/r7/cards/pass4_12",
        "action": "open:shop"
      },
      {
        "text": "Забрать всё ({available})",
        "image": "textures/r7/cards/pass4_13",
        "action": "all"
      },
      {
        "text": "Далее",
        "image": "textures/r7/cards/pass4_14",
        "action": "open:pass5"
      },
      {
        "text": "Назад",
        "image": "textures/r7/cards/pass4_15",
        "action": "open:home"
      },
      {
        "text": "Опыт {xp} / {goal}   •   ещё {remaining}",
        "image": "textures/r7/cards/pass4_16",
        "action": "refresh",
        "meter": "pass"
      }
    ]
  },
  "pass5": {
    "title": "[R7:pass] Боевой пропуск",
    "body": "Уровень {level} / 50    •    Фрагменты  {balance}",
    "buttons": [
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass5_00",
        "action": "info:Достигните уровня 41, чтобы забрать награду.",
        "tier": 41,
        "icon": "shard",
        "amount": 30,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass5_01",
        "action": "info:Достигните уровня 42, чтобы забрать награду.",
        "tier": 42,
        "icon": "shard",
        "amount": 31,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass5_02",
        "action": "info:Достигните уровня 43, чтобы забрать награду.",
        "tier": 43,
        "icon": "shard",
        "amount": 31,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass5_03",
        "action": "info:Достигните уровня 44, чтобы забрать награду.",
        "tier": 44,
        "icon": "shard",
        "amount": 32,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass5_04",
        "action": "info:Достигните уровня 45, чтобы забрать награду.",
        "tier": 45,
        "icon": "gem",
        "amount": 40,
        "reward": "gems"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass5_05",
        "action": "info:Достигните уровня 46, чтобы забрать награду.",
        "tier": 46,
        "icon": "shard",
        "amount": 33,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass5_06",
        "action": "info:Достигните уровня 47, чтобы забрать награду.",
        "tier": 47,
        "icon": "shard",
        "amount": 33,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass5_07",
        "action": "info:Достигните уровня 48, чтобы забрать награду.",
        "tier": 48,
        "icon": "shard",
        "amount": 34,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\n×{amount}",
        "image": "textures/r7/cards/pass5_08",
        "action": "info:Достигните уровня 49, чтобы забрать награду.",
        "tier": 49,
        "icon": "shard",
        "amount": 34,
        "reward": "balance"
      },
      {
        "text": "Ур. {tier}\nКлюч",
        "image": "textures/r7/cards/pass5_09",
        "action": "info:Достигните уровня 50, чтобы забрать награду.",
        "tier": 50,
        "icon": "key",
        "amount": 1,
        "reward": "keys"
      },
      {
        "text": "Ранее",
        "image": "textures/r7/cards/pass5_10",
        "action": "open:pass4"
      },
      {
        "text": "5 / 5",
        "image": "textures/r7/cards/pass5_11",
        "action": "info:Доступно 50 уровней. Листайте стрелками. Золотые карточки можно забрать."
      },
      {
        "text": "Магазин",
        "image": "textures/r7/cards/pass5_12",
        "action": "open:shop"
      },
      {
        "text": "Забрать всё ({available})",
        "image": "textures/r7/cards/pass5_13",
        "action": "all"
      },
      {
        "text": "Далее",
        "image": "textures/r7/cards/pass5_14",
        "action": "open:pass1"
      },
      {
        "text": "Назад",
        "image": "textures/r7/cards/pass5_15",
        "action": "open:home"
      },
      {
        "text": "Опыт {xp} / {goal}   •   ещё {remaining}",
        "image": "textures/r7/cards/pass5_16",
        "action": "refresh",
        "meter": "pass"
      }
    ]
  },
  "mine": {
    "title": "[R7:mine] Задания шахтёра",
    "body": "Задание   •   Жар горна\nОпыт  {mineXp} / {mineGoal}",
    "buttons": [
      {
        "text": "1",
        "image": "textures/r7/cards/mine_00",
        "action": "info:Этап 1. Добудьте 20 камней. Выполнено."
      },
      {
        "text": "2",
        "image": "textures/r7/cards/mine_01",
        "action": "info:Этап 2. Соберите 8 углей. Выполнено."
      },
      {
        "text": "3",
        "image": "textures/r7/cards/mine_02",
        "action": "info:Этап 3. Выплавьте 4 слитка. Выполнено."
      },
      {
        "text": "4",
        "image": "textures/r7/cards/mine_03",
        "action": "info:Этап 4. Сделайте печь. Выполнено."
      },
      {
        "text": "5",
        "image": "textures/r7/cards/mine_04",
        "action": "info:Этап 5. Найдите жилу меди. Выполнено."
      },
      {
        "text": "6",
        "image": "textures/r7/cards/mine_05",
        "action": "info:Этап 6. Почините кирку. Выполнено."
      },
      {
        "text": "7",
        "image": "textures/r7/cards/mine_06",
        "action": "info:Этап 7. Выплавьте 32 слитка железа. Прогресс 18 / 32."
      },
      {
        "text": "8",
        "image": "textures/r7/cards/mine_07",
        "action": "info:Этап 8. Найдите изумруд. Сначала завершите предыдущий этап."
      },
      {
        "text": "9",
        "image": "textures/r7/cards/mine_08",
        "action": "info:Этап 9. Откройте сундук. Сначала завершите предыдущий этап."
      },
      {
        "text": "10",
        "image": "textures/r7/cards/mine_09",
        "action": "info:Этап 10. Пройдите 100 блоков под землёй. Сначала завершите предыдущий этап."
      },
      {
        "text": "11",
        "image": "textures/r7/cards/mine_10",
        "action": "info:Этап 11. Используйте зелье. Сначала завершите предыдущий этап."
      },
      {
        "text": "12",
        "image": "textures/r7/cards/mine_11",
        "action": "info:Этап 12. Добудьте 16 единиц лазурита. Сначала завершите предыдущий этап."
      },
      {
        "text": "13",
        "image": "textures/r7/cards/mine_12",
        "action": "info:Этап 13. Переименуйте кирку. Сначала завершите предыдущий этап."
      },
      {
        "text": "14",
        "image": "textures/r7/cards/mine_13",
        "action": "info:Этап 14. Посетите лавовое озеро. Сначала завершите предыдущий этап."
      },
      {
        "text": "15",
        "image": "textures/r7/cards/mine_14",
        "action": "info:Этап 15. Продайте 8 изумрудов. Сначала завершите предыдущий этап."
      },
      {
        "text": "16",
        "image": "textures/r7/cards/mine_15",
        "action": "info:Этап 16. Найдите древний ключ. Сначала завершите предыдущий этап."
      },
      {
        "text": "Назад",
        "image": "textures/r7/cards/mine_16",
        "action": "open:home"
      },
      {
        "text": "Опыт шахтёра",
        "image": "textures/r7/cards/mine_17",
        "action": "refresh",
        "meter": "mine"
      }
    ]
  },
  "daily": {
    "title": "[R7:daily] Ежедневные награды",
    "body": "День  {day} / 7\nСапфиры  {gems}    •    Монеты  {coins}",
    "buttons": [
      {
        "text": "День 1\n{amount}",
        "image": "textures/r7/cards/daily_00",
        "action": "claim",
        "altImage": "textures/r7/cards/daily_00_alt",
        "day": 1,
        "amount": 25000,
        "reward": "coins"
      },
      {
        "text": "День 2\n{amount}",
        "image": "textures/r7/cards/daily_01",
        "action": "info:Награда откроется в день 2.",
        "day": 2,
        "amount": 10,
        "reward": "balance"
      },
      {
        "text": "День 3\n{amount}",
        "image": "textures/r7/cards/daily_02",
        "action": "info:Награда откроется в день 3.",
        "day": 3,
        "amount": 50000,
        "reward": "coins"
      },
      {
        "text": "День 4\n{amount}",
        "image": "textures/r7/cards/daily_03",
        "action": "info:Награда откроется в день 4.",
        "day": 4,
        "amount": 25,
        "reward": "gems"
      },
      {
        "text": "День 5\n{amount}",
        "image": "textures/r7/cards/daily_04",
        "action": "info:Награда откроется в день 5.",
        "day": 5,
        "amount": 25,
        "reward": "balance"
      },
      {
        "text": "День 6\n{amount}",
        "image": "textures/r7/cards/daily_05",
        "action": "info:Награда откроется в день 6.",
        "day": 6,
        "amount": 15,
        "reward": "coins"
      },
      {
        "text": "День 7\n{amount}",
        "image": "textures/r7/cards/daily_06",
        "action": "info:Награда откроется в день 7.",
        "day": 7,
        "amount": 1,
        "reward": "keys"
      },
      {
        "text": "Забрать награду",
        "image": "textures/r7/cards/daily_07",
        "action": "all"
      },
      {
        "text": "Назад",
        "image": "textures/r7/cards/daily_08",
        "action": "open:home"
      }
    ]
  },
  "clan": {
    "title": "[R7:clan] Клан «Аврора»",
    "body": "Уровень 4    /    Состав  6 из 25\nКазна  1 725 000    •    Очки  7\nPvP выкл.    •    Тег включён",
    "buttons": [
      {
        "text": "Участники",
        "image": "textures/r7/cards/clan_00",
        "action": "info:В сети 3 из 6 участников. Лидер — Север."
      },
      {
        "text": "Точки клана",
        "image": "textures/r7/cards/clan_01",
        "action": "info:Главная база • 245, 68, −310."
      },
      {
        "text": "Казна",
        "image": "textures/r7/cards/clan_02",
        "action": "info:На счету 1 725 000 монет."
      },
      {
        "text": "Прокачка",
        "image": "textures/r7/cards/clan_03",
        "action": "info:Следующий уровень — 5. Не хватает 3 очков."
      },
      {
        "text": "Все кланы",
        "image": "textures/r7/cards/clan_04",
        "action": "info:Аврора  •  Маяк  •  Риф  •  Пламя"
      },
      {
        "text": "Управление",
        "image": "textures/r7/cards/clan_05",
        "action": "info:Демо управления. Здесь можно открыть меню прав, тегов и заявок."
      },
      {
        "text": "Назад",
        "image": "textures/r7/cards/clan_06",
        "action": "open:home"
      }
    ]
  },
  "vote": {
    "title": "[R7:vote] Голосование за событие",
    "body": "До итогов  13:34         Голосов  88       Вес голоса  5\nСейчас   •   Осада крепости     /     Верхний мир",
    "buttons": [
      {
        "text": "Выбрать  11",
        "image": "textures/r7/cards/vote_00",
        "action": "vote",
        "altImage": "textures/r7/cards/vote_00_alt",
        "altText": "Твой выбор  11"
      },
      {
        "text": "Выбрать  16",
        "image": "textures/r7/cards/vote_01",
        "action": "vote",
        "altImage": "textures/r7/cards/vote_01_alt",
        "altText": "Твой выбор  16"
      },
      {
        "text": "Выбрать  4",
        "image": "textures/r7/cards/vote_02",
        "action": "vote",
        "altImage": "textures/r7/cards/vote_02_alt",
        "altText": "Твой выбор  4"
      },
      {
        "text": "Выбрать  27",
        "image": "textures/r7/cards/vote_03",
        "action": "vote",
        "altImage": "textures/r7/cards/vote_03_alt",
        "altText": "Твой выбор  27",
        "selected": true
      },
      {
        "text": "Выбрать  8",
        "image": "textures/r7/cards/vote_04",
        "action": "vote",
        "altImage": "textures/r7/cards/vote_04_alt",
        "altText": "Твой выбор  8"
      },
      {
        "text": "Выбрать  22",
        "image": "textures/r7/cards/vote_05",
        "action": "vote",
        "altImage": "textures/r7/cards/vote_05_alt",
        "altText": "Твой выбор  22"
      },
      {
        "text": "Назад",
        "image": "textures/r7/cards/vote_06",
        "action": "open:home"
      }
    ]
  },
  "style": {
    "title": "[R7:style] Персонализация",
    "body": "Звезда  4    •    Бонус голосов  +4\nПремиум активен",
    "buttons": [
      {
        "text": "Звук при убийстве\nГром",
        "image": "textures/r7/cards/style_00",
        "action": "toggle",
        "altImage": "textures/r7/cards/style_00_alt",
        "altText": "Звук при убийстве\nВыключено"
      },
      {
        "text": "Звук при крите\nВсплеск",
        "image": "textures/r7/cards/style_01",
        "action": "toggle",
        "altImage": "textures/r7/cards/style_01_alt",
        "altText": "Звук при крите\nВыключено"
      },
      {
        "text": "Звук при смерти\nВыключено",
        "image": "textures/r7/cards/style_02",
        "action": "toggle",
        "altImage": "textures/r7/cards/style_02_alt",
        "altText": "Звук при смерти\nКолокол"
      },
      {
        "text": "Частицы крита\nКапли воды",
        "image": "textures/r7/cards/style_03",
        "action": "toggle",
        "altImage": "textures/r7/cards/style_03_alt",
        "altText": "Частицы крита\nВыключено"
      },
      {
        "text": "Цвет никнейма\nЗелёный",
        "image": "textures/r7/cards/style_04",
        "action": "toggle",
        "altImage": "textures/r7/cards/style_04_alt",
        "altText": "Цвет никнейма\nВыключено"
      },
      {
        "text": "Скин ловушки\nБирюзовый",
        "image": "textures/r7/cards/style_05",
        "action": "toggle",
        "altImage": "textures/r7/cards/style_05_alt",
        "altText": "Скин ловушки\nВыключено"
      },
      {
        "text": "Скин стана\nФиолетовый",
        "image": "textures/r7/cards/style_06",
        "action": "toggle",
        "altImage": "textures/r7/cards/style_06_alt",
        "altText": "Скин стана\nВыключено"
      },
      {
        "text": "Эффект телепорта\nЗвёздная пыль",
        "image": "textures/r7/cards/style_07",
        "action": "toggle",
        "altImage": "textures/r7/cards/style_07_alt",
        "altText": "Эффект телепорта\nВыключено"
      },
      {
        "text": "Эффект убийства\nВыключено",
        "image": "textures/r7/cards/style_08",
        "action": "toggle",
        "altImage": "textures/r7/cards/style_08_alt",
        "altText": "Эффект убийства\nИскры"
      },
      {
        "text": "Эффект смерти\nТуман",
        "image": "textures/r7/cards/style_09",
        "action": "toggle",
        "altImage": "textures/r7/cards/style_09_alt",
        "altText": "Эффект смерти\nВыключено"
      },
      {
        "text": "Назад",
        "image": "textures/r7/cards/style_10",
        "action": "open:home"
      }
    ]
  },
  "shop": {
    "title": "[R7:shop] Магазин фрагментов",
    "body": "Фрагменты   {balance}\nВыберите товар",
    "buttons": [
      {
        "text": "Ключ от контейнера\n{cost} фрагм.",
        "image": "textures/r7/cards/shop_00",
        "action": "info:Покупка в R7",
        "sku": "container",
        "cost": 150
      },
      {
        "text": "Ключ ресурсов\n{cost} фрагм.",
        "image": "textures/r7/cards/shop_01",
        "action": "info:Покупка в R7",
        "sku": "resources",
        "cost": 120
      },
      {
        "text": "Оружейный ключ\n{cost} фрагм.",
        "image": "textures/r7/cards/shop_02",
        "action": "info:Покупка в R7",
        "sku": "weapon",
        "cost": 140
      },
      {
        "text": "Ключ сфер\n{cost} фрагм.",
        "image": "textures/r7/cards/shop_03",
        "action": "info:Покупка в R7",
        "sku": "spheres",
        "cost": 350
      },
      {
        "text": "Сапфиры ×100\n{cost} фрагм.",
        "image": "textures/r7/cards/shop_04",
        "action": "info:Покупка в R7",
        "sku": "sapphire",
        "cost": 250
      },
      {
        "text": "Монеты ×50\n{cost} фрагм.",
        "image": "textures/r7/cards/shop_05",
        "action": "info:Покупка в R7",
        "sku": "coins",
        "cost": 400
      },
      {
        "text": "Яйцо дракона\n{cost} фрагм.",
        "image": "textures/r7/cards/shop_06",
        "action": "info:Покупка в R7",
        "sku": "egg",
        "cost": 900
      },
      {
        "text": "Назад",
        "image": "textures/r7/cards/shop_07",
        "action": "open:pass"
      }
    ]
  }
};

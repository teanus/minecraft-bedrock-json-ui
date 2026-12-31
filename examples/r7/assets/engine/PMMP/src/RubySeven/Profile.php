<?php
declare(strict_types=1);

namespace RubySeven;

use UnexpectedValueException;

/** Серверные данные одного игрока. Суммы и номера наград читаем только из проверенного каталога. */
final class Profile{
    private array $state;

    public function __construct(private array $config, ?array $saved = null){
        if($saved === null){
            $claims = [];
            for($tier = 1; $tier <= $config['claimedThrough']; ++$tier){
                $claims[$tier] = true;
            }
            $saved = [
                'version' => 2, 'level' => $config['level'], 'xp' => $config['xp'], 'mineXp' => $config['mineXp'],
                'balance' => $config['balance'], 'coins' => 0, 'keys' => 0, 'gems' => 0,
                'claims' => $claims, 'owned' => [], 'dailyCount' => 0, 'dailyDate' => '', 'active' => []
            ];
        }
        // Повреждение файла не должно обнулять отметки о выдаче наград.
        if(($saved['version'] ?? null) !== 2 || !is_string($saved['dailyDate'] ?? null)
            || !preg_match('/^(?:\d{4}-\d{2}-\d{2})?$/D', $saved['dailyDate'])){
            throw new UnexpectedValueException('Неизвестный формат профиля или даты R7');
        }
        foreach([...Catalog::WALLETS, 'level', 'xp', 'mineXp', 'dailyCount'] as $key){
            if(!is_int($saved[$key] ?? null) || $saved[$key] < 0){
                throw new UnexpectedValueException("Ошибка счётчика $key");
            }
        }
        if($saved['level'] > 50 || $saved['dailyCount'] > 7 || !is_array($saved['claims'] ?? null)
            || !is_array($saved['active'] ?? null) || !is_array($saved['owned'] ?? null)){
            throw new UnexpectedValueException('Ошибка полей профиля R7');
        }
        $this->state = $saved;
    }

    public function export() : array{
        return $this->state;
    }

    public function advance(int $amount) : void{
        if($amount < 1 || $amount > 100000){
            throw new \InvalidArgumentException('Задайте от 1 до 100000 опыта');
        }
        $s = &$this->state;
        $s['mineXp'] = min($this->config['mineGoal'], $s['mineXp'] + $amount);
        $goal = $this->config['goal'];
        $xp = $s['xp'] + $amount;
        $s['level'] = min(50, $s['level'] + intdiv($xp, $goal));
        $s['xp'] = $s['level'] === 50 ? $goal : $xp % $goal;
    }

    public function active(string $id, int $i, bool $default) : bool{
        return $this->state['active'][$id][$i] ?? $default;
    }

    public function setActive(string $id, int $i, bool $enabled) : void{
        $this->state['active'][$id][$i] = $enabled;
    }

    private function dailyCount(string $today) : int{
        $n = $this->state['dailyCount'];
        return $n === 7 && $this->state['dailyDate'] < $today ? 0 : $n;
    }

    public function day(string $today) : int{
        return $this->dailyCount($today) + (int) ($this->state['dailyDate'] < $today);
    }

    public function dailyState(int $day, string $today) : string{
        if($day <= $this->dailyCount($today)){
            return 'taken';
        }
        return $day === $this->day($today) ? 'ready' : 'locked';
    }

    public function tierState(int $tier) : string{
        if(isset($this->state['claims'][$tier])){
            return 'taken';
        }
        $level = $this->state['level'];
        return $tier <= $level ? 'ready' : ($level + 1 === $tier ? 'next' : 'locked');
    }

    public function claimDaily(array $button, string $today) : bool{
        if($this->dailyState($button['day'], $today) !== 'ready'){
            return false;
        }
        $this->state['dailyDate'] = $today;
        $this->state['dailyCount'] = $button['day'];
        $this->state[$button['reward']] += $button['amount'];
        return true;
    }

    public function claimTier(array $button) : bool{
        if($this->tierState($button['tier']) !== 'ready'){
            return false;
        }
        $this->state['claims'][$button['tier']] = true;
        $this->state[$button['reward']] += $button['amount'];
        return true;
    }

    public function owned(string $sku) : int{
        return $this->state['owned'][$sku] ?? 0;
    }

    public function buy(array $button) : bool{
        if($this->state['balance'] < $button['cost']){
            return false;
        }
        $this->state['balance'] -= $button['cost'];
        $this->state['owned'][$button['sku']] = $this->owned($button['sku']) + 1;
        return true;
    }

    public function tokens(string $player, string $today) : array{
        $available = 0;
        for($tier = 1; $tier <= $this->state['level']; ++$tier){
            if(!isset($this->state['claims'][$tier])){
                ++$available;
            }
        }
        $vars = ['{player}' => $player, '{day}' => $this->day($today),
            '{available}' => $available, '{remaining}' => max(0, $this->config['goal'] - $this->state['xp']),
            '{goal}' => $this->config['goal'], '{mineGoal}' => $this->config['mineGoal']];
        foreach([...Catalog::WALLETS, 'level', 'xp', 'mineXp'] as $key){
            $vars['{' . $key . '}'] = $this->state[$key];
        }
        return $vars;
    }

    /** Возвращает только пути встроенной библиотеки, без расширения PNG. */
    public function image(string $id, int $i, array $b, string $fallback, string $today) : string{
        $base = 'textures/r7/live/';
        $pass = in_array($id, Catalog::PAGES, true);
        if($pass && $i < 10){
            return $base . 'pass/' . $b['icon'] . '_' . $this->tierState($b['tier']);
        }
        if(($pass && $i === 16) || ($id === 'mine' && $i === 17)){
            $n = $pass ? 18 : 20;
            $p = $this->state[$pass ? 'xp' : 'mineXp'] / $this->config[$pass ? 'goal' : 'mineGoal'];
            return $base . $b['meter'] . '/p' . min($n, (int) round($p * $n));
        }
        if($id === 'daily' && $i < 7){
            return $base . 'daily/' . $b['day'] . '_' . $this->dailyState($b['day'], $today);
        }
        if($id === 'shop' && $i < 6){
            return $base . 'shop/' . $i . ($this->state['balance'] >= $b['cost'] ? '_afford' : '_costly');
        }
        return $fallback;
    }
}

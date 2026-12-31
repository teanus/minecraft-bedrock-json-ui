<?php
declare(strict_types=1);

namespace RubySeven;

use Closure;

/** Одна открытая форма на игрока. Курсор, подтверждение и уведомление живут до выхода. */
final class Menu{
    private string $id = 'home';
    private ?string $notice = null;
    private ?int $purchase = null;
    private ?Profile $profile;
    private array $legacyActive = [];

    public function __construct(private array $screens, private string $player = '', ?array $saved = null, private ?Closure $clock = null){
        $live = $screens['home']['live'] ?? null;
        $this->profile = $live === null ? null : new Profile($live, $saved);
    }

    public function snapshot() : ?array{
        return $this->profile?->export();
    }

    public function advance(int $amount) : void{
        $this->profile?->advance($amount);
    }

    private function today() : string{
        return $this->clock === null ? gmdate('Y-m-d') : ($this->clock)();
    }

    public function open(string $id) : bool{
        if(!isset($this->screens[$id])){
            return false;
        }
        $this->id = $id;
        $this->notice = null;
        $this->purchase = null;
        return true;
    }

    private function active(int $i, array $b) : bool{
        $default = $b['action'] === 'vote' && ($b['selected'] ?? false) === true;
        return $this->profile?->active($this->id, $i, $default) ?? $this->legacyActive[$this->id][$i] ?? $default;
    }

    private function setActive(int $i, bool $value) : void{
        if($this->profile === null){
            $this->legacyActive[$this->id][$i] = $value;
        }else{
            $this->profile->setActive($this->id, $i, $value);
        }
    }

    private function tokens(string $today, array $b = [], ?array $vars = null) : array{
        if($this->profile === null){
            return [];
        }
        $vars ??= $this->profile->tokens($this->player, $today);
        foreach(['amount', 'cost', 'tier'] as $key){
            if(isset($b[$key])){
                $vars['{' . $key . '}'] = $b[$key];
            }
        }
        return $vars;
    }

    /** В клиент уходят только стандартные поля формы Bedrock. */
    public function form() : array{
        if($this->notice !== null){
            return ['type' => 'form', 'title' => 'R7 · Подробности', 'content' => $this->notice,
                    'buttons' => [['text' => 'Назад']]];
        }
        $today = $this->today();
        $screen = $this->screens[$this->id];
        if($this->purchase !== null && $this->profile !== null){
            $b = $screen['buttons'][$this->purchase];
            $vars = $this->tokens($today, $b);
            $item = explode("\n", strtr($b['text'], $vars))[0];
            return ['type' => 'form', 'title' => 'R7 · Подтвердите покупку',
                'content' => $item . "\nЦена в R7 — " . $b['cost'] . " фрагм.\nБаланс — " . $vars['{balance}']
                    . "\nВ наличии в R7 — " . $this->profile->owned($b['sku']),
                'buttons' => [['text' => 'Купить'], ['text' => 'Отмена']]];
        }
        $vars = $this->tokens($today);
        $buttons = [];
        foreach($screen['buttons'] as $i => $item){
            $active = $this->active($i, $item);
            $text = $active ? ($item['altText'] ?? $item['text']) : $item['text'];
            $button = ['text' => strtr($text, $this->tokens($today, $item, $vars))];
            $path = $active ? ($item['altImage'] ?? $item['image'] ?? '') : ($item['image'] ?? '');
            $path = $this->profile?->image($this->id, $i, $item, $path, $today) ?? $path;
            if($path !== ''){
                $button['image'] = ['type' => 'path', 'data' => $path];
            }
            $buttons[] = $button;
        }
        return ['type' => 'form', 'title' => strtr($screen['title'], $vars),
                'content' => strtr($screen['body'], $vars), 'buttons' => $buttons];
    }

    private function chooseLive(Profile $p, int $i, array $buttons) : bool{
        if($this->id === 'shop' && $i < 7){
            $this->purchase = $i;
            return true;
        }
        if($this->id === 'daily' && ($i < 7 || $buttons[$i]['action'] === 'all')){
            $today = $this->today();
            $b = $buttons[$i < 7 ? $i : $p->day($today) - 1];
            if(!$p->claimDaily($b, $today)){
                $this->notice = $p->dailyState($b['day'], $today) === 'taken' ?
                    'Награда уже получена. Смена дня в 00:00 UTC.' : 'Сначала заберите предыдущие награды.';
            }
            return true;
        }
        if(in_array($this->id, Catalog::PAGES, true)){
            if($i < 10){
                $tier = $buttons[$i]['tier'];
                if(!$p->claimTier($buttons[$i])){
                    $this->notice = $p->tierState($tier) === 'taken' ?
                        'Награда уже получена.' : "Достигните уровня $tier, чтобы забрать награду.";
                }
                return true;
            }
            if($buttons[$i]['action'] === 'all'){
                foreach(Catalog::PAGES as $page){
                    foreach(array_slice($this->screens[$page]['buttons'], 0, 10) as $reward){
                        $p->claimTier($reward);
                    }
                }
                return true;
            }
        }
        return false;
    }

    /** true означает, что клиенту нужно отправить следующую форму. */
    public function choose(int $index) : bool{
        if($this->notice !== null){
            if($index !== 0){
                return false;
            }
            $this->notice = null;
            return true;
        }
        $buttons = $this->screens[$this->id]['buttons'];
        if($this->purchase !== null && $this->profile !== null){
            if($index !== 0 && $index !== 1){
                return false;
            }
            $item = $buttons[$this->purchase];
            $this->purchase = null;
            if($index === 0){
                $this->notice = $this->profile->buy($item) ?
                    'Куплено. Количество этого товара в R7 — ' . $this->profile->owned($item['sku']) . '.' :
                    'Недостаточно фрагментов. Баланс остался прежним.';
            }
            return true;
        }
        if(!isset($buttons[$index])){
            return false;
        }
        if($this->profile !== null && $this->chooseLive($this->profile, $index, $buttons)){
            return true;
        }
        $action = $buttons[$index]['action'];
        if(str_starts_with($action, 'open:')){
            return $this->open(substr($action, 5));
        }
        if(str_starts_with($action, 'info:')){
            $this->notice = strtr(substr($action, 5), $this->tokens($this->today(), $buttons[$index]));
            return true;
        }
        switch($action){
            case 'toggle':
                $this->setActive($index, !$this->active($index, $buttons[$index]));
                break;
            case 'vote':
                foreach($buttons as $i => $item){
                    if($item['action'] === 'vote'){
                        $this->setActive($i, $i === $index);
                    }
                }
                break;
            case 'claim':
                $this->setActive($index, true);
                break;
            case 'all':
                foreach($buttons as $i => $item){
                    if($item['action'] === 'claim'){
                        $this->setActive($i, true);
                    }
                }
                break;
            case 'refresh':
                break;
            default:
                return false;
        }
        return true;
    }
}

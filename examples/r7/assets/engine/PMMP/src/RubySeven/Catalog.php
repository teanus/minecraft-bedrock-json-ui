<?php
declare(strict_types=1);

namespace RubySeven;

use UnexpectedValueException;

final class Catalog{
    public const PAGES = ['pass1', 'pass', 'pass3', 'pass4', 'pass5'];
    public const WALLETS = ['balance', 'gems', 'keys', 'coins'];

    public static function load(string $file) : array{
        $json = file_get_contents($file);
        if($json === false){
            throw new UnexpectedValueException("Не удалось прочитать $file");
        }
        $screens = json_decode($json, true, 64, JSON_THROW_ON_ERROR);
        if(!is_array($screens) || !isset($screens['home'])){
            throw new UnexpectedValueException('Отсутствует экран home');
        }
        foreach($screens as $id => $screen){
            if(!is_string($id) || !is_string($screen['title'] ?? null) ||
                !is_string($screen['body'] ?? null) || !is_array($screen['buttons'] ?? null) ||
                !array_is_list($screen['buttons'])){
                throw new UnexpectedValueException("Проверьте title, body и buttons экрана $id");
            }
            $hasVote = false;
            foreach($screen['buttons'] as $i => $button){
                $action = $button['action'] ?? null;
                if(!is_string($button['text'] ?? null) || !is_string($action)){
                    throw new UnexpectedValueException("Проверьте text и action в $id / $i");
                }
                foreach(['image', 'altText', 'altImage'] as $key){
                    if(isset($button[$key]) && !is_string($button[$key])){
                        throw new UnexpectedValueException("Нужна строка в $id / $i / $key");
                    }
                }
                foreach(['image', 'altImage'] as $key){
                    if(isset($button[$key]) && !preg_match('~^textures/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+$~D', $button[$key])){
                        throw new UnexpectedValueException("Недопустимый путь в $id / $i / $key");
                    }
                }
                if($action === 'vote' && ($button['selected'] ?? false) === true){
                    if($hasVote){
                        throw new UnexpectedValueException("На экране $id выбрано несколько вариантов");
                    }
                    $hasVote = true;
                }
                if(!in_array($action, ['toggle','vote','claim','all','refresh','close'], true)
                    && !str_starts_with($action, 'info:')
                    && !(str_starts_with($action, 'open:') && isset($screens[substr($action, 5)]))){
                    throw new UnexpectedValueException("Неизвестное действие в $id / $i — $action");
                }
            }
        }
        if(array_key_exists('live', $screens['home'])){
            self::validateLive($screens);
        }
        return $screens;
    }

    private static function requireField(bool $ok, string $field) : void{
        if(!$ok){
            throw new UnexpectedValueException("Проверьте данные R7 v2 — $field");
        }
    }

    private static function reward(array $b, string $where) : void{
        self::requireField(in_array($b['reward'] ?? null, self::WALLETS, true)
            && is_int($b['amount'] ?? null) && $b['amount'] > 0 && $b['amount'] <= 1000000000, "$where / reward, amount");
    }

    public static function validateLive(array $screens) : void{
        $live = $screens['home']['live'];
        self::requireField(is_array($live) && ($live['version'] ?? null) === 2, 'home.live.version');
        foreach(['level', 'xp', 'goal', 'balance', 'mineXp', 'mineGoal', 'claimedThrough'] as $key){
            self::requireField(is_int($live[$key] ?? null) && $live[$key] >= 0 && $live[$key] <= 1000000000, "home.live.$key");
        }
        self::requireField($live['level'] <= 50 && $live['claimedThrough'] <= $live['level'], 'level, claimedThrough');
        self::requireField($live['goal'] > 0 && $live['mineGoal'] > 0, 'goal, mineGoal');
        self::requireField(is_array($live['icons'] ?? null) && array_is_list($live['icons']), 'icons');
        foreach($live['icons'] as $icon){
            self::requireField(is_string($icon) && preg_match('/^[a-z][a-z0-9_]*$/D', $icon) === 1, 'icons');
        }
        foreach(self::PAGES as $page => $id){
            $items = $screens[$id]['buttons'] ?? [];
            self::requireField(count($items) === 17 && ($items[16]['meter'] ?? null) === 'pass', "$id / meter");
            for($i = 0; $i < 10; ++$i){
                $b = $items[$i];
                self::requireField(($b['tier'] ?? null) === 10 * $page + $i + 1
                    && in_array($b['icon'] ?? null, $live['icons'], true), "$id / $i / tier, icon");
                self::reward($b, "$id / $i");
            }
        }
        self::requireField(($screens['mine']['buttons'][17]['meter'] ?? null) === 'mine', 'mine / meter');
        $skus = [];
        for($i = 0; $i < 7; ++$i){
            $b = $screens['daily']['buttons'][$i] ?? [];
            self::requireField(($b['day'] ?? null) === $i + 1, "daily / $i / day");
            self::reward($b, "daily / $i");
            $b = $screens['shop']['buttons'][$i] ?? [];
            $sku = $b['sku'] ?? null;
            self::requireField(is_string($sku) && preg_match('/^[a-zA-Z0-9_-]{1,64}$/D', $sku) === 1 && !isset($skus[$sku]), "shop / $i / sku");
            $skus[$sku] = true;
            self::requireField(is_int($b['cost'] ?? null) && $b['cost'] >= 0 && $b['cost'] <= 1000000000, "shop / $i / cost");
        }
    }
}

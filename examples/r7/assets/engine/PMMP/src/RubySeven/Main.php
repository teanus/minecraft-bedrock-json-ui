<?php
declare(strict_types=1);

namespace RubySeven;

use Closure;
use pocketmine\command\Command;
use pocketmine\command\CommandSender;
use pocketmine\event\Listener;
use pocketmine\event\block\BlockBreakEvent;
use pocketmine\event\player\PlayerQuitEvent;
use pocketmine\player\Player;
use pocketmine\plugin\PluginBase;
use WeakMap;

final class Main extends PluginBase implements Listener{
    private array $screens;
    private ?ProfileStore $store = null;
    /** @var WeakMap<Player, Menu> */
    private WeakMap $sessions;
    /** @var WeakMap<Player, object> */
    private WeakMap $latest;

    protected function onEnable() : void{
        $this->sessions = new WeakMap();
        $this->latest = new WeakMap();
        try{
            $this->saveResource('screens.json');
            $this->screens = Catalog::load($this->getDataFolder() . 'screens.json');
            if(isset($this->screens['home']['live'])){
                $this->store = new ProfileStore($this->getDataFolder() . 'profiles.sqlite');
            }
        }catch(\Throwable $e){
            $this->getLogger()->error('Ошибка R7 — ' . $e->getMessage());
            $this->getServer()->getPluginManager()->disablePlugin($this);
            return;
        }
        $this->getServer()->getPluginManager()->registerEvents($this, $this);
    }

    protected function onDisable() : void{
        $this->store?->close();
        $this->store = null;
    }

    public function onQuit(PlayerQuitEvent $event) : void{
        $player = $event->getPlayer();
        unset($this->sessions[$player], $this->latest[$player]);
    }

    /** @priority MONITOR */
    public function onBreak(BlockBreakEvent $event) : void{
        $player = $event->getPlayer();
        if(!$event->isCancelled() && $player->isSurvival(true) && $player->hasPermission('r7.demo')){
            $this->addExperience($player, 100);
        }
    }

    /** Точка входа для других плагинов. Вызывать в основном потоке. */
    public function addExperience(Player $player, int $amount) : bool{
        if(!$this->isEnabled() || $this->store === null || !$player->isConnected() || $amount < 1 || $amount > 100000){
            return false;
        }
        return $this->apply($player, static function(Menu $menu) use ($amount) : bool{
            $menu->advance($amount);
            return true;
        }, false);
    }

    public function onCommand(CommandSender $sender, Command $command, string $label, array $args) : bool{
        if(strtolower($command->getName()) === 'r7xp'){
            if(!$sender->hasPermission('r7.admin')){
                return true;
            }
            $target = count($args) > 1 ? $this->getServer()->getPlayerExact(implode(' ', array_slice($args, 1))) : $sender;
            if(!$target instanceof Player || !preg_match('/^[1-9]\d{0,5}$/D', $args[0] ?? '') || (int)$args[0] > 100000){
                $sender->sendMessage('/r7xp <1–100000> [имя игрока в сети]');
            }elseif($this->addExperience($target, (int)$args[0])){
                $sender->sendMessage('Опыт R7 обновлён. Откройте /r7 pass или /r7 mine.');
            }else{
                $sender->sendMessage('Не удалось обновить опыт R7. Проверьте каталог v2 и журнал.');
            }
            return true;
        }
        if(!$sender instanceof Player){
            $sender->sendMessage('Откройте меню в игре.');
            return true;
        }
        $id = strtolower($args[0] ?? 'home');
        if(count($args) > 1 || !isset($this->screens[$id])){
            $sender->sendMessage('/r7 [' . implode(' | ', array_keys($this->screens)) . ']');
            return true;
        }
        $this->apply($sender, static fn(Menu $menu) => $menu->open($id));
        return true;
    }

    /** Успешный результат показываем только после сохранения. Ошибку записи нельзя кэшировать. */
    private function apply(Player $player, Closure $action, bool $display = true) : bool{
        try{
            $id = $player->getUniqueId()->toString();
            if(isset($this->sessions[$player])){
                $menu = $this->sessions[$player];
                $old = $menu->snapshot();
            }else{
                $old = $this->store?->load($id);
                $menu = $this->sessions[$player] = new Menu($this->screens, $player->getName(), $old);
            }
            $result = $action($menu);
            $next = $menu->snapshot();
            if($next !== null && $next !== $old){
                $this->store?->save($id, $old, $next);
            }
        }catch(\Throwable $e){
            unset($this->sessions[$player], $this->latest[$player]);
            $this->getLogger()->error('Профиль R7 — ' . $e->getMessage());
            $player->sendMessage('Ошибка профиля R7. Откройте меню заново.');
            return false;
        }
        if($result && $display){
            $this->show($player, $menu);
        }
        return $result;
    }

    private function show(Player $player, Menu $menu) : void{
        $ticket = $this->latest[$player] = new \stdClass();
        $player->sendForm(new SimpleForm($menu->form(), function(Player $p, int $index) use ($ticket) : void{
            if(!$this->isEnabled() || !$p->isConnected() || ($this->latest[$p] ?? null) !== $ticket){
                return;
            }
            unset($this->latest[$p]);
            if($p->hasPermission('r7.demo')){
                $this->apply($p, static fn(Menu $menu) => $menu->choose($index));
            }
        }));
    }
}

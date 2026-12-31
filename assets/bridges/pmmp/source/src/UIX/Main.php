<?php
declare(strict_types=1);
namespace UIX;

use Closure;
use pocketmine\command\Command;
use pocketmine\command\CommandSender;
use pocketmine\event\Listener;
use pocketmine\event\player\PlayerQuitEvent;
use pocketmine\player\Player;
use pocketmine\plugin\PluginBase;
use Throwable;
use WeakMap;

final class Main extends PluginBase implements Listener{
    /** @var WeakMap<Player, Session> */
    private WeakMap $sessions;
    private array $contract;
    private ?Closure $provider = null;
    private ?Closure $handler = null;

    protected function onEnable() : void{
        $this->sessions = new WeakMap();
        $this->saveResource('contract.json', false);
        $this->contract = json_decode(file_get_contents($this->getDataFolder() . 'contract.json'), true, 128, JSON_THROW_ON_ERROR);
        new Session($this->contract, '');
        $this->getServer()->getPluginManager()->registerEvents($this, $this);
    }

    protected function onDisable() : void{
        $this->sessions = new WeakMap();
        $this->handler = $this->provider = null;
    }

    public function onQuit(PlayerQuitEvent $event) : void{
        unset($this->sessions[$event->getPlayer()]);
    }

    /** Вызывать из главного потока. Возвращаемые данные имеют приоритет над локальным состоянием. */
    public function setProvider(?Closure $provider) : void{ $this->provider = $provider; }
    public function setHandler(?Closure $handler) : void{ $this->handler = $handler; }

    public function onCommand(CommandSender $sender, Command $command, string $label, array $args) : bool{
        if(!$sender instanceof Player){
            $sender->sendMessage('Введите /uix в игре.');
        }elseif(count($args) > 1 || (isset($args[0]) && !isset($this->contract['screens'][$args[0]]))){
            $sender->sendMessage('/uix ' . implode(' | ', array_keys($this->contract['screens'])));
        }else{
            $this->open($sender, $args[0] ?? null);
        }
        return true;
    }

    private function allowed(Player $p) : bool{
        return $this->isEnabled() && $p->isConnected() && $p->hasPermission('uix.open');
    }

    private function failed(Player $p, Throwable $error) : void{
        unset($this->sessions[$p]);
        $this->getLogger()->error('UIX • ' . $error->getMessage());
        $p->sendMessage('UIX • Проверьте данные формы в журнале сервера.');
    }

    public function open(Player $p, ?string $screen = null, array $vars = []) : void{
        if(!$this->allowed($p)) return;
        try{
            $screen ??= $this->contract['entry'];
            $s = $this->sessions[$p] ??= new Session($this->contract, $p->getName());
            $extra = $this->provider ? ($this->provider)($p, $screen, array_replace($s->values(), $vars)) : [];
            $payload = $s->present($screen, array_replace($vars, $extra));
            $ticket = $s->ticket();
            $p->sendForm(new Window($payload, function(Player $who, mixed $index) use ($p, $s, $ticket) : void{
                if($who !== $p || !$this->allowed($p) || ($this->sessions[$p] ?? null) !== $s) return;
                try{
                    $result = $s->respond($ticket, $index);
                    if(!$result) return;
                    if($result['event'] !== null){
                        if($this->handler){
                            ($this->handler)($p, $result['screen'], $result['button'], $result['event'], $s->values());
                        }else{
                            $p->sendMessage('UIX • Нет обработчика события ' . $result['event']);
                        }
                        return;
                    }
                    $this->open($p, $result['screen']);
                }catch(Throwable $error){ $this->failed($p, $error); }
            }));
        }catch(Throwable $error){ $this->failed($p, $error); }
    }
}

<?php
declare(strict_types=1);
namespace UIX;

use Closure;
use pocketmine\form\Form;
use pocketmine\player\Player;

final class Window implements Form{
    public function __construct(private array $form, private Closure $callback){}
    public function jsonSerialize() : array{ return $this->form; }
    public function handleResponse(Player $player, mixed $data) : void{ ($this->callback)($player, $data); }
}

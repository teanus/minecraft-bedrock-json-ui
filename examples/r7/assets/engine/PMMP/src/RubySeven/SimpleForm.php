<?php
declare(strict_types=1);

namespace RubySeven;

use Closure;
use pocketmine\form\Form;
use pocketmine\player\Player;

final class SimpleForm implements Form{
    private bool $consumed = false;
    /** @param Closure(Player, int): void $onClick */
    public function __construct(private array $payload, private Closure $onClick){}

    public function jsonSerialize() : array{
        return $this->payload;
    }

    public function handleResponse(Player $player, mixed $data) : void{
        if($this->consumed){
            return;
        }
        $this->consumed = true;
        if(is_int($data) && isset($this->payload['buttons'][$data])){
            ($this->onClick)($player, $data);
        }
    }
}

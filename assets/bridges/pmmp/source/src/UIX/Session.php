<?php
declare(strict_types=1);
namespace UIX;

use InvalidArgumentException;

/** Объект одного подключения. Запросы пользователя содержат только индекс. */
final class Session{
    private array $vars;
    private ?string $screen = null;
    private int $sequence = 0;

    public function __construct(private array $contract, private string $player){
        if(($contract['format'] ?? null) !== 1 || !isset($contract['screens'][$contract['entry']])){
            throw new InvalidArgumentException('contract.json • format / entry');
        }
        $this->vars = array_replace($contract['defaults'] ?? [], ['player' => $player]);
    }

    public function ticket() : int{ return $this->sequence; }
    public function values() : array{ return $this->vars; }

    private static function need(array $vars, string $key) : string{
        $v = $vars[$key] ?? null;
        if(!is_string($v)){
            throw new InvalidArgumentException('Нет строкового значения ' . $key);
        }
        return $v;
    }

    private static function fill(string $text, array $v) : string{
        return preg_replace_callback('/\{([a-z][a-z0-9_]*)\}/', static fn(array $m) => self::need($v, $m[1]), $text);
    }

    private static function image(array $b, array $vars) : string{
        $key = 'default';
        if(isset($b['meter'])){
            $m = $b['meter'];
            $value = self::need($vars, $m['value']);
            $max = self::need($vars, $m['max']);
            if(!is_numeric($max) || !is_numeric($value) || !is_finite((float)$value)
                || !is_finite((float)$max) || (float)$max <= 0 || $m['steps'] < 1){
                throw new InvalidArgumentException('Шкала ' . $b['id']);
            }
            $frac = max(0.0, min(1.0, (float)$value / (float)$max));
            $key = (string) (int)floor($frac * $m['steps'] + 0.5);
        }elseif(isset($b['state'])){
            $key = $vars[$b['state']] ?? 'default';
        }
        $path = $key === 'default' ? $b['image'] : ($b['images'][$key] ?? null);
        if(!is_string($path) || !preg_match('~^textures/([a-zA-Z0-9_-][a-zA-Z0-9_.-]*/)*[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$~D', $path)){
            throw new InvalidArgumentException('Текстура ' . $b['id'] . ' / ' . $key);
        }
        return $path;
    }

    /** Заголовок, описание и кнопки собираются заново при каждом показе. */
    public function present(string $id, array $overrides = []) : array{
        ++$this->sequence;
        $this->screen = null;
        $f = $this->contract['screens'][$id] ?? throw new InvalidArgumentException('Экран ' . $id);
        $vars = array_replace($this->vars, $overrides, ['player' => $this->player]);
        foreach($vars as $key => $value){
            if(!is_string($value)) throw new InvalidArgumentException('Передайте строку ' . $key);
        }
        $title = self::fill($f['title'], $vars);
        $marker = '[' . $this->contract['namespace'] . ':';
        if(!str_starts_with($title, $marker . $id . '] ') || substr_count($title, $marker) !== 1){
            throw new InvalidArgumentException('Метка заголовка ' . $id);
        }
        $form = ['type' => 'form', 'title' => $title, 'content' => self::fill($f['body'], $vars), 'buttons' => []];
        foreach($f['buttons'] as $b){
            $form['buttons'][] = ['text' => self::fill($b['text'], $vars),
                'image' => ['type' => 'path', 'data' => self::image($b, $vars)]];
        }
        $this->vars = $vars;
        $this->screen = $id;
        return $form;
    }

    private static function integer(string $s) : int{
        if(!preg_match('/^[+-]?[0-9]+$/D', $s) || abs((float)$s) > 9007199254740991){
            throw new InvalidArgumentException('Ожидается целое число');
        }
        return (int)$s;
    }

    /** Возвращает следующий экран и серверное событие. Отмена и просроченный ответ дают null. */
    public function respond(int $ticket, mixed $index) : ?array{
        $id = $this->screen;
        if($ticket !== $this->sequence || $id === null) return null;
        $this->screen = null;
        ++$this->sequence;
        $buttons = $this->contract['screens'][$id]['buttons'];
        if(!is_int($index) || $index < 0 || !isset($buttons[$index])) return null;
        $b = $buttons[$index];
        $a = explode(':', $b['action']);
        $key = $a[1] ?? '';
        $result = ['screen' => $id, 'button' => $b['id'], 'event' => null];
        if($a === ['close']) return null;
        if($a === ['refresh']) return $result;
        if(count($a) === 2 && $a[0] === 'open' && isset($this->contract['screens'][$key])){
            $result['screen'] = $key;
        }elseif(count($a) === 2 && $a[0] === 'event' && preg_match('/^[a-z0-9_-]+$/D', $key)){
            $result['event'] = $key;
        }elseif($key === 'player' || !preg_match('/^[a-z][a-z0-9_]*$/D', $key)){
            throw new InvalidArgumentException('Недопустимая переменная ' . $key);
        }elseif(count($a) === 2 && $a[0] === 'toggle'){
            $this->vars[$key] = match(self::need($this->vars,$key)){
                '1' => '0', '0' => '1', default => throw new InvalidArgumentException('Переключатель ' . $key)
            };
        }elseif(count($a) === 3 && $a[0] === 'set' && preg_match('/^[a-z0-9_-]+$/D', $a[2])){
            $this->vars[$key] = $a[2];
        }elseif(count($a) === 5 && $a[0] === 'inc'){
            [$delta, $min, $max] = array_map(self::integer(...), array_slice($a, 2));
            if($min > $max) throw new InvalidArgumentException('Границы ' . $key);
            $n = self::integer(self::need($this->vars,$key)) + $delta;
            if(abs($n)>9007199254740991) throw new InvalidArgumentException('Переполнение ' . $key);
            $this->vars[$key] = (string)max($min, min($max, $n));
        }else{
            throw new InvalidArgumentException('Действие ' . $b['action']);
        }
        return $result;
    }
}

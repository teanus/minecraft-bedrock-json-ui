<?php
declare(strict_types=1);
use UIX\Session;
require_once __DIR__ . '/src/UIX/Session.php';
function check(bool $ok) : void{
    if(!$ok) throw new RuntimeException('Ошибка проверки UIX');
}
function rejects(Closure $fn) : void{
    try{ $fn(); }catch(InvalidArgumentException){ return; }
    throw new RuntimeException('Принято ошибочное значение');
}
$buttons = [];
foreach(['refresh','set:status:on','toggle:flag','inc:xp:2:0:4','event:use','open:next','close','inc:xp:-3:0:4'] as $i => $a){
    $buttons[] = ['id' => 'b'.$i,'action' => $a, 'text' => '{xp}', 'image' => 'textures/demo/base'];
}
$buttons[0] += ['meter' => ['value'=>'xp','max'=>'cap','steps'=>2],
    'images' => ['textures/demo/p0','textures/demo/p1','textures/demo/p2']];
$buttons[1] += ['state'=>'status','images'=>['on'=>'textures/demo/enabled']];
$screen = ['title'=>'[test:main] {player}','body'=>'{literal}', 'buttons'=>$buttons];
$c = ['format'=>1,'namespace'=>'test','entry'=>'main','defaults'=>['xp'=>'0','cap'=>'4','flag'=>'0','literal'=>'{xp}\$1'],
    'screens'=>['main'=>$screen,'next'=>array_replace($screen,['title'=>'[test:next] Next'])]];
$s = new Session($c,'Тест');
$render = fn(array $override = []) => $s->present('main',$override);
$f = $render(['player'=>'Other']);
check($f['title']==='[test:main] Тест' && $f['content']==='{xp}\$1' && $f['buttons'][1]['image']['data']==='textures/demo/base');
foreach([['-1',0],['0',0],['1',1],['2',1],['4',2],['6',2]] as [$value,$step]){
    check($render(['xp'=>$value])['buttons'][0]['image']['data']==='textures/demo/p'.$step);
}
foreach([['cap'=>'0'],['status'=>'oops'],['literal'=>'bad','xp'=>'NaN']] as $overrides) rejects(fn()=>$render($overrides));
rejects(fn()=>(new Session($c,'[test:evil]'))->present('main'));
unset($c['defaults']['literal']);
rejects(fn()=>(new Session($c,'ok'))->present('main'));
$render(['status'=>'default','xp'=>'3']);
$ticket = $s->ticket(); $render();
check($s->respond($ticket, 1)===null);
$next = $s->ticket();
check($s->respond($next, 1)['button']==='b1' && $s->respond($next, 1)===null);
check($render()['buttons'][1]['image']['data']==='textures/demo/enabled');
foreach([null,1.25,'3',-1,99] as $cancel){
    $render(); $ticket = $s->ticket();
    check($s->respond($ticket,$cancel)===null && $s->respond($ticket,3)===null);
}
$choose = function(int $i)use($render,$s){$render();return $s->respond($s->ticket(),$i);};
$choose(2); $choose(3);
check($s->values()['flag']==='1' && $s->values()['xp']==='4');
$choose(7); $choose(7);
check($s->values()['xp']==='0' && $choose(4)['event']==='use' && $choose(5)['screen']==='next' && $choose(6)===null);
echo "UIX PHP • OK\n";

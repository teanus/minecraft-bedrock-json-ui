<?php
declare(strict_types=1);
use UIX\Session;

require __DIR__ . '/src/UIX/Session.php';
require __DIR__ . '/test.php';
if(!extension_loaded('phar') || (bool)ini_get('phar.readonly')){
    throw new RuntimeException('Запустите php -d phar.readonly=0 source/build.php');
}
$deploy = dirname(__DIR__) . '/deploy';
$src = $deploy . '/plugin_data/UIX/contract.json';
new Session(json_decode(file_get_contents($src), true, 128, JSON_THROW_ON_ERROR), 'Test');
if(!is_dir($deploy . '/plugins')) mkdir($deploy . '/plugins', 0755, true);
$phar = new Phar($deploy . '/plugins/UIX.phar');
$phar->startBuffering();
$phar->setStub("<?php __HALT_COMPILER();");
$phar->setSignatureAlgorithm(Phar::SHA256);
foreach(['plugin.yml', 'src/UIX/Main.php', 'src/UIX/Window.php','src/UIX/Session.php'] as $path){
    $phar->addFile(__DIR__ . '/' . $path, $path);
}
$phar->addFile($src, 'resources/contract.json');
$phar->stopBuffering();
if($phar['resources/contract.json']->getContent() !== file_get_contents($src)) throw new RuntimeException('Проверка PHAR');
echo "UIX.phar • OK\n";

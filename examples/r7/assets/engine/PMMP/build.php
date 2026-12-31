<?php
declare(strict_types=1);

use RubySeven\Catalog;

require_once __DIR__ . '/src/RubySeven/Catalog.php';

if(!extension_loaded('phar') || (bool) ini_get('phar.readonly')){
    fwrite(STDERR, "Нужен PHP CLI с Phar. Запуск: php -d phar.readonly=0 build.php\n");
    exit(1);
}

$shared = dirname(__DIR__) . '/screens.json';
$local = __DIR__ . '/resources/screens.json';
$source = is_file($shared) ? $shared : $local;
$screens = Catalog::load($source);
if($source !== $local && !copy($source, $local)){
    throw new RuntimeException("Не удалось обновить $local");
}

$target = __DIR__ . '/R7Demo.phar';
$phar = new Phar($target);
$phar->startBuffering();
$phar->setStub("<?php __HALT_COMPILER();");
$phar->setSignatureAlgorithm(Phar::SHA256);
foreach(['plugin.yml', 'resources/screens.json', 'src/RubySeven/Catalog.php', 'src/RubySeven/Main.php',
         'src/RubySeven/Menu.php', 'src/RubySeven/Profile.php', 'src/RubySeven/ProfileStore.php',
         'src/RubySeven/SimpleForm.php'] as $file){
    $phar->addFile(__DIR__ . '/' . $file, $file);
}
$phar->stopBuffering();
if($phar['resources/screens.json']->getContent() !== file_get_contents($source)){
    throw new RuntimeException('Содержимое архива отличается от исходного файла');
}
echo $target . ' — экранов ' . count($screens) . PHP_EOL;

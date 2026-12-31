<?php
declare(strict_types=1);

namespace RubySeven;

use SQLite3;
use RuntimeException;

/** Профиль и бухгалтерия меняются одной записью. Конфликт обновлений оставляет текущую запись в базе. */
final class ProfileStore{
    private SQLite3 $db;

    public function __construct(string $path){
        $db = $this->db = new SQLite3($path);
        $db->enableExceptions(true);
        $db->exec('PRAGMA journal_mode = WAL');
        $db->exec('CREATE TABLE IF NOT EXISTS profiles(uuid TEXT PRIMARY KEY, payload TEXT NOT NULL)');
    }

    public function load(string $uuid) : ?array{
        $stmt = $this->db->prepare('SELECT payload FROM profiles WHERE uuid = :id');
        $stmt->bindValue(':id', $uuid, SQLITE3_TEXT);
        $row = $stmt->execute()->fetchArray(SQLITE3_NUM);
        if($row === false){
            return null;
        }
        $data = json_decode($row[0], true, 32, JSON_THROW_ON_ERROR);
        if(!is_array($data)){
            throw new RuntimeException('Неверный формат сохранённого профиля R7');
        }
        return $data;
    }

    public function save(string $uuid, ?array $old, array $new) : void{
        $stmt = $this->db->prepare($old === null
            ? 'INSERT INTO profiles(uuid, payload) VALUES(:id, :payload)'
            : 'UPDATE profiles SET payload = :payload WHERE uuid = :id AND payload = :old');
        $stmt->bindValue(':id', $uuid, SQLITE3_TEXT);
        $stmt->bindValue(':payload', json_encode($new, JSON_THROW_ON_ERROR), SQLITE3_TEXT);
        if($old !== null){
            $stmt->bindValue(':old', json_encode($old, JSON_THROW_ON_ERROR), SQLITE3_TEXT);
        }
        $stmt->execute()->finalize();
        if($this->db->changes() !== 1){
            throw new RuntimeException('Профиль R7 уже изменился');
        }
    }

    public function close() : void{
        $this->db->close();
    }
}

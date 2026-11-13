<?php
// The data access layer's parent class: one shared PDO connection, three query helpers and generic CRUD.
// Every value travels as a placeholder; column names come only from the child's $writable list.
require_once __DIR__ . '/../../config/config.php';

class BaseDao
{
    private static ?PDO $pdo = null;

    public function __construct(protected string $table, protected array $writable) {}

    protected static function db(): PDO
    {
        return self::$pdo ??= new PDO(Config::dsn(), Config::get('DB_USER'), Config::get('DB_PASSWORD'), [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
    }

    /** SELECT returning every row (an empty array when nothing matches). */
    protected function rows(string $sql, array $params = []): array
    {
        $stmt = self::db()->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    /** SELECT returning one row, or null instead of PDO's false. */
    protected function row(string $sql, array $params = []): ?array
    {
        $stmt = self::db()->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetch() ?: null;
    }

    /** INSERT, UPDATE or DELETE: returns how many rows changed. */
    protected function run(string $sql, array $params = []): int
    {
        $stmt = self::db()->prepare($sql);
        $stmt->execute($params);
        return $stmt->rowCount();
    }

    public function findAll(): array
    {
        return $this->rows("SELECT * FROM {$this->table} ORDER BY id");
    }

    public function findById(int $id): ?array
    {
        return $this->row("SELECT * FROM {$this->table} WHERE id = :id", ['id' => $id]);
    }

    /** Inserts the writable columns of $data and returns the new id. */
    public function insert(array $data): int
    {
        $data = $this->onlyWritable($data);
        $cols = array_keys($data);
        $this->run("INSERT INTO {$this->table} (" . implode(', ', $cols) . ') VALUES (:' . implode(', :', $cols) . ')', $data);
        return (int) self::db()->lastInsertId();   // PDO gives a string
    }

    public function update(int $id, array $data): int
    {
        $data = $this->onlyWritable($data);
        if (!$data) {
            return 0;
        }
        $set = implode(', ', array_map(fn($c) => "$c = :$c", array_keys($data)));
        return $this->run("UPDATE {$this->table} SET $set WHERE id = :id", $data + ['id' => $id]);
    }

    public function delete(int $id): int
    {
        return $this->run("DELETE FROM {$this->table} WHERE id = :id", ['id' => $id]);
    }

    /** Runs $work inside one transaction: everything is saved, or (on any exception) nothing is. */
    public function transaction(callable $work): mixed
    {
        self::db()->beginTransaction();
        try {
            $result = $work();
            self::db()->commit();
            return $result;
        } catch (Throwable $e) {
            self::db()->rollBack();
            throw $e;
        }
    }

    private function onlyWritable(array $data): array
    {
        return array_intersect_key($data, array_flip($this->writable));
    }
}

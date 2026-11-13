<?php
// Checks one value at a time. Each method returns the clean value or throws BadInput with a readable message.
require_once __DIR__ . '/exceptions.php';

final class Validator
{
    public static function text(array $data, string $field, int $min, int $max): string
    {
        $value = trim((string) ($data[$field] ?? ''));
        if ($value === '') {
            throw new BadInput("$field is required");
        }
        if (mb_strlen($value) < $min || mb_strlen($value) > $max) {
            throw new BadInput("$field must be $min to $max characters");
        }
        return $value;
    }

    public static function id(mixed $value, string $field): int
    {
        $id = filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        if ($id === false) {
            throw new BadInput("$field must be a whole number of at least 1");
        }
        return $id;
    }

    public static function email(array $data, string $field): string
    {
        $value = strtolower(trim((string) ($data[$field] ?? '')));
        if (filter_var($value, FILTER_VALIDATE_EMAIL) === false) {
            throw new BadInput("$field must be a valid email address");
        }
        return $value;
    }
}

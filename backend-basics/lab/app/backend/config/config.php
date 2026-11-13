<?php
// Database settings come from environment variables (lab.sh sets them), so no password is written in the code.
// The defaults only make a typo obvious; they are not a working login.
final class Config
{
    public static function get(string $name, string $default = ''): string
    {
        $value = getenv($name);
        return $value === false || $value === '' ? $default : $value;
    }

    public static function dsn(): string
    {
        return 'mysql:host=' . self::get('DB_HOST', '127.0.0.1') . ';dbname=' . self::get('DB_NAME', 'shelfie') . ';charset=utf8mb4';
    }
}

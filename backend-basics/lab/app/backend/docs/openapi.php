<?php
// Week 6: generates the OpenAPI document from the attributes in spec.php and paths/, and prints it as JSON.
// Open http://127.0.0.1:8250/backend/docs/openapi.php for the raw document; index.html draws it with Swagger UI.
require __DIR__ . '/../vendor/autoload.php';

$files = [__DIR__ . '/spec.php', ...glob(__DIR__ . '/paths/*.php')];
foreach ($files as $file) {
    require_once $file;   // swagger-php reads attributes by reflection, so the classes must be loaded
}
header('Content-Type: application/json');
echo (new OpenApi\Generator())->generate($files)->toJson();

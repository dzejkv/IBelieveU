<?php
// Week 6: are the routes and the OpenAPI document still telling the same story?
// Lists every route that is not documented and every documented operation that has no route.
// Run: ./backend-basics/lab/lab.sh php backend/scripts/check-docs.php
$routes = [];
foreach (glob(__DIR__ . '/../rest/routes/*.php') as $file) {
    preg_match_all("/Flight::route\('([A-Z]+) ([^']+)'/", file_get_contents($file), $found, PREG_SET_ORDER);
    foreach ($found as [, $method, $path]) {
        $routes[] = $method . ' ' . preg_replace('/@(\w+)(:[^\/]+)?/', '{$1}', $path);   // @id:[0-9]+ -> {id}
    }
}

ob_start();
require __DIR__ . '/../docs/openapi.php';
$spec = json_decode(ob_get_clean(), true);
$documented = [];
foreach ($spec['paths'] as $path => $operations) {
    foreach (array_keys($operations) as $method) {
        $documented[] = strtoupper($method) . ' ' . $path;
    }
}

$undocumented = array_diff($routes, $documented);
$noRoute = array_diff($documented, $routes);
echo count($routes), " routes, ", count($documented), " documented operations\n";
echo 'Not documented: ', $undocumented ? implode(', ', $undocumented) : 'none', "\n";
echo 'Documented, no route: ', $noRoute ? implode(', ', $noRoute) : 'none', "\n";
exit($undocumented || $noRoute ? 1 : 0);

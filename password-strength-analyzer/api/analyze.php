<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

function respond(int $status, array $body): void {
    http_response_code($status);
    echo json_encode($body, JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['error' => 'Use POST to submit an analysis request.']);
}

$raw = file_get_contents('php://input');
$data = json_decode($raw ?: '', true);
if (!is_array($data)) {
    respond(400, ['error' => 'Invalid request data.']);
}

$password = $data['password'] ?? null;
$methods = $data['methods'] ?? [];
$personal = $data['personal'] ?? [];
$allowed = ['general', 'dictionary', 'personal'];

if (!is_string($password) || $password === '') {
    respond(400, ['error' => 'Enter a password to analyze.']);
}
if ((function_exists('mb_strlen') ? mb_strlen($password, 'UTF-8') : strlen($password)) > 1024) {
    respond(400, ['error' => 'Password is too long for analysis (maximum 1024 characters).']);
}
if (!is_array($methods) || count($methods) < 1) {
    respond(400, ['error' => 'Select at least one valid analysis method.']);
}
foreach ($methods as $method) {
    if (!is_string($method) || !in_array($method, $allowed, true)) {
        respond(400, ['error' => 'Select at least one valid analysis method.']);
    }
}
$methods = array_values(array_unique($methods));
if (!in_array('personal', $methods, true) || !is_array($personal)) {
    $personal = [];
}

// Python runs separately in CMD. PHP forwards the request to that local service.
$payload = json_encode(
    ['password' => $password, 'methods' => $methods, 'personal' => $personal],
    JSON_INVALID_UTF8_SUBSTITUTE
);
if ($payload === false) {
    respond(400, ['error' => 'Could not encode analysis request.']);
}

$context = stream_context_create([
    'http' => [
        'method' => 'POST',
        'header' => "Content-Type: application/json\r\nAccept: application/json\r\n",
        'content' => $payload,
        'timeout' => 30,
        'ignore_errors' => true
    ]
]);
$response = @file_get_contents('http://127.0.0.1:8765/analyze', false, $context);

if ($response === false) {
    respond(503, [
        'error' => 'Python engine is not running. Open CMD in the project folder and run: python backend\\server.py'
    ]);
}

$status = 200;
if (isset($http_response_header) && preg_match('/\s([0-9]{3})\s/', $http_response_header[0], $matches)) {
    $status = (int)$matches[1];
}
$result = json_decode($response, true);
if (!is_array($result)) {
    respond(502, ['error' => 'Python engine returned an invalid response. Check the Python CMD window.']);
}
respond($status, $result);

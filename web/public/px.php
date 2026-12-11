<?php
// JDAC — backup route to the API for phones whose network blocks *.workers.dev (seen on some Indian mobile networks).
// Only forwards /api/... to the JDAC API server; nothing is stored here.
$o = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';
if (in_array($o, ['https://localhost', 'capacitor://localhost', 'http://localhost'], true)) { header('Access-Control-Allow-Origin: ' . $o); header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Jdac-Auth'); header('Access-Control-Allow-Methods: GET, POST, PATCH, PUT, DELETE, OPTIONS'); header('Access-Control-Expose-Headers: X-Via'); }
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
$p = isset($_GET['p']) ? $_GET['p'] : '';
if (!preg_match('#^/api/[A-Za-z0-9_\-/.%?=&:,+@]*$#', $p) || strpos($p, '..') !== false) { http_response_code(400); header('Content-Type: application/json'); echo '{"error":"Bad path"}'; exit; }
$m = $_SERVER['REQUEST_METHOD'];
if (!in_array($m, ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'], true)) { http_response_code(405); exit; }
$h = ['Accept: application/json', 'X-Via: jdac-px'];
$ct = isset($_SERVER['CONTENT_TYPE']) ? $_SERVER['CONTENT_TYPE'] : '';
if ($ct !== '') $h[] = 'Content-Type: ' . $ct;
$auth = isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION']) ? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] : '');
if ($auth === '' && isset($_SERVER['HTTP_X_JDAC_AUTH'])) $auth = $_SERVER['HTTP_X_JDAC_AUTH'];
if ($auth !== '') $h[] = 'Authorization: ' . $auth;
if (isset($_SERVER['HTTP_USER_AGENT'])) $h[] = 'User-Agent: ' . substr($_SERVER['HTTP_USER_AGENT'], 0, 200);
$c = curl_init('https://jdac-tracker-api.jdaclogistics.workers.dev' . $p);
curl_setopt_array($c, [CURLOPT_CUSTOMREQUEST => $m, CURLOPT_HTTPHEADER => $h, CURLOPT_RETURNTRANSFER => true, CURLOPT_HEADER => true, CURLOPT_TIMEOUT => 40, CURLOPT_CONNECTTIMEOUT => 10]);
if ($m !== 'GET') curl_setopt($c, CURLOPT_POSTFIELDS, file_get_contents('php://input'));
$r = curl_exec($c);
if ($r === false) { http_response_code(502); header('Content-Type: application/json'); echo '{"error":"Server not reachable"}'; exit; }
$code = curl_getinfo($c, CURLINFO_HTTP_CODE); $hs = curl_getinfo($c, CURLINFO_HEADER_SIZE); curl_close($c);
http_response_code($code);
foreach (explode("\r\n", substr($r, 0, $hs)) as $line) { if (preg_match('#^(content-type|content-disposition|cache-control):#i', $line)) header($line); }
header('X-Via: jdac-px');
echo substr($r, $hs);

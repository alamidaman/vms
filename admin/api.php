<?php
declare(strict_types=1);
require_once __DIR__ . '/app/bootstrap.php';
header('Content-Type: application/json; charset=utf-8');
function out(array $data, int $status=200): never { http_response_code($status); echo json_encode($data, JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES); exit; }
function gas_request(string $url, array $params, ?array $post=null): array {
    if (!function_exists('curl_init')) out(['success'=>false,'message'=>'PHP cURL extension tidak diaktifkan pada hosting.'],500);
    if ($post===null) { $params['callback'] = 'ppaiServerCallback'; $url .= (str_contains($url,'?')?'&':'?').http_build_query($params); }
    $ch=curl_init($url); curl_setopt_array($ch,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_FOLLOWLOCATION=>true,CURLOPT_MAXREDIRS=>5,CURLOPT_CONNECTTIMEOUT=>15,CURLOPT_TIMEOUT=>45,CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_HTTPHEADER=>['Accept: application/json, text/javascript, */*']]);
    if($post!==null){curl_setopt($ch,CURLOPT_POST,true);curl_setopt($ch,CURLOPT_HTTPHEADER,['Content-Type: text/plain;charset=utf-8','Accept: application/json']);curl_setopt($ch,CURLOPT_POSTFIELDS,json_encode($post,JSON_UNESCAPED_UNICODE));}
    $body=curl_exec($ch);$error=curl_error($ch);$code=(int)curl_getinfo($ch,CURLINFO_HTTP_CODE);curl_close($ch);
    if($body===false) out(['success'=>false,'message'=>'Sambungan Google Apps Script gagal: '.$error],502);
    $body=trim($body);$json=$body;
    if(preg_match('/^[\w$.]+\s*\((.*)\)\s*;?$/s',$body,$m))$json=trim($m[1]);
    $decoded=json_decode($json,true);
    if(!is_array($decoded)) out(['success'=>false,'message'=>'Respons Apps Script bukan JSON yang sah. HTTP '.$code,'debug'=>substr(strip_tags($body),0,500)],502);
    return $decoded;
}
$input=json_decode(file_get_contents('php://input'),true) ?: [];
$params=$_SERVER['REQUEST_METHOD']==='POST'?$input:$_GET;
$action=(string)($params['action']??'');$task=(string)($params['task']??'');
if($action==='login'){
    $username=trim((string)($params['username']??''));$password=(string)($params['password']??'');
    if($username===''||$password==='')out(['success'=>false,'message'=>'Sila masukkan username dan kata laluan.'],422);
    $result=gas_request(GAS_LOGIN_API,[],['action'=>'login','username'=>$username,'password'=>$password]);
    if(empty($result['success'])||empty($result['token']))out(['success'=>false,'message'=>$result['message']??'Login gagal.'],401);
    session_regenerate_id(true);$_SESSION['gas_token']=$result['token'];$_SESSION['user']=$result['user']??['username'=>$username,'name'=>$username];$_SESSION['LAST_ACTIVITY']=time();
    out(['success'=>true,'user'=>$_SESSION['user']]);
}
if($action==='api'&&$task==='me'){
    if(!is_logged_in())out(['success'=>false,'message'=>'Sesi tidak sah.'],401);
    $check=gas_request(GAS_LOGIN_API,['action'=>'api','task'=>'me','token'=>$_SESSION['gas_token']]);
    if(empty($check['success'])||empty($check['user'])){$_SESSION=[];session_destroy();out(['success'=>false,'message'=>'Sesi Google Apps Script telah tamat.'],401);}
    $_SESSION['user']=$check['user'];out($check);
}
if(!is_logged_in())out(['success'=>false,'message'=>'Sila log masuk semula.'],401);
if($action==='api'&&$task==='logout'){
    try{gas_request(GAS_LOGIN_API,['action'=>'api','task'=>'logout','token'=>$_SESSION['gas_token']]);}catch(Throwable $e){}
    $_SESSION=[];session_destroy();out(['success'=>true,'message'=>'Log keluar berjaya.']);
}
$token=$_SESSION['gas_token'];unset($params['token'],$params['callback']);$params['token']=$token;
$endpoint=match($action){'residentApi','emailLog','getSettings','updateSettings'=>GAS_DATA_API,default=>GAS_VMS_API};
$result=gas_request($endpoint,$params);
if(isset($result['success'])&&$result['success']===false&&preg_match('/token|session|sesi|login/i',(string)($result['message']??''))){$_SESSION=[];session_destroy();out(['success'=>false,'message'=>$result['message']],401);}
out($result);

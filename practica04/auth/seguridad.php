<?php
/**
 * MecaGest · Funciones de seguridad del login (sin base de datos).
 *
 * - Sesión propia (nombre y ruta de cookie exclusivos de esta práctica).
 * - Cookie HttpOnly + SameSite=Strict y modo estricto de sesión.
 * - Token CSRF en el formulario.
 * - Contraseñas verificadas con password_verify (hash bcrypt).
 * - Bloqueo temporal por IP después de varios intentos fallidos.
 * - Cierre automático de sesión por inactividad.
 */

declare(strict_types=1);

const SESION_NOMBRE   = 'SESION_250007';
const SESION_INACTIVA = 900;  // 15 minutos sin actividad
const MAX_INTENTOS    = 5;    // intentos fallidos permitidos
const TIEMPO_BLOQUEO  = 900;  // 15 minutos de bloqueo

define('DIR_DATOS', __DIR__ . DIRECTORY_SEPARATOR . 'datos');

/** Carpeta de la aplicación en la URL, p. ej. "/practica04_250007/". */
function ruta_app(): string
{
    $dir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/'));
    return rtrim($dir, '/') . '/';
}

/** Crea la carpeta privada de datos (sesiones e intentos) si no existe. */
function preparar_datos(): void
{
    $sesiones = DIR_DATOS . DIRECTORY_SEPARATOR . 'sesiones';
    if (!is_dir($sesiones)) {
        mkdir($sesiones, 0700, true);
    }
}

/** Cabeceras de seguridad comunes a todas las páginas. */
function cabeceras_seguridad(): void
{
    header('X-Frame-Options: DENY');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: same-origin');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
}

/** Inicia la sesión con parámetros seguros y aplica el tiempo de inactividad. */
function iniciar_sesion(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    preparar_datos();

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.use_trans_sid', '0');
    ini_set('session.gc_maxlifetime', (string) SESION_INACTIVA);

    // Sesiones guardadas aparte para no mezclarse con otros proyectos de XAMPP.
    session_save_path(DIR_DATOS . DIRECTORY_SEPARATOR . 'sesiones');
    session_name(SESION_NOMBRE);
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => ruta_app(),
        'secure'   => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_start();

    if (!empty($_SESSION['usuario'])) {
        $inactiva  = time() - (int) ($_SESSION['ultimo_acceso'] ?? 0) > SESION_INACTIVA;
        $otroAgente = !hash_equals((string) ($_SESSION['agente'] ?? ''), huella_agente());

        if ($inactiva || $otroAgente) {
            cerrar_sesion();
            session_id(session_create_id());
            session_start();
            $_SESSION['aviso'] = 'expirada';
            return;
        }
        $_SESSION['ultimo_acceso'] = time();
    }
}

/** Huella del navegador para detectar el robo de la cookie de sesión. */
function huella_agente(): string
{
    return hash('sha256', $_SERVER['HTTP_USER_AGENT'] ?? '');
}

function usuario_autenticado(): bool
{
    return !empty($_SESSION['usuario']);
}

/** Destruye por completo la sesión actual y su cookie. */
function cerrar_sesion(): void
{
    $_SESSION = [];
    $p = session_get_cookie_params();
    setcookie(session_name(), '', [
        'expires'  => time() - 42000,
        'path'     => $p['path'],
        'secure'   => $p['secure'],
        'httponly' => $p['httponly'],
        'samesite' => $p['samesite'],
    ]);
    session_destroy();
}

/* ---------------------------- Token CSRF ---------------------------- */

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function csrf_valido(?string $token): bool
{
    return is_string($token)
        && !empty($_SESSION['csrf'])
        && hash_equals($_SESSION['csrf'], $token);
}

/* ------------------------ Verificar usuario ------------------------- */

function verificar_credenciales(string $usuario, string $clave): bool
{
    $usuarios = require __DIR__ . DIRECTORY_SEPARATOR . 'usuarios.php';

    // Si el usuario no existe se verifica contra un hash falso para que la
    // respuesta tarde lo mismo y no revele qué usuarios existen.
    $hash = $usuarios[$usuario] ?? '$2y$12$8LNXG8dMa4d4oVwD/D48cO18d3WP2TajJ/QgGQfMikPCr44s3v0US';
    $ok   = password_verify($clave, $hash);

    return $ok && array_key_exists($usuario, $usuarios);
}

/* -------------------- Bloqueo por intentos fallidos ------------------ */

/** Lee y modifica el registro de intentos de forma segura (con bloqueo de archivo). */
function con_intentos(callable $fn)
{
    preparar_datos();
    $archivo = DIR_DATOS . DIRECTORY_SEPARATOR . 'intentos.json';
    $fp = fopen($archivo, 'c+');
    if ($fp === false) {
        return $fn([])[1];
    }
    flock($fp, LOCK_EX);
    $datos = json_decode((string) stream_get_contents($fp), true);
    $datos = is_array($datos) ? $datos : [];

    // Limpia registros viejos.
    $ahora = time();
    foreach ($datos as $k => $r) {
        if (($r['hasta'] ?? 0) < $ahora && ($r['ultimo'] ?? 0) < $ahora - TIEMPO_BLOQUEO) {
            unset($datos[$k]);
        }
    }

    [$datos, $resultado] = $fn($datos);

    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($datos));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);

    return $resultado;
}

function clave_ip(): string
{
    return hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'desconocida');
}

/** Segundos que faltan para desbloquear (0 = no está bloqueado). */
function segundos_bloqueo(): int
{
    $ip = clave_ip();
    return con_intentos(static function (array $d) use ($ip) {
        return [$d, max(0, (int) ($d[$ip]['hasta'] ?? 0) - time())];
    });
}

/** Registra un intento fallido y devuelve cuántos intentos quedan. */
function registrar_fallo(): int
{
    $ip = clave_ip();
    return con_intentos(static function (array $d) use ($ip) {
        $r = $d[$ip] ?? ['fallos' => 0, 'hasta' => 0];
        $r['fallos']++;
        $r['ultimo'] = time();
        if ($r['fallos'] >= MAX_INTENTOS) {
            $r['hasta']  = time() + TIEMPO_BLOQUEO;
            $r['fallos'] = 0;
        }
        $d[$ip] = $r;
        return [$d, $r['hasta'] > time() ? 0 : MAX_INTENTOS - $r['fallos']];
    });
}

function limpiar_intentos(): void
{
    $ip = clave_ip();
    con_intentos(static function (array $d) use ($ip) {
        unset($d[$ip]);
        return [$d, null];
    });
}

/** Escapa texto para mostrarlo en HTML. */
function e(string $texto): string
{
    return htmlspecialchars($texto, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

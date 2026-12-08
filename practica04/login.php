<?php
/**
 * MecaGest · Inicio de sesión
 * Valida usuario y contraseña contra auth/usuarios.php (sin base de datos)
 * y da acceso a registrohorarios.html.
 */

declare(strict_types=1);

require __DIR__ . '/auth/seguridad.php';

iniciar_sesion();
cabeceras_seguridad();
header("Content-Security-Policy: default-src 'self'; "
    . "style-src 'self' https://fonts.googleapis.com https://cdn.jsdelivr.net; "
    . "font-src https://fonts.gstatic.com https://cdn.jsdelivr.net; "
    . "img-src 'self' data:; script-src 'self'; form-action 'self'; "
    . "frame-ancestors 'none'; base-uri 'self'");

// Si ya inició sesión, pasa directo al sistema.
if (usuario_autenticado()) {
    header('Location: ' . ruta_app() . 'registrohorarios.html');
    exit;
}

$error   = '';
$aviso   = '';
$usuario = '';

if (($_SESSION['aviso'] ?? '') === 'expirada') {
    $aviso = 'Tu sesión expiró por inactividad. Vuelve a iniciar sesión.';
    unset($_SESSION['aviso']);
} elseif (($_GET['salida'] ?? '') === '1') {
    $aviso = 'Cerraste sesión correctamente.';
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $usuario = trim((string) ($_POST['usuario'] ?? ''));
    $clave   = (string) ($_POST['clave'] ?? '');
    $espera  = segundos_bloqueo();

    if (!csrf_valido($_POST['csrf'] ?? null)) {
        $error = 'La solicitud no es válida. Recarga la página e inténtalo de nuevo.';
    } elseif ($espera > 0) {
        $error = 'Demasiados intentos fallidos. Intenta de nuevo en '
            . (int) ceil($espera / 60) . ' minuto(s).';
    } elseif ($usuario === '' || $clave === '') {
        $error = 'Escribe tu usuario y tu contraseña.';
    } elseif (strlen($usuario) <= 50 && strlen($clave) <= 200
        && verificar_credenciales($usuario, $clave)) {
        limpiar_intentos();
        session_regenerate_id(true);
        $_SESSION['usuario']       = $usuario;
        $_SESSION['agente']        = huella_agente();
        $_SESSION['ultimo_acceso'] = time();
        unset($_SESSION['csrf']);
        header('Location: ' . ruta_app() . 'registrohorarios.html');
        exit;
    } else {
        $restantes = registrar_fallo();
        $error = $restantes > 0
            ? "Usuario o contraseña incorrectos. Te quedan {$restantes} intento(s)."
            : 'Demasiados intentos fallidos. El acceso se bloqueó por '
              . (TIEMPO_BLOQUEO / 60) . ' minutos.';
    }
}

$token = csrf_token();
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">
    <title>MecaGest | Iniciar sesión</title>

    <!-- Tipografía Inter -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <!-- Iconos Remix Icon -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/remixicon@4.3.0/fonts/remixicon.css">
    <!-- Estilos del proyecto + estilos del login -->
    <link rel="stylesheet" href="style/styles.css">
    <link rel="stylesheet" href="style/login.css">
    <script src="js/login.js" defer></script>
</head>
<body class="login-page">

<main class="login">
    <!-- Panel de marca (mismo degradado que el encabezado del sistema) -->
    <aside class="login__brand">
        <p class="brand"><i class="ri-settings-4-line" aria-hidden="true"></i> MecaGest</p>
        <h1>Bienvenido al sistema</h1>
        <p class="login__lead">
            Inicia sesión para acceder al registro de usuarios, próximas citas,
            configuración y salidas de almacén.
        </p>
        <ul class="login__list">
            <li><i class="ri-user-add-line" aria-hidden="true"></i> Registro de usuarios</li>
            <li><i class="ri-calendar-check-line" aria-hidden="true"></i> Próximas citas</li>
            <li><i class="ri-settings-3-line" aria-hidden="true"></i> Configuración</li>
            <li><i class="ri-tools-line" aria-hidden="true"></i> Salidas de almacén</li>
        </ul>
    </aside>

    <!-- Formulario -->
    <section class="login__card" aria-labelledby="tituloLogin">
        <span class="eyebrow">Acceso seguro</span>
        <h2 id="tituloLogin" class="login__title">Iniciar sesión</h2>
        <p class="login__sub">Escribe tus credenciales para continuar.</p>

        <?php if ($aviso !== ''): ?>
            <p class="login__alert login__alert--ok" role="status">
                <i class="ri-checkbox-circle-line" aria-hidden="true"></i> <?= e($aviso) ?>
            </p>
        <?php endif; ?>

        <?php if ($error !== ''): ?>
            <p class="login__alert" role="alert">
                <i class="ri-error-warning-line" aria-hidden="true"></i> <?= e($error) ?>
            </p>
        <?php endif; ?>

        <form class="login__form" action="login.php" method="post" autocomplete="on">
            <input type="hidden" name="csrf" value="<?= e($token) ?>">

            <div class="field<?= $error !== '' ? ' is-invalid' : '' ?>">
                <label for="usuario">Usuario</label>
                <div class="control">
                    <i class="ri-user-line" aria-hidden="true"></i>
                    <input type="text" id="usuario" name="usuario" maxlength="50"
                           autocomplete="username" required autofocus
                           placeholder="Tu usuario" value="<?= e($usuario) ?>">
                </div>
            </div>

            <div class="field<?= $error !== '' ? ' is-invalid' : '' ?>">
                <label for="clave">Contraseña</label>
                <div class="control">
                    <i class="ri-lock-2-line" aria-hidden="true"></i>
                    <input type="password" id="clave" name="clave" maxlength="200"
                           autocomplete="current-password" required
                           placeholder="Tu contraseña">
                    <button type="button" class="login__eye" id="verClave"
                            aria-label="Mostrar contraseña" aria-pressed="false">
                        <i class="ri-eye-line" aria-hidden="true"></i>
                    </button>
                </div>
            </div>

            <button type="submit" class="btn btn--primary login__submit">
                <i class="ri-login-box-line" aria-hidden="true"></i> Entrar
            </button>
        </form>

        <p class="login__note">
            <i class="ri-shield-check-line" aria-hidden="true"></i>
            Por seguridad, la sesión se cierra tras 15 minutos de inactividad.
        </p>
    </section>
</main>

<footer class="site-footer">MecaGest · Jimena García Ramírez · 250007</footer>

</body>
</html>

<?php
/**
 * MecaGest · Protección de registrohorarios.html
 *
 * El archivo .htaccess envía aquí toda petición a registrohorarios.html.
 * Si hay sesión iniciada se muestra la página; si no, se manda al login.
 */

declare(strict_types=1);

require __DIR__ . '/auth/seguridad.php';

iniciar_sesion();
cabeceras_seguridad();

if (!usuario_autenticado()) {
    header('Location: ' . ruta_app() . 'login.php');
    exit;
}

header('Content-Type: text/html; charset=UTF-8');
readfile(__DIR__ . '/registrohorarios.html');

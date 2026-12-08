<?php
/**
 * MecaGest · Cerrar sesión
 * La cookie es SameSite=Strict, así que otro sitio no puede forzar este cierre.
 */

declare(strict_types=1);

require __DIR__ . '/auth/seguridad.php';

iniciar_sesion();
cerrar_sesion();
cabeceras_seguridad();

header('Location: ' . ruta_app() . 'login.php?salida=1');
exit;

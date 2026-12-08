<?php
/**
 * Usuarios autorizados del sistema (sin base de datos).
 *
 * Las contraseñas NO se guardan en texto plano: solo su hash bcrypt.
 * Para agregar un usuario, genera el hash con:
 *   php -r "echo password_hash('NuevaContraseña', PASSWORD_BCRYPT, ['cost' => 12]);"
 * y agrégalo abajo como 'usuario' => 'hash'.
 *
 * Esta carpeta está bloqueada al navegador por auth/.htaccess.
 */

return [
    'admin' => '$2y$12$9vZYWJz1l5AQ6KcQBlFgyOw2udBWfds8tLnE4UDGz7iKXdN3sNR9K',
];

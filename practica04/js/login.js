/* MecaGest · Login: botón para mostrar u ocultar la contraseña */
(() => {
    const boton = document.getElementById('verClave');
    const campo = document.getElementById('clave');
    if (!boton || !campo) return;

    boton.addEventListener('click', () => {
        const mostrar = campo.type === 'password';
        campo.type = mostrar ? 'text' : 'password';
        boton.setAttribute('aria-pressed', String(mostrar));
        boton.setAttribute('aria-label', mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña');
        boton.querySelector('i').className = mostrar ? 'ri-eye-off-line' : 'ri-eye-line';
        campo.focus();
    });
})();

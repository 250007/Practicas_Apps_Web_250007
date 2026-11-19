/* ==========================================================================
   MecaGest · js/domicilios.js
   Catálogo y autorrelleno de países, estados y códigos postales (5 dígitos).
   ========================================================================== */
(() => {
    'use strict';

    const FALLBACK_CATALOGO = {
        nota: 'Catálogo educativo ilustrativo, NO padrón completo ni verificación oficial de códigos postales; permitir captura manual.',
        paises: [
            'México',
            'Estados Unidos',
            'Canadá',
            'Guatemala',
            'Colombia',
            'España'
        ],
        estadosMexico: [
            'Aguascalientes',
            'Baja California',
            'Baja California Sur',
            'Campeche',
            'Coahuila',
            'Colima',
            'Chiapas',
            'Chihuahua',
            'Ciudad de México',
            'Durango',
            'Guanajuato',
            'Guerrero',
            'Hidalgo',
            'Jalisco',
            'Estado de México',
            'Michoacán',
            'Morelos',
            'Nayarit',
            'Nuevo León',
            'Oaxaca',
            'Puebla',
            'Querétaro',
            'Quintana Roo',
            'San Luis Potosí',
            'Sinaloa',
            'Sonora',
            'Tabasco',
            'Tamaulipas',
            'Tlaxcala',
            'Veracruz',
            'Yucatán',
            'Zacatecas'
        ],
        ejemplosMexico: [
            { estado: 'Puebla', ciudad: 'Xicotepec', cp: '73080', colonia: 'Xicotepec de Juárez Centro' },
            { estado: 'Puebla', ciudad: 'Huauchinango', cp: '73170', colonia: 'Huauchinango Centro' },
            { estado: 'Puebla', ciudad: 'Puebla', cp: '72000', colonia: 'Centro' },
            { estado: 'Puebla', ciudad: 'Tehuacán', cp: '75700', colonia: 'Centro' },
            { estado: 'Puebla', ciudad: 'Zacatlán', cp: '73310', colonia: 'Centro' },
            { estado: 'Puebla', ciudad: 'Chignahuapan', cp: '73300', colonia: 'Centro' },
            { estado: 'Hidalgo', ciudad: 'Tulancingo de Bravo', cp: '43600', colonia: 'Tulancingo Centro' },
            { estado: 'Hidalgo', ciudad: 'Pachuca de Soto', cp: '42000', colonia: 'Centro' },
            { estado: 'Hidalgo', ciudad: 'Tizayuca', cp: '43800', colonia: 'Centro' },
            { estado: 'Hidalgo', ciudad: 'Huejutla de Reyes', cp: '43000', colonia: 'Centro' },
            { estado: 'Ciudad de México', ciudad: 'Cuauhtémoc', cp: '06000', colonia: 'Centro' },
            { estado: 'Ciudad de México', ciudad: 'Coyoacán', cp: '04000', colonia: 'Del Carmen' },
            { estado: 'Ciudad de México', ciudad: 'Miguel Hidalgo', cp: '11560', colonia: 'Polanco' },
            { estado: 'Estado de México', ciudad: 'Toluca', cp: '50000', colonia: 'Centro' },
            { estado: 'Estado de México', ciudad: 'Naucalpan de Juárez', cp: '53000', colonia: 'Centro' },
            { estado: 'Veracruz', ciudad: 'Xalapa', cp: '91000', colonia: 'Centro' },
            { estado: 'Veracruz', ciudad: 'Veracruz', cp: '91700', colonia: 'Centro' },
            { estado: 'Jalisco', ciudad: 'Guadalajara', cp: '44100', colonia: 'Centro' },
            { estado: 'Nuevo León', ciudad: 'Monterrey', cp: '64000', colonia: 'Centro' },
            { estado: 'Querétaro', ciudad: 'Querétaro', cp: '76000', colonia: 'Centro' },
            { estado: 'Yucatán', ciudad: 'Mérida', cp: '97000', colonia: 'Centro' },
            { estado: 'Oaxaca', ciudad: 'Oaxaca de Juárez', cp: '68000', colonia: 'Centro' },
            { estado: 'Guanajuato', ciudad: 'León', cp: '37000', colonia: 'Centro' },
            { estado: 'Tlaxcala', ciudad: 'Tlaxcala', cp: '90000', colonia: 'Centro' },
            { estado: 'Sonora', ciudad: 'Hermosillo', cp: '83000', colonia: 'Centro' },
            { estado: 'Guerrero', ciudad: 'Chilpancingo de los Bravo', cp: '39000', colonia: 'Centro' },
            { estado: 'Aguascalientes', ciudad: 'Aguascalientes', cp: '20000', colonia: 'Centro' },
            { estado: 'Campeche', ciudad: 'Campeche', cp: '24000', colonia: 'Centro' },
            { estado: 'Baja California', ciudad: 'Tijuana', cp: '22000', colonia: 'Centro' },
            { estado: 'Baja California Sur', ciudad: 'La Paz', cp: '23000', colonia: 'Centro' },
            { estado: 'Coahuila', ciudad: 'Saltillo', cp: '25000', colonia: 'Centro' },
            { estado: 'Colima', ciudad: 'Colima', cp: '28000', colonia: 'Centro' },
            { estado: 'Chiapas', ciudad: 'Tuxtla Gutiérrez', cp: '29000', colonia: 'Centro' },
            { estado: 'Chihuahua', ciudad: 'Chihuahua', cp: '31000', colonia: 'Centro' },
            { estado: 'Durango', ciudad: 'Durango', cp: '34000', colonia: 'Centro' },
            { estado: 'Michoacán', ciudad: 'Morelia', cp: '58000', colonia: 'Centro' },
            { estado: 'Morelos', ciudad: 'Cuernavaca', cp: '62000', colonia: 'Centro' },
            { estado: 'Nayarit', ciudad: 'Tepic', cp: '63000', colonia: 'Centro' },
            { estado: 'Quintana Roo', ciudad: 'Chetumal', cp: '77000', colonia: 'Centro' },
            { estado: 'San Luis Potosí', ciudad: 'San Luis Potosí', cp: '78000', colonia: 'Centro' },
            { estado: 'Sinaloa', ciudad: 'Culiacán', cp: '80000', colonia: 'Centro' },
            { estado: 'Tabasco', ciudad: 'Villahermosa', cp: '86000', colonia: 'Centro' },
            { estado: 'Tamaulipas', ciudad: 'Ciudad Victoria', cp: '87000', colonia: 'Centro' },
            { estado: 'Zacatecas', ciudad: 'Zacatecas', cp: '98000', colonia: 'Centro' }
        ]
    };

    window.MECAGEST_DOMICILIOS = window.MECAGEST_DOMICILIOS || FALLBACK_CATALOGO;

    function normalizarTexto(txt) {
        return String(txt || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim()
            .toLowerCase();
    }

    function obtenerCatalogo() {
        return window.MECAGEST_DOMICILIOS || FALLBACK_CATALOGO;
    }

    async function cargarJsonExternoSiDisponible() {
        if (window.location.protocol === 'file:') return;
        try {
            const resp = await fetch('./data/domicilios.json', { cache: 'no-store' });
            if (!resp.ok) return;
            const data = await resp.json();
            if (data && Array.isArray(data.ejemplosMexico)) {
                window.MECAGEST_DOMICILIOS = {
                    ...FALLBACK_CATALOGO,
                    ...data
                };
                document.dispatchEvent(new CustomEvent('mecagest:domicilios-cargados'));
            }
        } catch {
            // Usa catálogo embebido si se abre con file:// o sin data/domicilios.json
        }
    }

    function buscarPorCP(cp) {
        const limpio = String(cp || '').replace(/\D/g, '').trim();
        if (limpio.length !== 5) return null;
        const { ejemplosMexico = [] } = obtenerCatalogo();
        return ejemplosMexico.find((item) => String(item.cp).trim() === limpio) || null;
    }

    function buscarPorEstado(estado) {
        const objetivo = normalizarTexto(estado);
        if (!objetivo) return [];
        const { ejemplosMexico = [] } = obtenerCatalogo();
        return ejemplosMexico.filter((item) => normalizarTexto(item.estado) === objetivo);
    }

    function poblarDatalists() {
        const cat = obtenerCatalogo();
        const paisesList = document.getElementById('paisesList');
        const estadosList = document.getElementById('estadosList');
        const ciudadesList = document.getElementById('ciudadesList');
        const cpList = document.getElementById('cpList');

        if (paisesList && Array.isArray(cat.paises)) {
            paisesList.innerHTML = '';
            cat.paises.forEach((p) => {
                const opt = document.createElement('option');
                opt.value = p;
                paisesList.appendChild(opt);
            });
        }

        if (estadosList && Array.isArray(cat.estadosMexico)) {
            estadosList.innerHTML = '';
            cat.estadosMexico.forEach((e) => {
                const opt = document.createElement('option');
                opt.value = e;
                estadosList.appendChild(opt);
            });
        }

        if (ciudadesList && Array.isArray(cat.ejemplosMexico)) {
            ciudadesList.innerHTML = '';
            const vistas = new Set();
            cat.ejemplosMexico.forEach((item) => {
                if (item.ciudad && !vistas.has(item.ciudad)) {
                    vistas.add(item.ciudad);
                    const opt = document.createElement('option');
                    opt.value = item.ciudad;
                    opt.label = `${item.estado} · CP ${item.cp}`;
                    ciudadesList.appendChild(opt);
                }
            });
        }

        if (cpList && Array.isArray(cat.ejemplosMexico)) {
            cpList.innerHTML = '';
            cat.ejemplosMexico.forEach((item) => {
                const opt = document.createElement('option');
                opt.value = item.cp;
                opt.label = `${item.estado} — ${item.ciudad} (${item.colonia})`;
                cpList.appendChild(opt);
            });
        }
    }

    function inicializarAutocompletadoDomicilio() {
        const cpInput = document.getElementById('codigoPostal');
        const estadoInput = document.getElementById('estado');
        const ciudadInput = document.getElementById('ciudad');
        const paisInput = document.getElementById('pais');
        const direccionInput = document.getElementById('direccion');
        const statusEl = document.getElementById('domicilioStatus');

        if (!cpInput || !estadoInput) return;

        poblarDatalists();

        const setStatus = (msg, tipo = '') => {
            if (!statusEl) return;
            statusEl.textContent = msg;
            statusEl.className = 'domicilio-status';
            if (tipo === 'ok') statusEl.classList.add('domicilio-status--ok');
            if (tipo === 'warn') statusEl.classList.add('domicilio-status--warn');
        };

        const aplicarCoincidenciaCP = () => {
            const digitos = cpInput.value.replace(/\D/g, '').slice(0, 5);
            if (cpInput.value !== digitos) cpInput.value = digitos;

            if (digitos.length < 5) {
                setStatus('Escribe un código postal de 5 dígitos para autocompletar estado y ciudad (o captura manualmente).');
                return;
            }

            const match = buscarPorCP(digitos);
            if (match) {
                if (paisInput && !paisInput.value.trim()) paisInput.value = 'México';
                estadoInput.value = match.estado;
                if (ciudadInput) ciudadInput.value = match.ciudad;
                if (direccionInput && !direccionInput.value.trim() && match.colonia) {
                    direccionInput.placeholder = `Ej. ${match.colonia}, Av. Principal #10`;
                }
                [paisInput, estadoInput, ciudadInput, cpInput].forEach((el) => {
                    if (el) el.dispatchEvent(new Event('input', { bubbles: true }));
                });
                setStatus(
                    `Autocompletado desde catálogo: ${match.estado}, ${match.ciudad} · Colonia de referencia: ${match.colonia}.`,
                    'ok'
                );
            } else {
                setStatus(
                    `El CP ${digitos} no está en el catálogo ilustrativo; puedes capturar Estado y Ciudad manualmente.`,
                    'warn'
                );
            }
        };

        estadoInput.addEventListener('change', () => {
            const coincidencias = buscarPorEstado(estadoInput.value);
            if (coincidencias.length && !cpInput.value.trim()) {
                const primero = coincidencias[0];
                cpInput.value = primero.cp;
                if (ciudadInput && !ciudadInput.value.trim()) ciudadInput.value = primero.ciudad;
                if (paisInput && !paisInput.value.trim()) paisInput.value = 'México';
                setStatus(
                    `Sugerencia para ${primero.estado}: CP ${primero.cp} (${primero.ciudad} · ${primero.colonia}).`,
                    'ok'
                );
            }
        });

        cpInput.addEventListener('input', aplicarCoincidenciaCP);
        cpInput.addEventListener('change', aplicarCoincidenciaCP);
        document.addEventListener('mecagest:domicilios-cargados', poblarDatalists);
    }

    document.addEventListener('DOMContentLoaded', () => {
        inicializarAutocompletadoDomicilio();
        cargarJsonExternoSiDisponible();
    });

    window.MecaGestDomiciliosHelper = {
        buscarPorCP,
        buscarPorEstado,
        poblarDatalists
    };
})();
/* ==========================================================================
   MecaGest · js/app.js
   ========================================================================== */
(() => {
    'use strict';

    const $  = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

    function messageFor(el) {
        const v = el.validity;
        if (v.valid) return '';
        if (v.customError) return el.validationMessage;
        if (v.valueMissing) {
            if (el.type === 'checkbox') return 'Debes marcar esta casilla obligatoria antes de continuar.';
            if (el.type === 'file') return 'Selecciona un archivo.';
            return 'Este campo es obligatorio.';
        }
        if (v.typeMismatch || v.patternMismatch) return el.dataset.msg || 'El formato no es válido.';
        if (v.rangeUnderflow || v.rangeOverflow) return el.dataset.msg || 'El valor está fuera del rango permitido.';
        if (v.tooShort) return `Usa al menos ${el.minLength} caracteres.`;
        return el.validationMessage;
    }

    function showFieldState(el) {
        if (!el || el.disabled) return true;
        const box = el.closest('[data-field]');
        const msg = messageFor(el);

        if (box) {
            const out = $('.error', box);
            if (out) out.textContent = msg;
            box.classList.toggle('is-invalid', Boolean(msg));
        } else if (el.type === 'checkbox') {
            const wrap = el.closest('.check');
            if (wrap) wrap.classList.toggle('is-invalid', Boolean(msg));
        }

        el.setAttribute('aria-invalid', msg ? 'true' : 'false');
        return !msg;
    }

    const controlsOf = (root) =>
        $$('input, select, textarea', root).filter(
            (c) => !['button', 'submit', 'reset', 'hidden'].includes(c.type)
        );

    function labelTextFor(el) {
        if (el.dataset.label) return el.dataset.label;
        const lbl = el.id ? $(`label[for="${el.id}"]`) : el.closest('label');
        if (lbl) return lbl.textContent.replace('*', '').trim();
        return el.name || el.id || 'Campo obligatorio';
    }

    /* Asistente de registro */
    const form     = $('#registroForm');
    const panels   = form ? $$('.wizard-panel', form) : [];
    const stepBtns = form ? $$('.stepper__btn', form) : [];
    const stepper  = $('#stepper', form || document);
    const prevBtn  = $('#btnPrev', form || document);
    const clearBtn = $('#btnClear', form || document);
    const nextBtn  = $('#btnNext', form || document);
    const nextText = $('#btnNextText', form || document);
    const alertBox = $('#formAlert', form || document);
    const LAST     = Math.max(0, panels.length - 1);
    let current    = 0;

    function setAlert(text, ok = false) {
        if (!alertBox) return;
        alertBox.hidden = !text;
        alertBox.textContent = text || '';
        alertBox.classList.toggle('form-alert--ok', ok);
    }

    function showStep(i, { scroll = false } = {}) {
        if (!panels.length) return;
        current = Math.max(0, Math.min(i, LAST));
        panels.forEach((p, idx) => { p.hidden = idx !== current; });
        stepBtns.forEach((b, idx) => {
            b.classList.toggle('is-active', idx === current);
            b.classList.toggle('is-done', idx < current);
            if (idx === current) b.setAttribute('aria-current', 'step');
            else b.removeAttribute('aria-current');
        });
        if (stepper) stepper.style.setProperty('--progress-ratio', LAST ? current / LAST : 0);
        if (prevBtn) prevBtn.disabled = current === 0;
        if (nextText) nextText.textContent = current === LAST ? 'Enviar solicitud' : 'Siguiente';
        const icon = nextBtn ? $('i', nextBtn) : null;
        if (icon) icon.className = current === LAST ? 'ri-check-line' : 'ri-arrow-right-s-line';
        setAlert('');
        if (scroll && form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function calcAge(value) {
        if (!value) return null;
        const [y, m, d] = value.split('-').map(Number);
        if (!y || !m || !d) return null;
        const hoy = new Date();
        const fechaNac = new Date(y, m - 1, d);
        if (fechaNac > hoy) return { future: true };
        let age = hoy.getFullYear() - y;
        if (hoy.getMonth() < m - 1 || (hoy.getMonth() === m - 1 && hoy.getDate() < d)) age--;
        return { age };
    }

    function applyCustomRules() {
        const fecha = $('#fechaNacimiento');
        if (fecha) {
            const edad = calcAge(fecha.value);
            fecha.setCustomValidity(
                !edad ? '' :
                edad.future ? 'La fecha de nacimiento no puede ser futura.' :
                edad.age < 18 ? 'Debes ser mayor de edad para registrarte.' : ''
            );
        }

        const ini = $('#horarioContactoInicio');
        const fin = $('#horarioContactoFin');
        if (ini && fin) {
            fin.setCustomValidity(
                ini.value && fin.value && fin.value <= ini.value
                    ? 'La hora final debe ser posterior a la inicial.'
                    : ''
            );
        }

        const pass = $('#contrasena');
        const conf = $('#confirmarContrasena');
        if (pass && conf) {
            conf.setCustomValidity(
                conf.value && conf.value !== pass.value
                    ? 'Las contraseñas no coinciden.'
                    : ''
            );
        }

        const rfcF = $('#rfcFactura');
        const reg  = $('#regimenFiscal');
        if (rfcF && reg) {
            let rfcMsg = '';
            if (rfcF.value && reg.value) {
                const n = rfcF.value.length;
                if (reg.value === '601' && n !== 12) {
                    rfcMsg = 'El régimen 601 es de persona moral: el RFC debe tener 12 caracteres.';
                } else if (['605', '612'].includes(reg.value) && n !== 13) {
                    rfcMsg = 'Este régimen es de persona física: el RFC debe tener 13 caracteres.';
                }
            }
            rfcF.setCustomValidity(rfcMsg);
        }
    }

    function validateStep(i) {
        const panel = panels[i];
        if (!panel) return { firstInvalid: null, missingNames: [] };
        applyCustomRules();
        let firstInvalid = null;
        const missingNames = [];

        controlsOf(panel).forEach((c) => {
            const ok = showFieldState(c);
            if (!ok) {
                if (!firstInvalid) firstInvalid = c;
                missingNames.push(labelTextFor(c));
            }
        });
        return { firstInvalid, missingNames };
    }

    function goTo(target) {
        if (!panels.length) return false;
        const destino = Math.max(0, Math.min(target, LAST));

        for (let i = 0; i < destino; i++) {
            const { firstInvalid, missingNames } = validateStep(i);
            if (firstInvalid) {
                showStep(i);
                validateStep(i);
                const detalle = missingNames.length ? ` (${missingNames.join(', ')})` : '';
                setAlert(`No puedes avanzar: completa todos los campos obligatorios de esta sección${detalle}.`);
                firstInvalid.focus();
                return false;
            }
        }
        showStep(destino, { scroll: true });
        return true;
    }

    if (form && panels.length) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (current < LAST) {
                goTo(current + 1);
                return;
            }

            for (let i = 0; i <= LAST; i++) {
                const { firstInvalid, missingNames } = validateStep(i);
                if (firstInvalid) {
                    showStep(i);
                    validateStep(i);
                    const detalle = missingNames.length ? ` (${missingNames.join(', ')})` : '';
                    setAlert(`No se puede enviar: completa los campos obligatorios${detalle}.`);
                    firstInvalid.focus();
                    return;
                }
            }
            setAlert('¡Registro validado correctamente! Envío simulado: los datos no se almacenan.', true);
        });

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (current > 0) showStep(current - 1, { scroll: true });
            });
        }

        stepBtns.forEach((b) => {
            b.addEventListener('click', () => {
                const target = Number(b.dataset.step);
                if (target <= current) {
                    showStep(target, { scroll: true });
                } else {
                    goTo(target);
                }
            });
        });

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                const panel = panels[current];
                controlsOf(panel).forEach((c) => {
                    if (c.type === 'checkbox' || c.type === 'radio') c.checked = c.defaultChecked;
                    else if (c.type === 'file') c.value = '';
                    else if (c.tagName === 'SELECT') c.selectedIndex = 0;
                    else c.value = c.defaultValue;
                    c.setCustomValidity('');
                    c.dispatchEvent(new Event('change', { bubbles: true }));
                });
                $$('[data-field]', panel).forEach((b) => {
                    b.classList.remove('is-invalid');
                    const o = $('.error', b);
                    if (o) o.textContent = '';
                });
                setAlert('');
            });
        }

        form.addEventListener('input', (e) => {
            const c = e.target;
            if (!c.matches('input, select, textarea')) return;
            applyCustomRules();
            const box = c.closest('[data-field]');
            if (box && box.classList.contains('is-invalid')) showFieldState(c);
            const pass = $('#contrasena');
            const conf = $('#confirmarContrasena');
            if (c.id === 'contrasena' && conf && conf.value) showFieldState(conf);
            if (c.id === 'confirmarContrasena' && pass) showFieldState(conf);
        });

        form.addEventListener('change', (e) => {
            const c = e.target;
            if (!c.matches('input, select, textarea')) return;
            applyCustomRules();
            const box = c.closest('[data-field]');
            if (box && box.classList.contains('is-invalid')) showFieldState(c);
        });

        const usuarioInput = $('#usuario');
        if (usuarioInput) {
            usuarioInput.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\s/g, '');
            });
        }
    }

    /* Edad, redes/QR y facturación */
    const fechaNacInput = $('#fechaNacimiento');
    const edadBox = $('#edadMensaje');
    function updateAge() {
        if (!fechaNacInput || !edadBox) return;
        const r = calcAge(fechaNacInput.value);
        edadBox.className = 'age-box';
        if (!r) {
            edadBox.textContent = 'Selecciona una fecha para calcular tu edad.';
            return;
        }
        if (r.future) {
            edadBox.textContent = 'Error: no se puede calcular la edad con los datos elegidos. La fecha es futura.';
            edadBox.classList.add('age-box--error');
        } else if (r.age >= 18) {
            edadBox.textContent = `Eres mayor de edad. Tienes ${r.age} años.`;
            edadBox.classList.add('age-box--ok');
        } else {
            edadBox.textContent = `Eres menor de edad. Tienes ${r.age} años.`;
            edadBox.classList.add('age-box--error');
        }
    }
    if (fechaNacInput && edadBox) {
        fechaNacInput.addEventListener('input', updateAge);
        fechaNacInput.addEventListener('change', updateAge);
    }

    if (form) {
        $$('.social-row', form).forEach((row) => {
            const cb = $('input[type="checkbox"]', row);
            const target = $('[data-social-target]', row);
            if (!cb || !target) return;
            const sync = () => {
                target.disabled = !cb.checked;
                target.required = cb.checked;
                if (!cb.checked) {
                    row.classList.remove('is-invalid');
                    const err = $('.error', row);
                    if (err) err.textContent = '';
                }
            };
            cb.addEventListener('change', sync);
            sync();
        });
    }

    const qrInput = $('#whatsAppQR'), qrImg = $('#qrImage'), qrEmpty = $('#qrEmpty');
    const qrError = $('#qrError'), qrName = $('#qrFileName'), qrRemove = $('#qrRemove');
    let qrUrl = null;
    const MAX_QR = 2 * 1024 * 1024;

    function resetQr(message = '') {
        if (!qrImg || !qrEmpty || !qrError) return;
        if (qrUrl) { URL.revokeObjectURL(qrUrl); qrUrl = null; }
        qrImg.hidden = true; qrImg.removeAttribute('src');
        qrEmpty.hidden = Boolean(message);
        qrError.hidden = !message; qrError.textContent = message;
        if (qrName) qrName.textContent = '';
        if (qrRemove) qrRemove.hidden = true;
    }

    if (qrInput && qrImg) {
        qrInput.addEventListener('change', () => {
            const file = qrInput.files[0];
            if (!file) { resetQr(); return; }
            if (!file.type.startsWith('image/')) {
                qrInput.value = '';
                resetQr('El archivo debe ser una imagen (PNG, JPG, etc.).');
                return;
            }
            if (file.size > MAX_QR) {
                qrInput.value = '';
                resetQr('La imagen supera el máximo de 2 MB.');
                return;
            }
            resetQr();
            qrUrl = URL.createObjectURL(file);
            qrImg.src = qrUrl; qrImg.hidden = false; qrEmpty.hidden = true;
            if (qrName) qrName.textContent = `Archivo: ${file.name}`;
            if (qrRemove) qrRemove.hidden = false;
        });
        if (qrRemove) {
            qrRemove.addEventListener('click', () => {
                qrInput.value = '';
                resetQr();
                qrInput.focus();
            });
        }
    }

    const chkFactura  = $('#requiereFactura');
    const cajaFactura = $('#facturaCampos');
    const camposFact  = cajaFactura ? $$('[data-billing]', cajaFactura) : [];
    const rfcFactura  = $('#rfcFactura');

    function syncFactura() {
        if (!chkFactura || !cajaFactura) return;
        const on = chkFactura.checked;
        cajaFactura.hidden = !on;
        camposFact.forEach((c) => {
            c.disabled = !on;
            c.required = on && c.hasAttribute('data-billing-required');
            if (!on) {
                c.setCustomValidity('');
                const box = c.closest('[data-field]');
                if (box) {
                    box.classList.remove('is-invalid');
                    const err = $('.error', box);
                    if (err) err.textContent = '';
                }
            }
        });
    }
    if (chkFactura && cajaFactura) {
        chkFactura.addEventListener('change', syncFactura);
        if (rfcFactura) {
            rfcFactura.addEventListener('input', () => {
                rfcFactura.value = rfcFactura.value.toUpperCase().replace(/\s/g, '');
            });
        }
        const regFiscal = $('#regimenFiscal');
        if (regFiscal && rfcFactura) {
            regFiscal.addEventListener('change', () => {
                applyCustomRules();
                if (rfcFactura.value) showFieldState(rfcFactura);
            });
        }
        const constFiscal = $('#constanciaFiscal');
        if (constFiscal) {
            constFiscal.addEventListener('change', (e) => {
                const f = e.target.files[0];
                e.target.setCustomValidity(
                    !f ? '' :
                    f.type !== 'application/pdf' ? 'El archivo debe ser un PDF.' :
                    f.size > 3 * 1024 * 1024 ? 'El PDF supera el máximo de 3 MB.' : ''
                );
                showFieldState(e.target);
            });
        }
        syncFactura();
    }

    /* Citas */
    const radiosCitas = $$('input[name="filtroCitas"]');
    const mes = $('#citasMes'), semana = $('#citasSemana');
    const filasCitas = $$('#tablaCitas tbody tr[data-fecha]');
    const filaVacia = $('#tablaCitas .table-empty');

    function weekRange(value) {
        const [y, w] = value.split('-W').map(Number);
        const jan4 = new Date(Date.UTC(y, 0, 4));
        const lunes = new Date(jan4);
        lunes.setUTCDate(jan4.getUTCDate() - ((jan4.getUTCDay() || 7) - 1) + (w - 1) * 7);
        const domingo = new Date(lunes);
        domingo.setUTCDate(lunes.getUTCDate() + 6);
        return [lunes, domingo];
    }

    function mostrarCitas() {
        if (!radiosCitas.length || !filasCitas.length) return;
        const activo = radiosCitas.find((r) => r.checked);
        const modo = activo ? activo.value : 'mes';
        let n = 0;
        filasCitas.forEach((tr) => {
            const f = new Date(`${tr.dataset.fecha}T12:00:00Z`);
            let visible = false;
            if (modo === 'mes' && mes && mes.value) visible = tr.dataset.fecha.startsWith(mes.value);
            if (modo === 'semana' && semana && semana.value) {
                const [a, b] = weekRange(semana.value);
                visible = f >= a && f <= b;
            }
            tr.hidden = !visible;
            if (visible) tr.firstElementChild.textContent = ++n;
        });
        if (filaVacia) filaVacia.hidden = n > 0;
        const conteo = $('#citasConteo');
        const nota = $('#citasNota');
        if (conteo) conteo.textContent = `${n} ${n === 1 ? 'registro' : 'registros'}`;
        if (nota) {
            nota.textContent = modo === 'mes'
                ? 'Datos de ejemplo para el mes elegido.'
                : 'Datos de ejemplo para la semana elegida.';
        }
    }

    if (radiosCitas.length && mes && semana) {
        radiosCitas.forEach((r) => r.addEventListener('change', () => {
            const esMes = radiosCitas.find((x) => x.checked)?.value === 'mes';
            mes.disabled = !esMes;
            semana.disabled = esMes;
        }));
        const btnVer = $('#verCitas');
        if (btnVer) btnVer.addEventListener('click', mostrarCitas);
        mostrarCitas();
    }

    const citaForm = $('#citaForm');
    const cFecha = $('#dateAppointment');
    const cSucursal = $('#locations');
    const cDesc = $('#descriptionText');
    const cStatus = $('#citaStatus');

    const pad = (n) => String(n).padStart(2, '0');
    const toInput = (d) =>
        `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

    function setCitaStatus(msg, isErr = false) {
        if (!cStatus) return;
        cStatus.hidden = !msg;
        cStatus.textContent = msg || '';
        cStatus.classList.toggle('module-status--err', isErr);
    }

    if (citaForm && cFecha && cSucursal && cDesc) {
        const ahora = new Date();
        cFecha.min = toInput(ahora);
        const limite = new Date(ahora);
        limite.setDate(limite.getDate() + 90);
        cFecha.max = toInput(limite);

        const applyCitaRules = () => {
            let m = '';
            if (cFecha.value) {
                const d = new Date(cFecha.value);
                const dia = d.getDay();
                const hora = d.getHours() + d.getMinutes() / 60;
                const cierre = dia === 6 ? 14 : 18;
                if (d < new Date()) m = 'La cita debe ser posterior al momento actual.';
                else if (dia === 0) m = 'No se atiende los domingos.';
                else if (hora < 8 || hora >= cierre) m = `Horario de atención: de 08:00 a ${cierre}:00 h.`;
            }
            cFecha.setCustomValidity(m);

            const validas = $$('#locationsList option').map((o) => o.value);
            cSucursal.setCustomValidity(
                cSucursal.value && !validas.includes(cSucursal.value)
                    ? 'Elige una sucursal de la lista.'
                    : ''
            );
        };

        const revalidarCita = (e) => {
            if (!e.target.matches('input, select, textarea')) return;
            applyCitaRules();
            if (e.target.closest('.is-invalid')) showFieldState(e.target);
        };

        citaForm.addEventListener('input', revalidarCita);
        citaForm.addEventListener('change', revalidarCita);

        citaForm.addEventListener('submit', (e) => {
            e.preventDefault();
            applyCitaRules();
            let bad = null;
            const faltantes = [];
            controlsOf(citaForm).forEach((c) => {
                if (!showFieldState(c)) {
                    if (!bad) bad = c;
                    faltantes.push(labelTextFor(c));
                }
            });
            if (bad) {
                setCitaStatus(`Completa los campos requeridos: ${faltantes.join(', ')}.`, true);
                bad.focus();
                return;
            }
            setCitaStatus(`Cita programada (simulada) en ${cSucursal.value}.`, false);
            citaForm.reset();
            $$('[data-field]', citaForm).forEach((b) => {
                b.classList.remove('is-invalid');
                const err = $('.error', b);
                if (err) err.textContent = '';
            });
        });
    }

    /* Configuración */
    const root = document.documentElement;
    const fontColor = $('#fontColor');
    const bgColor = $('#backgroundColor');
    const resetColores = $('#resetColores');

    if (fontColor) {
        fontColor.addEventListener('input', () => root.style.setProperty('--ink', fontColor.value));
    }
    if (bgColor) {
        bgColor.addEventListener('input', () => root.style.setProperty('--bg', bgColor.value));
    }
    if (resetColores) {
        resetColores.addEventListener('click', () => {
            root.style.removeProperty('--ink');
            root.style.removeProperty('--bg');
            if (fontColor) fontColor.value = fontColor.defaultValue;
            if (bgColor) bgColor.value = bgColor.defaultValue;
        });
    }

    const vol = $('#soundsVolume'), volOut = $('#volumenValor'), muteBtn = $('#muteSounds');
    if (vol && volOut && muteBtn) {
        let volAnterior = Number(vol.value) || 80;
        const renderVolume = () => {
            volOut.textContent = `${vol.value}%`;
            const mute = Number(vol.value) === 0;
            muteBtn.setAttribute('aria-pressed', String(mute));
            muteBtn.innerHTML = mute
                ? '<i class="ri-volume-up-line" aria-hidden="true"></i> Activar sonidos'
                : '<i class="ri-volume-mute-line" aria-hidden="true"></i> Silenciar sonidos';
        };
        vol.addEventListener('input', () => {
            if (Number(vol.value) > 0) volAnterior = Number(vol.value);
            renderVolume();
        });
        muteBtn.addEventListener('click', () => {
            if (Number(vol.value) === 0) vol.value = volAnterior || 80;
            else { volAnterior = Number(vol.value); vol.value = 0; }
            renderVolume();
        });
        renderVolume();
    }

    const photo = $('#userPhoto'), photoImg = $('#userPhotoImg');
    if (photo && photoImg) {
        const photoDefault = photoImg.src;
        let photoUrl = null;
        photo.addEventListener('change', () => {
            const file = photo.files[0];
            const box = photo.closest('[data-field]');
            const out = box ? $('.error', box) : null;
            if (photoUrl) { URL.revokeObjectURL(photoUrl); photoUrl = null; }
            if (!file) { photoImg.src = photoDefault; return; }
            if (!file.type.startsWith('image/')) {
                if (out) out.textContent = 'El archivo debe ser una imagen.';
                photo.value = '';
                photoImg.src = photoDefault;
                return;
            }
            if (out) out.textContent = '';
            photoUrl = URL.createObjectURL(file);
            photoImg.src = photoUrl;
        });
    }

    const configForm = $('#configuracionForm');
    if (configForm) {
        configForm.addEventListener('submit', (e) => {
            e.preventDefault();
            let bad = null;
            controlsOf(configForm).forEach((c) => {
                if (!showFieldState(c) && !bad) bad = c;
            });
            const status = $('#configStatus');
            if (bad) {
                if (status) {
                    status.hidden = false;
                    status.textContent = 'Revisa los campos de configuración antes de guardar.';
                    status.classList.add('module-status--err');
                }
                bad.focus();
                return;
            }
            if (status) {
                status.hidden = false;
                status.textContent = 'Preferencias aplicadas correctamente (vista local).';
                status.classList.remove('module-status--err');
            }
        });
    }

    /* Almacén y fiscal */
    const rfc = $('#rfc');
    if (rfc) {
        rfc.addEventListener('input', () => {
            rfc.value = rfc.value.toUpperCase();
            if (rfc.closest('.is-invalid')) showFieldState(rfc);
        });
        rfc.addEventListener('blur', () => { if (rfc.value) showFieldState(rfc); });
    }

    const fiscalSituacion = $('#fiscalSituacion');
    if (fiscalSituacion) {
        fiscalSituacion.addEventListener('change', (e) => {
            const f = e.target.files[0];
            e.target.setCustomValidity(
                f && f.type !== 'application/pdf' ? 'El archivo debe ser un PDF.' : ''
            );
            showFieldState(e.target);
        });
    }

    const tbody = $('#tablaTools tbody');
    const toolSel = $('#toolName'), toolQty = $('#toolQuantity');
    const unidad = (u, n) => (n === 1 ? u : `${u}s`);

    function renderTools() {
        if (!tbody) return;
        let total = 0;
        $$('tr', tbody).forEach((tr, i) => {
            const qty = Number(tr.dataset.qty);
            total += qty;
            const c = tr.children;
            c[0].textContent = i + 1;
            c[3].textContent = qty;
            c[4].textContent = unidad(tr.dataset.unit, qty);
            if (!c[5].firstChild) {
                const b = document.createElement('button');
                b.type = 'button'; b.className = 'row-remove';
                b.setAttribute('aria-label', `Quitar ${c[1].textContent}`);
                b.innerHTML = '<i class="ri-delete-bin-line" aria-hidden="true"></i>';
                c[5].appendChild(b);
            }
        });
        const totalOut = $('#toolsTotal');
        if (totalOut) totalOut.textContent = total;
    }

    const reqToolBtn = $('#requestTool');
    if (reqToolBtn && tbody && toolSel && toolQty) {
        reqToolBtn.addEventListener('click', () => {
            const opt = toolSel.selectedOptions[0];
            const qty = Math.min(10, Math.max(1, parseInt(toolQty.value, 10) || 1));
            toolQty.value = qty;
            const existente = $(`tr[data-key="${opt.value}"]`, tbody);
            if (existente) {
                existente.dataset.qty = Number(existente.dataset.qty) + qty;
            } else {
                const tr = document.createElement('tr');
                tr.dataset.key = opt.value;
                tr.dataset.qty = qty;
                tr.dataset.unit = opt.dataset.unit;
                tr.dataset.cat = opt.dataset.cat;
                tr.innerHTML = '<td></td><td></td><td></td><td></td><td></td><td></td>';
                tr.children[1].textContent = opt.textContent;
                tr.children[2].textContent = opt.dataset.cat;
                tbody.appendChild(tr);
            }
            renderTools();
        });

        tbody.addEventListener('click', (e) => {
            const b = e.target.closest('.row-remove');
            if (b) { b.closest('tr').remove(); renderTools(); }
        });

        renderTools();
    }

    const almacenForm = $('#almacenForm');
    if (almacenForm && tbody) {
        almacenForm.addEventListener('submit', (e) => {
            e.preventDefault();
            let bad = null;
            controlsOf(almacenForm).forEach((c) => {
                if (!showFieldState(c) && !bad) bad = c;
            });
            const status = $('#almacenStatus');
            const filas = $$('tr', tbody);
            if (bad) {
                if (status) {
                    status.hidden = false;
                    status.textContent = 'Corrige los campos marcados antes de registrar la salida.';
                    status.classList.add('module-status--err');
                }
                bad.focus();
                return;
            }
            if (!filas.length) {
                if (status) {
                    status.hidden = false;
                    status.textContent = 'Agrega al menos una herramienta o pieza a la tabla antes de confirmar.';
                    status.classList.add('module-status--err');
                }
                return;
            }
            if (status) {
                status.hidden = false;
                status.textContent = `Salida de almacén validada (${$('#toolsTotal')?.textContent || 0} unidades en orden).`;
                status.classList.remove('module-status--err');
            }
        });
    }

    document.documentElement.classList.add('js');
    updateAge();
    resetQr();
    if (panels.length) showStep(0);
})();
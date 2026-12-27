import { createExpression } from './src/core/parser/parser.js';
import { solveEuler } from './src/core/methods/euler.js';
import { solveHeun } from './src/core/methods/heun.js';
import { solveRK4 } from './src/core/methods/rk4.js';

// ==========================================================
// 1. REFERENCIAS A ELEMENTOS DE LA INTERFAZ
// ==========================================================
const inputPrincipal = document.getElementById('input-principal');
const tituloModulo = document.getElementById('titulo-modulo');
const textoConsola = document.getElementById('texto-consola');
const vistaMetodos = document.getElementById('vista-metodos');
const vistaModelos = document.getElementById('vista-modelos');
const btnAlternar = document.getElementById('btn-alternar');

// Elementos del Menú
const btnAjustesPrincipal = document.getElementById('btn-ajustes-principal');
const menuAjustes = document.getElementById('menu-ajustes');
const btnAbrirCreditos = document.getElementById('btn-abrir-creditos');
const pantallaAcerca = document.getElementById('pantalla-acerca');
const btnCerrarAcerca = document.getElementById('btn-cerrar-acerca');

// Elementos Dinámicos (Parámetros, Cuadros y Gráfica)
const panelParametrosEdo = document.getElementById('parametros-edo');
const btnResolverGeneral = document.getElementById('btn-resolver-general');
const cuadroOpcionesMetodo = document.getElementById('cuadro-opciones-metodo');
const cajonGrafica = document.getElementById('cajon-grafica');
const btnToggleCajon = document.getElementById('btn-toggle-cajon');
const ctxGrafica = document.getElementById('grafica-edo').getContext('2d');

let chartInstancia = null; // Guardará la gráfica para poder borrarla y redibujarla

function showToast(message, type = 'success') {
    const region = document.getElementById('toast-region');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.textContent = message;
    region.append(toast);
    window.setTimeout(() => toast.remove(), 4000);
}

function setFieldError(groupId, errorId, message) {
    const group = document.getElementById(groupId);
    const error = document.getElementById(errorId);
    const input = group?.querySelector('input');
    group?.classList.toggle('invalid', Boolean(message));
    input?.setAttribute('aria-invalid', String(Boolean(message)));
    if (error) error.textContent = message;
}

function clearFieldErrors() {
    setFieldError('expression-group', 'expression-error', '');
    setFieldError('group-x0', 'error-x0', '');
    setFieldError('group-xf', 'error-xf', '');
    setFieldError('group-y0', 'error-y0', '');
    setFieldError('group-h', 'error-h', '');
}

inputPrincipal.addEventListener('blur', () => {
    try {
        if (!inputPrincipal.value.trim()) throw new Error('Ingresa una expresión para continuar.');
        createExpression(inputPrincipal.value.trim());
        setFieldError('expression-group', 'expression-error', '');
    } catch (error) {
        setFieldError('expression-group', 'expression-error', error.message);
    }
});

for (const [id, errorId] of [['param-x0', 'error-x0'], ['param-xf', 'error-xf'], ['param-y0', 'error-y0'], ['param-h', 'error-h']]) {
    const input = document.getElementById(id);
    input.addEventListener('blur', () => {
        const message = input.value.trim() === '' || !Number.isFinite(Number(input.value)) ? 'Ingresa un número válido.' : '';
        const groupId = id === 'param-x0' ? 'group-x0' : id === 'param-xf' ? 'group-xf' : id === 'param-y0' ? 'group-y0' : 'group-h';
        setFieldError(groupId, errorId, message);
    });
}

// ==========================================================
// 2. SISTEMA DE MEMORIA Y CAMBIO DE MÓDULOS
// ==========================================================
let moduloActual = 'Euler';

const memoriaModulos = {
    'Euler': { input: '', consola: '// Los resultados y fórmulas aparecerán en este panel...', x0: '', xf: '', y0: '', h: '' },
    'Heun': { input: '', consola: '// Los resultados y fórmulas aparecerán en este panel...', x0: '', xf: '', y0: '', h: '' },
    'RK4': { input: '', consola: '// Los resultados y fórmulas aparecerán en este panel...', x0: '', xf: '', y0: '', h: '' },
    'Satelite': { input: '', consola: '// Los resultados y fórmulas aparecerán en este panel...' },
    'Virus': { input: '', consola: '// Los resultados y fórmulas aparecerán en este panel...' },
    'Circuito': { input: '', consola: '// Los resultados y fórmulas aparecerán en este panel...' }
};

function cambiarModulo(nombre) {
    // 1. Guardar datos de la pestaña actual
    memoriaModulos[moduloActual].input = inputPrincipal.value;
    memoriaModulos[moduloActual].consola = textoConsola.textContent;

    if (['Euler', 'Heun', 'RK4'].includes(moduloActual)) {
        memoriaModulos[moduloActual].x0 = document.getElementById('param-x0').value;
        memoriaModulos[moduloActual].xf = document.getElementById('param-xf').value;
        memoriaModulos[moduloActual].y0 = document.getElementById('param-y0').value;
        memoriaModulos[moduloActual].h = document.getElementById('param-h').value;
    }

    // 2. Ocultar menús flotantes y gráficas al cambiar de pestaña para mantener limpio
    if (cuadroOpcionesMetodo) cuadroOpcionesMetodo.classList.remove('mostrar');
    if (cajonGrafica) {
        cajonGrafica.classList.remove('abierto');
        setTimeout(() => { cajonGrafica.style.display = 'none'; }, 400); // Se oculta tras la animación
    }

    // 3. Cambiar nombre y actualizar UI
    moduloActual = nombre;
    tituloModulo.innerText = "Módulo: " + nombre;

    if (['Euler', 'Heun', 'RK4'].includes(nombre)) {
        if (panelParametrosEdo) panelParametrosEdo.style.display = 'flex';
    } else {
        if (panelParametrosEdo) panelParametrosEdo.style.display = 'none';
    }

    // 4. Restaurar datos de la nueva pestaña
    inputPrincipal.value = memoriaModulos[moduloActual].input;
    textoConsola.textContent = memoriaModulos[moduloActual].consola;

    if (['Euler', 'Heun', 'RK4'].includes(nombre)) {
        document.getElementById('param-x0').value = memoriaModulos[moduloActual].x0;
        document.getElementById('param-xf').value = memoriaModulos[moduloActual].xf;
        document.getElementById('param-y0').value = memoriaModulos[moduloActual].y0;
        document.getElementById('param-h').value = memoriaModulos[moduloActual].h;
    }

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('onclick').includes(nombre)) btn.classList.add('active');
    });
}

// Inicialización de la pantalla al cargar
window.addEventListener('load', () => {
    if (['Euler', 'Heun', 'RK4'].includes(moduloActual)) {
        if (panelParametrosEdo) panelParametrosEdo.style.display = 'flex';
    } else {
        if (panelParametrosEdo) panelParametrosEdo.style.display = 'none';
    }
    // Esconder el cajón de la gráfica desde el principio
    if (cajonGrafica) cajonGrafica.style.display = 'none';
});

// ==========================================================
// 3. INTERACCIONES BÁSICAS (Teclados y Menús)
// ==========================================================
function insertar(valor) { inputPrincipal.value += valor; inputPrincipal.focus(); }
function borrarUltimo() { inputPrincipal.value = inputPrincipal.value.slice(0, -1); inputPrincipal.focus(); }
function limpiarTodo() { inputPrincipal.value = ''; inputPrincipal.focus(); }

btnAlternar.addEventListener('click', () => {
    vistaMetodos.classList.toggle('active'); vistaModelos.classList.toggle('active');
});

document.querySelectorAll('.tab-btn-circular').forEach(btn => {
    btn.addEventListener('click', function() {
        this.parentElement.querySelectorAll('.tab-btn-circular').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
    });
});

btnAjustesPrincipal.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = menuAjustes.classList.toggle('show');
    btnAjustesPrincipal.setAttribute('aria-expanded', String(isOpen));
});
window.addEventListener('click', () => {
    if (menuAjustes.classList.contains('show')) {
        menuAjustes.classList.remove('show');
        btnAjustesPrincipal.setAttribute('aria-expanded', 'false');
    }
});
btnAbrirCreditos.addEventListener('click', () => { pantallaAcerca.classList.add('mostrar'); menuAjustes.classList.remove('show'); btnAjustesPrincipal.setAttribute('aria-expanded', 'false'); });
btnCerrarAcerca.addEventListener('click', () => { pantallaAcerca.classList.remove('mostrar'); });
pantallaAcerca.addEventListener('click', (event) => { if (event.target === pantallaAcerca) pantallaAcerca.classList.remove('mostrar'); });
window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    pantallaAcerca.classList.remove('mostrar');
    panelConfiguracion.classList.remove('mostrar');
    menuAjustes.classList.remove('show');
    btnAjustesPrincipal.setAttribute('aria-expanded', 'false');
});

// Lógica de la pestaña de la Gráfica (Abrir/Cerrar manualmente)
btnToggleCajon.addEventListener('click', () => {
    cajonGrafica.classList.toggle('abierto');
});

// ==========================================================
// 4. LÓGICA DE RESOLUCIÓN Y GRÁFICAS (SIMULACIÓN)
// ==========================================================

btnResolverGeneral.addEventListener('click', function() {
    const ecuacion = inputPrincipal.value;
    if (ecuacion.trim() === '') {
        textoConsola.textContent = 'Ingresa una ecuación como y para resolver y\' = y.';
        return;
    }

    if (['Euler', 'Heun', 'RK4'].includes(moduloActual)) {
        document.getElementById('nombre-metodo-flotante').innerText = moduloActual;
        cuadroOpcionesMetodo.classList.toggle('mostrar');
    } else {
        cuadroOpcionesMetodo.classList.remove('mostrar');
        textoConsola.textContent = `El módulo ${moduloActual} aún no tiene un núcleo numérico conectado.`;
    }
});

function generarGraficaReal(result, nombreMetodo) {
    if (chartInstancia) chartInstancia.destroy();

    chartInstancia = new Chart(ctxGrafica, {
        type: 'line',
        data: {
            labels: result.t.map((value) => value.toPrecision(6)),
            datasets: [{
                label: nombreMetodo,
                data: result.y,
                borderColor: '#FF0000',
                backgroundColor: 'rgba(255,0,0,0.1)',
                borderWidth: 2,
                tension: 0,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'top', labels: { font: { family: 'Segoe UI' } } } },
            scales: { x: { grid: { color: '#EAEAEA' } }, y: { grid: { color: '#EAEAEA' } } }
        }
    });
}

function ejecutarVarianteSimulada() {
    clearFieldErrors();
    btnResolverGeneral.classList.add('is-loading');
    btnResolverGeneral.disabled = true;
    btnResolverGeneral.dataset.label = btnResolverGeneral.textContent.trim();
    btnResolverGeneral.textContent = 'Calculando...';
    textoConsola.replaceChildren();
    textoConsola.textContent = 'Calculando aproximación...';

    window.requestAnimationFrame(() => {
        try {
            const expression = inputPrincipal.value.trim();
            const x0 = Number(document.getElementById('param-x0').value);
            const xf = Number(document.getElementById('param-xf').value);
            const y0 = Number(document.getElementById('param-y0').value);
            const h = Number(document.getElementById('param-h').value);

            if (!expression) throw Object.assign(new Error('Ingresa una ecuación como y para resolver y\' = y.'), { field: 'expression' });
            if (![x0, xf, y0, h].every(Number.isFinite)) throw Object.assign(new Error('Completa t0, tf, y0 y h con números válidos.'), { field: 'parameters' });

            const evaluate = createExpression(expression);
            const f = (t, y) => evaluate(t, y);
            let result;
            if (moduloActual === 'Euler') result = solveEuler(f, { t0: x0, y0, tEnd: xf, h });
            else if (moduloActual === 'Heun') result = solveHeun(f, { t0: x0, y0, tEnd: xf, h });
            else result = solveRK4(f, { t0: x0, y0, tEnd: xf, h });

            textoConsola.textContent = `${moduloActual}: dy/dx = ${expression}. Intervalo [${x0}, ${xf}], y0 = ${y0}, h = ${h}.`;
            const summary = document.getElementById('result-summary');
            summary.replaceChildren();
            const cards = [
                ['Pasos', String(result.steps.length)],
                ['Evaluaciones', String(result.meta.evaluations)],
                ['y(final)', result.y.at(-1).toPrecision(8)]
            ];
            for (const [label, value] of cards) {
                const card = document.createElement('div');
                card.className = 'result-card';
                const strong = document.createElement('strong');
                strong.textContent = value;
                const span = document.createElement('span');
                span.textContent = label;
                card.append(strong, span);
                summary.append(card);
            }

            const tableBody = document.getElementById('result-table-body');
            tableBody.replaceChildren();
            result.t.forEach((t, index) => {
                const row = document.createElement('tr');
                for (const value of [String(index), t.toPrecision(8), result.y[index].toPrecision(8)]) {
                    const cell = document.createElement('td');
                    cell.textContent = value;
                    row.append(cell);
                }
                tableBody.append(row);
            });

            cuadroOpcionesMetodo.classList.remove('mostrar');
            cajonGrafica.style.display = 'flex';
            generarGraficaReal(result, moduloActual);
            window.setTimeout(() => { cajonGrafica.classList.add('abierto'); }, 100);
            showToast('Cálculo completado correctamente.', 'success');
        } catch (error) {
            textoConsola.textContent = `Error: ${error.message}`;
            if (error.field === 'expression') setFieldError('expression-group', 'expression-error', error.message);
            else if (error.field === 'parameters') setFieldError('group-h', 'error-h', error.message);
            else setFieldError('expression-group', 'expression-error', error.message);
            showToast(error.message, 'error');
            cuadroOpcionesMetodo.classList.remove('mostrar');
        } finally {
            btnResolverGeneral.classList.remove('is-loading');
            btnResolverGeneral.disabled = false;
            btnResolverGeneral.textContent = btnResolverGeneral.dataset.label || 'RESOLVER';
        }
    });
}

// Eventos de los botones del cuadro flotante
document.getElementById('btn-ejecutar-manual').addEventListener('click', () => ejecutarVarianteSimulada('Algoritmo Manual'));
document.getElementById('btn-ejecutar-predef').addEventListener('click', () => ejecutarVarianteSimulada('Clases Predefinidas (Scipy)'));
document.getElementById('btn-ejecutar-comp').addEventListener('click', () => ejecutarVarianteSimulada('Comparar Resultados'));

// ==========================================================
// 5. LÓGICA DEL PANEL DE CONFIGURACIÓN (AJUSTES)
// ==========================================================
const panelConfiguracion = document.getElementById('panel-configuracion');
const btnCerrarConfig = document.getElementById('btn-cerrar-config');
const btnConfigOpcion = document.querySelector('.btn-menu-item');

btnConfigOpcion.addEventListener('click', () => {
    panelConfiguracion.classList.add('mostrar');
    menuAjustes.classList.remove('show');
    btnAjustesPrincipal.setAttribute('aria-expanded', 'false');
});

btnCerrarConfig.addEventListener('click', () => {
    panelConfiguracion.classList.remove('mostrar');
});

// --- Tamaño de Letra ---
let nivelZoom = 100;
const zoomMinimo = 80;
const zoomMaximo = 130;
const valorLetraUi = document.getElementById('valor-letra');

document.getElementById('btn-letra-mas').addEventListener('click', () => {
    if (nivelZoom < zoomMaximo) { nivelZoom += 10; actualizarZoom(); }
});

document.getElementById('btn-letra-menos').addEventListener('click', () => {
    if (nivelZoom > zoomMinimo) { nivelZoom -= 10; actualizarZoom(); }
});

function actualizarZoom() {
    valorLetraUi.innerText = `${nivelZoom}%`;
    document.querySelector('.layout-principal').style.zoom = `${nivelZoom}%`;
}

// --- Cambio de Temas ---
const botonesTema = document.querySelectorAll('.btn-tema');
const cuerpoPagina = document.body;

botonesTema.forEach(boton => {
    boton.addEventListener('click', (e) => {
        botonesTema.forEach(b => b.classList.remove('activo'));
        e.target.classList.add('activo');

        const temaSeleccionado = e.target.getAttribute('data-tema');
        cuerpoPagina.classList.remove('tema-compañero', 'tema-oceano');

        if (temaSeleccionado === 'compañero') cuerpoPagina.classList.add('tema-compañero');
        else if (temaSeleccionado === 'oceano') cuerpoPagina.classList.add('tema-oceano');
    });
});

// ==========================================================
// 6. MOTOR DE TRADUCCIÓN (DICCIONARIO i18n)
// ==========================================================

const traducciones = {
    es: {
        tituloPrincipal: "ECUACIONES DIFERENCIALES",
        btnAjustes: "⚙️ Ajustes y más...",
        btnCambio: "🔄 Cambio",
        tituloEntrada: "Entrada",
        placeholderEdo: "Escribe tu EDO aquí...",
        tituloParametros: "Parámetros del Método:",
        btnResolver: "RESOLVER",
        tituloAjustes: "Ajustes de Interfaz"
    },
    en: {
        tituloPrincipal: "DIFFERENTIAL EQUATIONS",
        btnAjustes: "⚙️ Settings & more...",
        btnCambio: "🔄 Switch",
        tituloEntrada: "Input",
        placeholderEdo: "Type your ODE here...",
        tituloParametros: "Method Parameters:",
        btnResolver: "SOLVE",
        tituloAjustes: "Interface Settings"
    },
    pt: {
        tituloPrincipal: "EQUAÇÕES DIFERENCIAIS",
        btnAjustes: "⚙️ Configurações e mais...",
        btnCambio: "🔄 Mudar",
        tituloEntrada: "Entrada",
        placeholderEdo: "Digite sua EDO aqui...",
        tituloParametros: "Parâmetros do Método:",
        btnResolver: "RESOLVER",
        tituloAjustes: "Configurações de Interface"
    }
};

function cambiarIdioma(idiomaSeleccionado) {
    const diccionario = traducciones[idiomaSeleccionado];

    // Buscar todos los elementos en el HTML que tengan la etiqueta "data-i18n"
    document.querySelectorAll('[data-i18n]').forEach(elemento => {
        const clave = elemento.getAttribute('data-i18n');
        
        // Si la traducción existe en nuestro diccionario para esa palabra
        if (diccionario[clave]) {
            // Si es la cajita de texto, cambiamos el texto fantasma (placeholder)
            if (elemento.tagName === 'INPUT') {
                elemento.placeholder = diccionario[clave];
            } else {
                // Si es un título o botón, cambiamos el texto normal
                elemento.innerText = diccionario[clave];
            }
        }
    });
}

// --- Lógica: Cambio de Idioma ---
document.getElementById('select-idioma').addEventListener('change', (e) => {
    const idioma = e.target.value; // Agarra 'es', 'en' o 'pt'
    cambiarIdioma(idioma); // Ejecuta el motor de traducción
});
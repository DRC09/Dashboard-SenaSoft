const urlDatos = 'datos_aprendices.json';
let datosOriginales = [];
let datosFiltrados = [];

const selectModalidad = document.getElementById('filtroModalidad');
const selectPrograma  = document.getElementById('filtroPrograma');
const selectNivel     = document.getElementById('filtroNivel');
const contTarjetas    = document.getElementById('tarjetasIndicadores');
const divProgramas    = document.getElementById('graficaProgramas');
const divModalidad    = document.getElementById('graficaModalidad');
const divNivel        = document.getElementById('graficaNivel');
const cuerpoTablaProg = document.getElementById('tablaProgramas');
const btnLimpiar      = document.getElementById('btnLimpiar');
const btnRecargar     = document.getElementById('btnRecargar');
const divMensajeError = document.getElementById('mensajeError');

document.addEventListener('DOMContentLoaded', function(){
    cargarDatos();
    registrarEventos();
});
function cargarDatos(){
    divMensajeError.textContent = '';
    
    fetch(urlDatos)
        .then(function(respuesta){
            if(!respuesta.ok){
                throw new Error('No se pudo cargar el JSON de aprendices');
            }
            return respuesta.json();
        })
        .then(function(datos){
            datosOriginales = datos;
            datosFiltrados = datosOriginales.slice();
            construirFiltros(datosOriginales);
            recalcularYRenderizar();
        })
        .catch(function(error){
            console.error(error);
            divMensajeError.textContent = error.message;
        });
};
function registrarEventos(){
    selectModalidad.addEventListener('change', aplicarFiltros);
    selectPrograma .addEventListener('change', aplicarFiltros);
    selectNivel    .addEventListener('change', aplicarFiltros);
    btnLimpiar.addEventListener('click', function(){
        selectModalidad.value = '';
        selectPrograma.value  = '';
        selectNivel.value     = '';
        aplicarFiltros();
    });
    btnRecargar.addEventListener('click', function(){
        cargarDatos();
    });
};
function aplicarFiltros(){
    const vModalidad = selectModalidad.value;
    const vPrograma  = selectPrograma.value;
    const vNivel     = selectNivel.value;

    datosFiltrados = datosOriginales.filter(function(item){
        const okModalidad = vModalidad === '' || item['MODALIDAD_FORMACION'] === vModalidad;
        const okPrograma  = vPrograma  === '' || item['NOMBRE_PROGRAMA_FORMACION'] === vPrograma;
        const okNivel     = vNivel     === '' || item['NIVEL_FORMACION'] === vNivel;
        return okModalidad && okPrograma && okNivel;
    });
    recalcularYRenderizar();
};

function recalcularYRenderizar(){
    imprimirTarjetas();
    imprimirGraficaProgramas();
    imprimirGraficaModalidad();
    imprimirGraficaNivel();
    imprimirTablaProgramas();
};

    // =====================
    // Filtros dinámicos
    // =====================
function construirFiltros(datos){
    const setModalidad = new Set();
    const setPrograma  = new Set();
    const setNivel     = new Set();

    datos.forEach(function(d){
        if (d['MODALIDAD_FORMACION'])        setModalidad.add(d['MODALIDAD_FORMACION']);
        if (d['NOMBRE_PROGRAMA_FORMACION'])  setPrograma.add(d['NOMBRE_PROGRAMA_FORMACION']);
        if (d['NIVEL_FORMACION'])            setNivel.add(d['NIVEL_FORMACION']);
    });

    llenarSelect(selectModalidad, Array.from(setModalidad).sort());
    llenarSelect(selectPrograma,  Array.from(setPrograma ).sort());
    llenarSelect(selectNivel,     Array.from(setNivel    ).sort());
};

function llenarSelect(select, opciones){
    const valorActual = select.value;
    while (select.options.length > 1) { select.remove(1); }
    opciones.forEach(function(op){
        const option = document.createElement('option');
        option.value = op;
        option.textContent = op;
        select.appendChild(option);
    });
    select.value = valorActual;
};

    // =====================
    // Tarjetas (indicadores)
    // =====================
function imprimirTarjetas(){
    contTarjetas.innerHTML = '';

    const totalAprendices = sumarCampo('TOTAL_APRENDICES');
    const totalFemeninos  = sumarCampo('TOTAL_APRENDICES_FEMENINOS');
    const totalMasculinos = sumarCampo('TOTAL_APRENDICES_MASCULINOS');
    const totalNoBinario  = sumarCampo('TOTAL_APRENDICES_NOBINARIO');
    const totalActivos    = sumarCampo('TOTAL_APRENDICES_ACTIVOS');

    const tarjetas = [
        { titulo: 'Aprendices Totales',   valor: totalAprendices },
        { titulo: 'Aprendices Femeninos', valor: totalFemeninos  },
        { titulo: 'Aprendices Masculinos',valor: totalMasculinos },
        { titulo: 'Aprendices No Binarios', valor: totalNoBinario },
        { titulo: 'Aprendices Activos',   valor: totalActivos }
    ];

    tarjetas.forEach(function(t){
        const col  = document.createElement('div');
        col.className = 'col-6 col-lg-4';

        const card = document.createElement('div');
        card.className = 'card shadow-sm';
        col.appendChild(card);

        const body = document.createElement('div');
        body.className = 'card-body';
        card.appendChild(body);

        const h = document.createElement('h3');
        h.className = 'h6 text-muted mb-1';
        h.textContent = t.titulo;
        body.appendChild(h);

        const p = document.createElement('p');
        p.className = 'display-6 mb-0';
        p.textContent = t.valor;
        body.appendChild(p);

        contTarjetas.appendChild(col);
    });
};

function sumarCampo(nombreCampo){
    let total = 0;
    datosFiltrados.forEach(function(item){
        const v = Number(item[nombreCampo]) || 0;
        total += v;
    });
    return total;
};

    // =====================
    // Gráficas con barras Bootstrap
    // =====================
function imprimirGraficaProgramas(){
    const conteos  = contarPor('NOMBRE_PROGRAMA_FORMACION');
    const parejas  = Object.entries(conteos).sort(function(a,b){ return b[1]-a[1]; });
    const top10    = parejas.slice(0, 10);

    divProgramas.innerHTML = '';
    const max = conteoMax(parejas);
    top10.forEach(function([nombre, cant]){
        divProgramas.appendChild(crearFilaBarra(nombre, cant, max));
    });
};

function imprimirGraficaModalidad(){
    const conteos = contarPor('MODALIDAD_FORMACION');
    const pares   = Object.entries(conteos).sort(function(a,b){ return b[1]-a[1]; });

    divModalidad.innerHTML = '';
    const max = conteoMax(pares);
    pares.forEach(function([nombre, cant]){
        divModalidad.appendChild(crearFilaBarra(nombre, cant, max));
    });
};

function imprimirGraficaNivel(){
    const conteos = contarPor('NIVEL_FORMACION');
    const pares   = Object.entries(conteos).sort(function(a,b){ return b[1]-a[1]; });

    divNivel.innerHTML = '';
    const max = conteoMax(pares);
    pares.forEach(function([nombre, cant]){
        divNivel.appendChild(crearFilaBarra(nombre, cant, max));
    });
};

function contarPor(campo){
    const contador = {};
    datosFiltrados.forEach(function(item){
        const clave = item[campo] || '(Sin dato)';
        if(!contador[clave]) contador[clave] = 0;
        // Cada fila del Excel = una ficha/grupo
        contador[clave] += 1;
    });
    return contador;
};

function conteoMax(parejas){
    let max = 1;
    parejas.forEach(function(p){
        if (p[1] > max) max = p[1];
    });
    return max;
};

function crearFilaBarra(etiqueta, valor, maximo){
    const cont = document.createElement('div');
    cont.className = 'mb-2';

    const fila = document.createElement('div');
    fila.className = 'd-flex justify-content-between';
    cont.appendChild(fila);

    const nombre = document.createElement('span');
    nombre.textContent = etiqueta;
    nombre.className = 'me-2';
    fila.appendChild(nombre);

    const numero = document.createElement('strong');
    numero.textContent = valor;
    fila.appendChild(numero);

    const barra = document.createElement('div');
    barra.className = 'progress';
    const pct = Math.round((valor / maximo) * 100);

    const barraInt = document.createElement('div');
    barraInt.className = 'progress-bar';
    barraInt.style.width = pct + '%';
    barraInt.setAttribute('aria-valuenow', String(pct));
    barraInt.setAttribute('aria-valuemin', '0');
    barraInt.setAttribute('aria-valuemax', '100');
    barraInt.textContent = pct + '%';

    barra.appendChild(barraInt);
    cont.appendChild(barra);

    return cont;
};

function imprimirTablaProgramas(){
    const conteos = contarPor('NOMBRE_PROGRAMA_FORMACION');
    const filas   = Object.entries(conteos).sort(function(a,b){ return b[1]-a[1]; });

    cuerpoTablaProg.innerHTML = '';
    filas.forEach(function([prog, cant]){
        const tr  = document.createElement('tr');

        const td1 = document.createElement('td');
        td1.textContent = prog;
        tr.appendChild(td1);

        const td2 = document.createElement('td');
        td2.textContent = cant;
        td2.className = 'text-end';
        tr.appendChild(td2);

        cuerpoTablaProg.appendChild(tr);
    });
};

// ===== Expresiones regulares =====
const regexCodigo = /^CV-\d{4}-\d{3}$/;   // CV-AAAA-NNN, por ejemplo CV-2026-004

// ===== Reglas de negocio =====
// Códigos que ya existen en el listado (un código no puede repetirse)
const CODIGOS_EXISTENTES = ['CV-2025-007', 'CV-2026-001', 'CV-2026-002', 'CV-2026-003', 'CV-2024-004'];
const DURACION_MAXIMA_ANIOS = 5;

// Fecha de hoy en formato AAAA-MM-DD (hora local, no UTC)
function fechaHoy() {
    const d = new Date();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mes}-${dia}`;
}

// Evita años absurdos que el campo de fecha sí permite escribir
function fechaFueraDeRango(valor) {
    return valor < '2000-01-01' || valor > '2100-12-31';
}

// ---------- Una función de validación por campo ----------
// Devuelve el mensaje de error, o "" si el valor es válido.

function validarCodigo(valor) {
    const error = isNull(valor, 'El código del convenio es obligatorio.');
    if (error) return error;

    if (!regexCodigo.test(valor)) {
        return 'El código debe tener el formato CV-AAAA-NNN, por ejemplo CV-2026-004.';
    }

    if (CODIGOS_EXISTENTES.includes(valor)) return 'Ya existe un convenio con ese código.';

    return '';
}

function validarEntidad(valor) {
    const error = isNull(valor, 'Debe seleccionar una entidad receptora.');
    if (error) return error;

    // Regla de negocio: no se firma un convenio con una entidad inactiva
    const opcion = document.getElementById('entidad').selectedOptions[0];
    if (opcion.dataset.estado === 'inactiva') {
        return 'No se puede registrar un convenio con una entidad inactiva.';
    }

    return '';
}

function validarFechaInicio(valor) {
    const error = isNull(valor, 'La fecha de inicio es obligatoria.');
    if (error) return error;

    if (fechaFueraDeRango(valor)) return 'La fecha de inicio debe estar entre los años 2000 y 2100.';

    return '';
}

function validarFechaFin(valor) {
    const error = isNull(valor, 'La fecha de fin es obligatoria.');
    if (error) return error;

    if (fechaFueraDeRango(valor)) return 'La fecha de fin debe estar entre los años 2000 y 2100.';

    // Reglas entre campos: el fin debe ser posterior al inicio y no superar la duración máxima
    const inicio = document.getElementById('fechaInicio').value;
    if (inicio) {
        if (valor <= inicio) return 'La fecha de fin debe ser posterior a la fecha de inicio.';

        const limite = (Number(inicio.slice(0, 4)) + DURACION_MAXIMA_ANIOS) + inicio.slice(4);
        if (valor > limite) return `El convenio no puede durar más de ${DURACION_MAXIMA_ANIOS} años.`;
    }

    return '';
}

function validarEstado(valor) {
    const error = isNull(valor, 'Debe seleccionar un estado.');
    if (error) return error;

    // Regla entre campos: el estado debe ser coherente con la fecha de fin
    const fin = document.getElementById('fechaFin').value;
    if (fin) {
        const hoy = fechaHoy();

        if (valor === 'vigente' && fin < hoy) {
            return 'Un convenio cuya fecha de fin ya pasó no puede estar «Vigente».';
        }
        if (valor === 'vencido' && fin >= hoy) {
            return 'Un convenio solo puede estar «Vencido» si su fecha de fin ya pasó.';
        }
    }

    return '';
}

function validarCarreras(valor) {
    // "valor" trae las carreras marcadas separadas por comas (ver más abajo)
    return isNull(valor, 'Debe seleccionar al menos una carrera.');
}

// ===== Grupo de casillas =====
// Las casillas no tienen un único "value". Se le da al contenedor una propiedad
// "value" que devuelve las carreras marcadas, para validarlo como cualquier campo.
const grupoCarreras = document.getElementById('carreras');
Object.defineProperty(grupoCarreras, 'value', {
    get() {
        return [...grupoCarreras.querySelectorAll('input[type="checkbox"]:checked')]
            .map((casilla) => casilla.value)
            .join(',');
    }
});

// ===== Relación id del campo -> su función =====
const reglas = {
    codigo: validarCodigo,
    entidad: validarEntidad,
    fechaInicio: validarFechaInicio,
    fechaFin: validarFechaFin,
    estado: validarEstado,
    carreras: validarCarreras
};

const validarCampo = iniciarValidacion({
    formId: 'formConvenio',
    reglas: reglas,
    textoExito: 'El convenio se registró correctamente.'
});

// ===== Campos que dependen de otros: se revalidan al cambiar =====
document.getElementById('fechaInicio').addEventListener('change', () => {
    if (document.getElementById('fechaFin').value !== '') validarCampo('fechaFin');
});

document.getElementById('fechaFin').addEventListener('change', () => {
    if (document.getElementById('estado').value !== '') validarCampo('estado');
});

// Al marcar o desmarcar una carrera se valida el grupo en el momento
grupoCarreras.addEventListener('change', () => validarCampo('carreras'));

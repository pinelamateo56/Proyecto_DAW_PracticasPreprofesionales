// ===== REGLAS DE NEGOCIO =====
const MAX_TAMANO_MB = 10;
const MAX_TAMANO_BYTES = MAX_TAMANO_MB * 1024 * 1024;
const EXTENSIONES_PERMITIDAS = ["pdf", "doc", "docx"];

function validarNombreDocumento(valor) {
    const errorObligatorio = isNull(valor, "El nombre del documento es obligatorio.");
    if (errorObligatorio) return errorObligatorio;

    const errorMinimo = validarMinimo(valor, 5, "El nombre del documento debe tener al menos 5 caracteres.");
    if (errorMinimo) return errorMinimo;

    return "";
}

function validarConvenio(valor) {
    return isNull(valor, "Debe seleccionar un convenio asociado.");
}

function validarTipo(valor) {
    return isNull(valor, "Debe seleccionar un tipo de documento.");
}

function validarFechaCarga(valor) {
    const errorObligatorio = isNull(valor, "La fecha de carga es obligatoria.");
    if (errorObligatorio) return errorObligatorio;

    // Obtener fecha actual en formato YYYY-MM-DD local (sin desfase de zona horaria)
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");
    const fechaActual = `${anio}-${mes}-${dia}`;

    if (valor > fechaActual) {
        return "La fecha de carga no puede ser futura.";
    }

    return "";
}

function validarEstado(valor) {
    return isNull(valor, "Debe seleccionar un estado.");
}

function validarArchivo() {
    const inputArchivo = document.getElementById("archivo");

    // Si no se adjuntó ningún archivo, es válido (campo opcional)
    if (!inputArchivo || inputArchivo.files.length === 0) {
        return "";
    }

    const archivo = inputArchivo.files[0];
    const nombreArchivo = archivo.name.toLowerCase();
    const extension = nombreArchivo.split(".").pop();

    if (!EXTENSIONES_PERMITIDAS.includes(extension)) {
        return "Solo se permiten archivos en formato PDF o Word (.pdf, .doc, .docx).";
    }

    if (archivo.size > MAX_TAMANO_BYTES) {
        return `El archivo supera el peso máximo permitido de ${MAX_TAMANO_MB} MB.`;
    }

    return "";
}

// ===== RELACIÓN ENTRE ID DEL CAMPO Y SU FUNCIÓN =====
const reglas = {
    nombreDocumento: validarNombreDocumento,
    convenio: validarConvenio,
    tipo: validarTipo,
    fechaCarga: validarFechaCarga,
    estado: validarEstado,
    archivo: validarArchivo
};

// ===== INICIALIZAR VALIDACIÓN =====
const validarCampo = iniciarValidacion({
    formId: "formDocumento",
    reglas: reglas,
    textoExito: "El documento de convenio se registró correctamente."
});

// Revalidar inmediatamente cuando el usuario selecciona o cambia un archivo
document.getElementById("archivo").addEventListener("change", () => {
    validarCampo("archivo");
});
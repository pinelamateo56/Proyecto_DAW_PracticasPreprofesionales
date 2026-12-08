// ===== Expresiones regulares propias de este formulario =====
const regexRazonSocial = /^[A-Za-zÁÉÍÓÚÜáéíóúüÑñ0-9 .,&'-]+$/;   // letras, números, espacios y . , & ' -
const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;               // algo@dominio.ext, sin espacios

// ===== Reglas de negocio =====
// Es un contacto institucional: no se aceptan correos personales gratuitos
const DOMINIOS_PERSONALES = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'live.com'];

// ---------- Una función de validación por campo ----------
// Devuelve el mensaje de error, o "" si el valor es válido.

function validarRazonSocial(valor) {
    let error = isNull(valor, 'La razón social es obligatoria.');
    if (error) return error;

    error = validarMinimo(valor, 3, 'La razón social debe tener al menos 3 caracteres.');
    if (error) return error;

    error = validarMaximo(valor, 100, 'La razón social no puede superar los 100 caracteres.');
    if (error) return error;

    if (!regexRazonSocial.test(valor)) {
        return "La razón social solo puede contener letras, números, espacios y los símbolos . , & ' -";
    }

    return '';
}

function validarRuc(valor) {
    let error = isNull(valor, 'El RUC es obligatorio.');
    if (error) return error;

    if (!regexNumero.test(valor)) return 'El RUC solo puede contener números, sin letras ni símbolos.';

    if (valor.length !== 13) return 'El RUC debe tener exactamente 13 dígitos.';

    // Los dos primeros dígitos son el código de provincia (01 a 24)
    const provincia = Number(valor.slice(0, 2));
    if (provincia < 1 || provincia > 24) {
        return 'Los dos primeros dígitos del RUC deben ser un código de provincia (01 a 24).';
    }

    // Tercer dígito: 6 = institución pública, 9 = empresa o sociedad privada
    if (!['6', '9'].includes(valor[2])) {
        return 'El tercer dígito del RUC debe ser 6 (institución pública) o 9 (empresa privada).';
    }

    if (!valor.endsWith('001')) return 'El RUC de una entidad debe terminar en 001.';

    return '';
}

function validarSector(valor) {
    const error = isNull(valor, 'Debe seleccionar un sector.');
    if (error) return error;

    // Regla entre campos: el sector debe ser coherente con el tercer dígito del RUC
    const ruc = document.getElementById('ruc').value.trim();
    if (regexNumero.test(ruc) && ruc.length >= 3) {
        const tercerDigito = ruc[2];

        if (valor === 'publico' && tercerDigito !== '6') {
            return 'Una entidad del sector público debe tener un RUC cuyo tercer dígito sea 6.';
        }
        if ((valor === 'privado' || valor === 'ong') && tercerDigito !== '9') {
            return 'Una entidad privada o ONG debe tener un RUC cuyo tercer dígito sea 9.';
        }
    }

    return '';
}

function validarCiudad(valor) {
    let error = isNull(valor, 'La ciudad es obligatoria.');
    if (error) return error;

    error = validarMinimo(valor, 3, 'La ciudad debe tener al menos 3 caracteres.');
    if (error) return error;

    error = validarMaximo(valor, 50, 'La ciudad no puede superar los 50 caracteres.');
    if (error) return error;

    if (!regexTexto.test(valor)) return 'La ciudad solo puede contener letras y espacios.';

    return '';
}

function validarContacto(valor) {
    let error = isNull(valor, 'El nombre de la persona de contacto es obligatorio.');
    if (error) return error;

    error = validarMinimo(valor, 5, 'El nombre de contacto debe tener al menos 5 caracteres.');
    if (error) return error;

    error = validarMaximo(valor, 60, 'El nombre de contacto no puede superar los 60 caracteres.');
    if (error) return error;

    if (!regexTexto.test(valor)) return 'El nombre de contacto solo puede contener letras y espacios.';

    if (valor.split(/\s+/).length < 2) return 'Ingrese al menos un nombre y un apellido.';

    return '';
}

function validarCorreo(valor) {
    let error = isNull(valor, 'El correo electrónico es obligatorio.');
    if (error) return error;

    error = validarMaximo(valor, 80, 'El correo no puede superar los 80 caracteres.');
    if (error) return error;

    if (!regexCorreo.test(valor)) return 'Ingrese un correo válido, por ejemplo contacto@empresa.com.';

    const dominio = valor.split('@')[1].toLowerCase();
    if (DOMINIOS_PERSONALES.includes(dominio)) {
        return 'Use un correo institucional: no se aceptan correos de gmail, hotmail, outlook, yahoo o live.';
    }

    return '';
}

function validarEstado(valor) {
    return isNull(valor, 'Debe seleccionar un estado.');
}

// ===== Relación id del campo -> su función =====
const reglas = {
    razonSocial: validarRazonSocial,
    ruc: validarRuc,
    sector: validarSector,
    ciudad: validarCiudad,
    contacto: validarContacto,
    correo: validarCorreo,
    estado: validarEstado
};

const validarCampo = iniciarValidacion({
    formId: 'formEntidad',
    reglas: reglas,
    textoExito: 'La entidad receptora se registró correctamente.'
});

// Si cambia el RUC, el sector elegido puede dejar de ser coherente: se revalida
document.getElementById('ruc').addEventListener('change', () => {
    if (document.getElementById('sector').value !== '') validarCampo('sector');
});

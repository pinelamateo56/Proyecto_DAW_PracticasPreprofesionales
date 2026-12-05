// ===== REGLAS DE NEGOCIO =====
const NOMBRE_MIN = 3;
const NOMBRE_MAX = 80;
const ENTIDAD_MIN = 3;
const ENTIDAD_MAX = 100;
const CARGO_MIN = 2;
const CARGO_MAX = 60;

function validarNombreTutor(valor) {
  const errorObligatorio = isNull(valor, "El nombre del tutor es obligatorio.");
  if (errorObligatorio) return errorObligatorio;

  const errorMinimo = validarMinimo(valor, NOMBRE_MIN, `El nombre debe tener al menos ${NOMBRE_MIN} caracteres.`);
  if (errorMinimo) return errorMinimo;

  const errorMaximo = validarMaximo(valor, NOMBRE_MAX, `El nombre no puede superar los ${NOMBRE_MAX} caracteres.`);
  if (errorMaximo) return errorMaximo;

  const errorRegex = validarRegexText(valor);
  if (errorRegex) return errorRegex;

  return "";
}

function validarEntidadReceptora(valor) {
  const errorObligatorio = isNull(valor, "La entidad receptora es obligatoria.");
  if (errorObligatorio) return errorObligatorio;

  const errorMinimo = validarMinimo(valor, ENTIDAD_MIN, `La entidad debe tener al menos ${ENTIDAD_MIN} caracteres.`);
  if (errorMinimo) return errorMinimo;

  const errorMaximo = validarMaximo(valor, ENTIDAD_MAX, `La entidad no puede superar los ${ENTIDAD_MAX} caracteres.`);
  if (errorMaximo) return errorMaximo;

  return "";
}

function validarCargoTutor(valor) {
  const errorObligatorio = isNull(valor, "El cargo es obligatorio.");
  if (errorObligatorio) return errorObligatorio;

  const errorMinimo = validarMinimo(valor, CARGO_MIN, `El cargo debe tener al menos ${CARGO_MIN} caracteres.`);
  if (errorMinimo) return errorMinimo;

  const errorMaximo = validarMaximo(valor, CARGO_MAX, `El cargo no puede superar los ${CARGO_MAX} caracteres.`);
  if (errorMaximo) return errorMaximo;

  const errorRegex = validarRegexText(valor);
  if (errorRegex) return errorRegex;

  return "";
}

function validarCorreoTutor(valor) {
  const errorObligatorio = isNull(valor, "El correo electrónico es obligatorio.");
  if (errorObligatorio) return errorObligatorio;

  const texto = String(valor).trim();
  const patronCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!patronCorreo.test(texto)) {
    return "Ingrese un correo electrónico válido.";
  }

  return "";
}

function validarEstadoTutor(valor) {
  const errorObligatorio = isNull(valor, "Debe seleccionar un estado.");
  if (errorObligatorio) return errorObligatorio;

  return "";
}

// ==== RELACIÓN ENTRE ID DEL CAMPO Y SU FUNCIÓN ======

const reglas = {
  nombreTutor: validarNombreTutor,
  entidadReceptora: validarEntidadReceptora,
  cargoTutor: validarCargoTutor,
  correoTutor: validarCorreoTutor,
  estadoTutor: validarEstadoTutor
};

// ===== INICIALIZAR VALIDACIÓN DEL FORMULARIO =====

iniciarValidacion({
  formId: "formTutorEmpresarial",
  reglas: reglas,
  textoExito: "El tutor empresarial se registró correctamente."
});
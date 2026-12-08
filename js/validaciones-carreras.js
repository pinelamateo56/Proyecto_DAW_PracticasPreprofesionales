
// ===== REGLAS DE NEGOCIO =====
const HORAS_MIN = 40; 
const HORAS_MAX = 320;

function validarNombre(valor) {
  // Guardamos el resultado y si hay error (no está vacío), lo retornamos de inmediato
  const errorObligatorio = isNull(valor, "El nombre de la carrera es obligatorio.");
  if (errorObligatorio) return errorObligatorio;

  const errorMinimo = validarMinimo (valor, 3, "El nombre debe tener al menos 3 caracteres. "); 
  if (errorMinimo) return errorMinimo; 

  const errorMaximo = validarMaximo (valor, 60, "El nombre no puede superar los 60 caracteres. "); 
  if (errorMaximo) return errorMaximo; 

  const errorRegex = validarRegexText(valor);
  if (errorRegex) return errorRegex;

  return ""; // Todo válido
}


function validarFacultad(valor){
  // Guardamos el resultado y si hay error (no está vacío), lo retornamos de inmediato
  const isEmpty = isNull(valor, "La facultad es obligatorio.");
  if (isEmpty) return isEmpty;

  const errorMinimo = validarMinimo (valor, 5, "El facultad debe tener al menos 5 caracteres. "); 
  if (errorMinimo) return errorMinimo; 

  const errorMaximo = validarMaximo (valor, 80, "El facultad no puede superar los 80 caracteres. "); 
  if (errorMaximo) return errorMaximo; 

  const errorRegex = validarRegexText(valor);
  if (errorRegex) return errorRegex;

  return ""; // Todo válido
}

function validarHoras (valor){
    const errorObligatorio = isNull(valor, "Las horas practicas son obligatorias. "); 
    if (errorObligatorio) return errorObligatorio; 

    const errorRegex = validarRegexNumber(valor); 
    if (errorRegex) return errorRegex; 

    const horas = Number(valor); 

    if(horas < HORAS_MIN) return `Las horas deben ser como mínimo ${HORAS_MIN}. `; 
    if(horas > HORAS_MAX) return `Las horas deben ser como maximo ${HORAS_MAX}. `; 
    
    return ""; 
}

function validarEstado (valor){
    const isEmpty = isNull (valor, "Debe seleccionar un estado. "); 
    if(isEmpty) return isEmpty; 

    return ""; 
}

// ==== RELACIÓN ENTRE ID DEL CAMPO Y SU FUNCION ======

const reglas = {
    nombre: validarNombre, 
    facultad: validarFacultad,
    horas: validarHoras, 
    estado: validarEstado
}; 

// ===== FUNCIÓN GENERICA: VALIDA UN CAMPO Y MUESTRA SU ERROR =====

iniciarValidacion({
  formId: "formCarrera", 
  reglas: reglas, 
  textoExito: "La carrera se registró correctamente. "
}); 
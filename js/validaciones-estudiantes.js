
// REGLAS DE NEGOCIO
// que tutores pertencen a cada entidad
const tutoresPorEntidad = {
    "clinica-santa-elena": ["ana-ayala"],
    "municipio-guayaquil": ["ivan-zambrano"],
    "servicios-andinos": ["marco-villon"],
    "claro": ["rosa-pita"]
};

function validarEstudiante(valor){
    return isNull(valor, "No se cargaron los datos del estudiante. "); 
}

function validarCarrrera(valor){
    return isNull(valor, "No se cargó la carrera del estudiante. "); 
}

function validarEntidad(valor){
    return isNull(valor, "Debe seleccionar una entidad receptora. ");
}

function validarTutor(valor){
    const isEmpty = isNull(valor, "Debe seleccionar un tutor empresarial"); 

    if (isEmpty) return isEmpty; 

    const entidad = document.getElementById("entidad").value; 

    if (entidad === "") return "Primero seleccione la entidad receptora. "; 

    const tutoresPermitidos = tutoresPorEntidad[entidad] || [];

    if (!tutoresPermitidos.includes(valor)) {
        return "El tutor seleccionado no pertenece a la entidad receptora elegida.";
    }

    return ""; 
}

function validarEstado (valor){
    const isEmpty = isNull(valor, "Debe seleccionar un estado"); 

    if (isEmpty) return isEmpty; 

    if (valor === "sin-asignar"){
        return "Al realizar una asignación el estado no puede ser <<Sin asignar>>. "; 
    }

    return ""; 
}

// ===== reglas id del campo y su funcion

const reglas = {
    estudiante: validarEstudiante, 
    carrera: validarCarrrera, 
    entidad: validarEntidad, 
    tutor: validarTutor, 
    estado: validarEstado
}

const validarCampo = iniciarValidacion({
    formId: "formEstudiante", 
    reglas: reglas, 
    textoExito: "La asignación se realizo correctamente"
}); 

// Si cambia la entidad, el tutor elegido puede dejar de ser válido: se revalida

document.getElementById("entidad").addEventListener("change", () =>{
    if (document.getElementById("tutor").value !== "") validarCampo("tutor"); 
}); 


// ========= EXPRESIONES REGULARES =======

const regexTexto = /^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/; // Solo letras y espacios
const regexNumero = /^[0-9]+$/; // solo numeros

//UNA FUNCION DE VALIDACIÓN POR CAMPO ===

// DEVUELVE EL MENSAJE DE ERROR, O "" SI EL VALOR ES VALIDO
// 1. Funciones auxiliares (devuelven el mensaje de error o "" si está bien)
function isNull(valor, mensaje) {
  if (!valor || valor.trim() === "") {
    return mensaje;
  }
  return "";
}

function validarRegexText(valor) {
  if (!regexTexto.test(valor)) {
    return `solo puede contener letras y espacios.`;
  }
  return "";
}

function validarRegexNumber(valor) {
  if (!regexNumero.test(valor)) {
    return `solo puede contener números enteros, sin letras ni símbolos. `;
  }
  return "";
}

function validarMinimo(valor, minimo, mensaje) {
  if (valor.length < minimo) return mensaje;
  return "";
}

function validarMaximo(valor, maximo, mensaje) {
  if (valor.length > maximo) return mensaje;
  return "";
}

//========= motor reutilizable: conecta las reglas de un formulario con la pantalla =====

function iniciarValidacion({formId, reglas, textoExito}){

    const formulario = document.getElementById(formId); 
    const mensajeExito = document.getElementById("mensaje-exito"); 

    // Valida un campo y muestra u oculta su error
    function validarCampo(id){
        const campo = document.getElementById(id); 
        const mensaje = reglas[id](campo.value.trim()); 

        document.getElementById("error-" + id).textContent = mensaje; 
        campo.classList.toggle("invalido", mensaje !== ""); 

        return mensaje ===""; 
    }

    // Validación en tiempo real
    Object.keys(reglas).forEach((id) =>{
        const campo = document.getElementById(id); 

        campo.addEventListener("blur", () => validarCampo(id)); 
        campo.addEventListener("input", () =>{
            if(campo.classList.contains("invalido")) validarCampo(id); 
        }); 
    });

    //Envio
    formulario.addEventListener("submit", (evento) =>{

        evento.preventDefault(); 

        let primerInvalido = null; 

        Object.keys(reglas).forEach((id) =>{
            if(!validarCampo(id) && primerInvalido === null) primerInvalido = id; 
        }); 

        if (primerInvalido === null) {
            mensajeExito.textContent = textoExito;
            mensajeExito.classList.add("visible");
            formulario.reset();
        } else {
            mensajeExito.classList.remove("visible");
            document.getElementById(primerInvalido).focus();
        }
    }); 

    return validarCampo; // se devuelve por si el formulario necesita revalidar un campo
}
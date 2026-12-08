// Clave única usada en localStorage para la lista de tutores entre páginas y recargas
const CLAVE_TUTORES = "tutoresEmpresariales_v1";

// Registros iniciales de prueba cuando aún no existe información guardada en localStorage
const tutoresBase = [
    {
        nombre: "Marco Villón",
        entidad: "Servicios Andinos S.A.",
        cargo: "Jefe de TI",
        correo: "mvillon@andinos.example",
        estado: "activo"
    },
    {
        nombre: "Rosa Pita",
        entidad: "AgroSur S.A.",
        cargo: "Contadora general",
        correo: "rpita@agrosur.example",
        estado: "activo"
    }
];

// Recupera los tutores desde localStorage o inicializa con tutoresBase si es la primera vez
function obtenerTutores() {
    const guardados = localStorage.getItem(CLAVE_TUTORES);
    if (!guardados) {
        // JSON.stringify convierte el arreglo de objetos a texto para guardarlo en localStorage
        localStorage.setItem(CLAVE_TUTORES, JSON.stringify(tutoresBase));
        return [...tutoresBase];
    }
    // JSON.parse vuelve a convertir el texto guardado en un arreglo utilizable en JavaScript
    return JSON.parse(guardados);
}

// Guarda el arreglo actualizado de tutores en localStorage
function guardarTutores(listaTutores) {
    localStorage.setItem(CLAVE_TUTORES, JSON.stringify(listaTutores));
}

// Estado en memoria sincronizado con localStorage
let tutores = obtenerTutores();

// Espera a que todo el HTML (DOM) esté cargado antes de buscar elementos y asignar eventos
document.addEventListener("DOMContentLoaded", function () {
    const formulario = document.getElementById("formTutorEmpresarial");
    const formEditar = document.getElementById("formEditarTutor");
    const btnCancelarEdicion = document.getElementById("btnCancelarEdicion");
    const tabla = document.getElementById("tablaTutores");
    const buscarInput = document.getElementById("buscarTutor");
    const filtroEstado = document.getElementById("filtroEstado");

    // --- OPERACIÓN CREATE (Registro desde RegistroTutoresEmpresariales.html) ---
    if (formulario) {
        formulario.addEventListener("submit", function (event) {
            // Evita que el formulario recargue la página al enviarse
            event.preventDefault();
            limpiarErrores("formTutorEmpresarial", "mensaje");

            // Valida los campos del formulario de registro y devuelve un objeto si todo es válido
            const datos = leerYValidarCampos({
                nombreId: "nombreTutor",
                entidadId: "entidadReceptora",
                cargoId: "cargoTutor",
                correoId: "correoTutor",
                estadoId: "estadoTutor",
                errNombreId: "errorNombreTutor",
                errEntidadId: "errorEntidadReceptora",
                errCargoId: "errorCargoTutor",
                errCorreoId: "errorCorreoTutor",
                errEstadoId: "errorEstadoTutor",
                mensajeId: "mensaje"
            });

            // Si hubo errores de validación, leerYValidarCampos retorna null y detenemos el guardado
            if (!datos) return;

            // Agrega el nuevo tutor, persiste en localStorage y limpia el formulario
            tutores.push(datos);
            guardarTutores(tutores);

            mostrarMensajeEn("mensaje", "Registro exitoso. Tutor guardado: " + datos.nombre, "success");
            formulario.reset();
            limpiarErrores("formTutorEmpresarial");

            // Si la tabla existe en la misma vista, la refresca de inmediato
            if (tabla) {
                mostrarTutores();
            }
        });
    }

    // --- OPERACIÓN UPDATE (Actualización desde el panel en TutoresEmpresariales.html) ---
    if (formEditar) {
        formEditar.addEventListener("submit", function (event) {
            event.preventDefault();
            limpiarErrores("formEditarTutor", "mensajeEdicion");

            // Recupera el correo original para identificar qué registro se estaba editando
            const correoOriginal = document.getElementById("editCorreoOriginal").value;
            const datos = leerYValidarCampos({
                nombreId: "editNombreTutor",
                entidadId: "editEntidadReceptora",
                cargoId: "editCargoTutor",
                correoId: "editCorreoTutor",
                estadoId: "editEstadoTutor",
                errNombreId: "errorEditNombre",
                errEntidadId: "errorEditEntidad",
                errCargoId: "errorEditCargo",
                errCorreoId: "errorEditCorreo",
                errEstadoId: "errorEditEstado",
                mensajeId: "mensajeEdicion"
            });

            if (!datos) return;

            // Busca el índice del registro y reemplaza sus datos por los editados
            const indice = tutores.findIndex(function (tutor) {
                return tutor.correo === correoOriginal;
            });

            if (indice !== -1) {
                tutores[indice] = datos;
                guardarTutores(tutores);
                mostrarTutores();
                cerrarPanelEdicion();
            }
        });
    }

    // Cierra y limpia el panel de edición al pulsar Cancelar
    if (btnCancelarEdicion) {
        btnCancelarEdicion.addEventListener("click", cerrarPanelEdicion);
    }

    // --- OPERACIÓN READ + FILTROS (Vista de listado TutoresEmpresariales.html) ---
    if (tabla) {
        mostrarTutores();

        // Filtra en tiempo real mientras se escribe en el buscador
        if (buscarInput) {
            buscarInput.addEventListener("input", mostrarTutores);
        }

        // Filtra la tabla cuando cambia el selector de estado (Todos / Activo / Inactivo)
        if (filtroEstado) {
            filtroEstado.addEventListener("change", mostrarTutores);
        }
    }
});

// Función reutilizable que lee los valores de un formulario (crear o editar) y aplica todas las reglas
function leerYValidarCampos(ids) {
    const inputNombre = document.getElementById(ids.nombreId);
    const selectEntidad = document.getElementById(ids.entidadId);
    const inputCargo = document.getElementById(ids.cargoId);
    const inputCorreo = document.getElementById(ids.correoId);
    const selectEstado = document.getElementById(ids.estadoId);

    // .trim() elimina espacios en blanco al inicio y al final
    const nombre = inputNombre.value.trim();
    const entidad = selectEntidad.value.trim();
    const cargo = inputCargo.value.trim();
    const correo = inputCorreo.value.trim();
    const estado = selectEstado.value.trim();

    let hayErrores = false;

    // Validación de nombre completo: obligatorio, mínimo 3 caracteres y formato de nombre válido
    if (nombre === "") {
        mostrarErrorCampo(inputNombre, ids.errNombreId, "El nombre completo es obligatorio.");
        hayErrores = true;
    } else if (nombre.length < 3) {
        mostrarErrorCampo(inputNombre, ids.errNombreId, "Ingrese al menos 3 caracteres.");
        hayErrores = true;
    } else if (!validarNombre(nombre)) {
        mostrarErrorCampo(inputNombre, ids.errNombreId, "Ingrese solo letras y espacios válidos.");
        hayErrores = true;
    }

    // Validación de entidad receptora: debe elegirse una opción distinta de vacío
    if (entidad === "") {
        mostrarErrorCampo(selectEntidad, ids.errEntidadId, "Seleccione una entidad receptora.");
        hayErrores = true;
    }

    // Validación de cargo: obligatorio, mínimo 2 caracteres y que contenga letras válidas
    if (cargo === "") {
        mostrarErrorCampo(inputCargo, ids.errCargoId, "El cargo es obligatorio.");
        hayErrores = true;
    } else if (cargo.length < 2) {
        mostrarErrorCampo(inputCargo, ids.errCargoId, "Ingrese al menos 2 caracteres.");
        hayErrores = true;
    } else if (!validarCargo(cargo)) {
        mostrarErrorCampo(inputCargo, ids.errCargoId, "El cargo debe contener letras válidas.");
        hayErrores = true;
    }

    // Validación de correo electrónico: obligatorio y compatible con la expresión regular de correo
    if (correo === "") {
        mostrarErrorCampo(inputCorreo, ids.errCorreoId, "El correo electrónico es obligatorio.");
        hayErrores = true;
    } else if (!validarCorreo(correo)) {
        mostrarErrorCampo(inputCorreo, ids.errCorreoId, "Ingrese un correo electrónico válido.");
        hayErrores = true;
    }

    // Validación de estado: obligatorio seleccionar Activo o Inactivo
    if (estado === "") {
        mostrarErrorCampo(selectEstado, ids.errEstadoId, "Seleccione un estado.");
        hayErrores = true;
    }

    // Si algún campo falló, muestra el mensaje general de error y devuelve null
    if (hayErrores) {
        mostrarMensajeEn(ids.mensajeId, "Por favor corrija los campos marcados antes de guardar.", "danger");
        return null;
    }

    // Si todo es correcto, devuelve el objeto limpio listo para guardar o actualizar
    return {
        nombre: nombre,
        entidad: entidad,
        cargo: cargo,
        correo: correo,
        estado: estado
    };
}

// Carga los datos del tutor seleccionado en el formulario de edición y muestra el panel
function abrirEdicion(correoTutor) {
    const tutor = tutores.find(function (item) {
        return item.correo === correoTutor;
    });
    const panel = document.getElementById("panelEditarTutor");

    if (!tutor || !panel) return;

    limpiarErrores("formEditarTutor", "mensajeEdicion");

    document.getElementById("editCorreoOriginal").value = tutor.correo;
    document.getElementById("editNombreTutor").value = tutor.nombre;
    document.getElementById("editEntidadReceptora").value = tutor.entidad;
    document.getElementById("editCargoTutor").value = tutor.cargo;
    document.getElementById("editCorreoTutor").value = tutor.correo;
    document.getElementById("editEstadoTutor").value = tutor.estado.toLowerCase();

    panel.style.display = "block";
    panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Oculta el panel de edición y restablece sus campos y mensajes
function cerrarPanelEdicion() {
    const panel = document.getElementById("panelEditarTutor");
    const formEditar = document.getElementById("formEditarTutor");
    if (panel) {
        panel.style.display = "none";
    }
    if (formEditar) {
        formEditar.reset();
        limpiarErrores("formEditarTutor", "mensajeEdicion");
    }
}

// --- OPERACIÓN DELETE (Elimina el tutor de la lista, actualiza localStorage y redibuja la tabla) ---
function eliminarTutor(correoTutor) {
    tutores = tutores.filter(function (item) {
        return item.correo !== correoTutor;
    });

    guardarTutores(tutores);
    mostrarTutores();
}

// Marca un campo con la clase .campo-error y escribe su mensaje debajo
function mostrarErrorCampo(campoElemento, idError, texto) {
    if (campoElemento) {
        campoElemento.classList.add("campo-error");
    }
    const elementoError = document.getElementById(idError);
    if (elementoError) {
        elementoError.textContent = texto;
    }
}

// Limpia bordes rojos, textos de error y mensajes generales dentro del formulario indicado
function limpiarErrores(formId, mensajeId) {
    const scope = formId ? document.getElementById(formId) : document;
    if (!scope) return;

    const campos = scope.querySelectorAll(".campo input, .campo select");
    campos.forEach(function (campo) {
        campo.classList.remove("campo-error");
    });

    const errores = scope.querySelectorAll(".error-campo");
    errores.forEach(function (error) {
        error.textContent = "";
    });

    if (mensajeId) {
        const msg = document.getElementById(mensajeId);
        if (msg) {
            msg.textContent = "";
            msg.className = "mensaje";
        }
    }
}

// Filtra los tutores según búsqueda y estado, genera las filas en la tabla y actualiza el contador
function mostrarTutores() {
    const tabla = document.getElementById("tablaTutores");
    const sinTutores = document.getElementById("sinTutores");
    const contador = document.getElementById("contadorRegistros");
    const textoBuscar = document.getElementById("buscarTutor")
        ? document.getElementById("buscarTutor").value.trim().toLowerCase()
        : "";
    const estadoSeleccionado = document.getElementById("filtroEstado")
        ? document.getElementById("filtroEstado").value.trim().toLowerCase()
        : "";

    if (!tabla) return;

    // Aplica filtros combinados de estado y texto en nombre, entidad, cargo o correo
    const filtrados = tutores.filter(function (tutor) {
        const coincideEstado = estadoSeleccionado === "" || tutor.estado.toLowerCase() === estadoSeleccionado;
        const coincideTexto =
            textoBuscar === "" ||
            tutor.nombre.toLowerCase().includes(textoBuscar) ||
            tutor.entidad.toLowerCase().includes(textoBuscar) ||
            tutor.cargo.toLowerCase().includes(textoBuscar) ||
            tutor.correo.toLowerCase().includes(textoBuscar);

        return coincideEstado && coincideTexto;
    });

    // Limpia el cuerpo de la tabla antes de renderizar los resultados actuales
    tabla.innerHTML = "";

    filtrados.forEach(function (tutor, indice) {
        const fila = document.createElement("tr");

        const celdaNumero = document.createElement("td");
        const celdaNombre = document.createElement("td");
        const celdaEntidad = document.createElement("td");
        const celdaCargo = document.createElement("td");
        const celdaCorreo = document.createElement("td");
        const celdaEstado = document.createElement("td");
        const celdaAcciones = document.createElement("td");

        // Crea la insignia visual de estado (Activo / Inactivo)
        const esActivo = tutor.estado.toLowerCase() === "activo";
        const badge = document.createElement("span");
        badge.className = "badge " + (esActivo ? "activo" : "inactivo");
        badge.textContent = esActivo ? "Activo" : "Inactivo";

        // Crea los botones de Editar y Eliminar para cada fila
        const divAcciones = document.createElement("div");
        divAcciones.className = "acciones-celda";

        const btnEditar = document.createElement("button");
        btnEditar.type = "button";
        btnEditar.className = "btn-editar";
        btnEditar.textContent = "Editar";
        btnEditar.addEventListener("click", function () {
            abrirEdicion(tutor.correo);
        });

        const btnEliminar = document.createElement("button");
        btnEliminar.type = "button";
        btnEliminar.className = "btn-eliminar";
        btnEliminar.textContent = "Eliminar";
        btnEliminar.addEventListener("click", function () {
            eliminarTutor(tutor.correo);
        });

        divAcciones.appendChild(btnEditar);
        divAcciones.appendChild(btnEliminar);

        celdaNumero.textContent = indice + 1;
        celdaNombre.textContent = tutor.nombre;
        celdaEntidad.textContent = tutor.entidad;
        celdaCargo.textContent = tutor.cargo;
        celdaCorreo.textContent = tutor.correo;
        celdaEstado.appendChild(badge);
        celdaAcciones.appendChild(divAcciones);

        fila.appendChild(celdaNumero);
        fila.appendChild(celdaNombre);
        fila.appendChild(celdaEntidad);
        fila.appendChild(celdaCargo);
        fila.appendChild(celdaCorreo);
        fila.appendChild(celdaEstado);
        fila.appendChild(celdaAcciones);

        tabla.appendChild(fila);
    });

    // Muestra el aviso de "sin resultados" solo cuando no hay filas coincidentes
    if (sinTutores) {
        sinTutores.style.display = filtrados.length === 0 ? "block" : "none";
    }

    // Actualiza el contador inferior con la cantidad filtrada vs. el total guardado
    if (contador) {
        contador.textContent = "Mostrando " + filtrados.length + " de " + tutores.length + " registros";
    }
}

// Muestra el mensaje general de error (danger) o éxito (success) en el contenedor indicado
function mostrarMensajeEn(idElemento, mensaje, tipo) {
    const mensajeDiv = document.getElementById(idElemento);
    if (!mensajeDiv) return;

    mensajeDiv.textContent = mensaje;
    mensajeDiv.className = "mensaje " + tipo;
}

// Expresión regular para nombres: permite letras (con tildes y ñ), espacios, apóstrofes, puntos y guiones
function validarNombre(nombre) {
    const regex = /^[A-Za-zÁÉÍÓÚáéíóúÑñüÜ\s'.-]+$/;
    return regex.test(nombre) && /[A-Za-zÁÉÍÓÚáéíóúÑñüÜ]/.test(nombre);
}

// Expresión regular para cargos: permite caracteres de cargo y exige al menos una letra
function validarCargo(cargo) {
    const regex = /^[A-Za-zÁÉÍÓÚáéíóúÑñüÜ0-9\s./()-]+$/;
    return regex.test(cargo) && /[A-Za-zÁÉÍÓÚáéíóúÑñüÜ]/.test(cargo);
}

// Expresión regular básica para validar estructura de correo electrónico (usuario@dominio.extensión)
function validarCorreo(correo) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(correo);
}
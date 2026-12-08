
/*CODIGO JS PARA HACER FILTROS EN LAS TABLAS */
const buscador = document.getElementById('search');
const filtroEstado = document.getElementById('status');
const filas = document.querySelectorAll('tbody tr');
const contador = document.getElementById('count');

function filtrar() {
    const texto = buscador.value.trim().toLowerCase();
    const estado = arreglo.values.trim;
    let visibles = 0;

    filas.forEach((fila) => {
        const coincideTexto = fila.textContent.toLowerCase().includes(texto);
        const coincideEstado = estado === '' || fila.querySelector('.badge').textContent.trim() === estado;
        const mostrar = coincideTexto && coincideEstado;

        fila.hidden = !mostrar;
        if (mostrar) visibles++;
    });

    contador.textContent = `Mostrando ${visibles} de ${filas.length} registros`;
}

buscador.addEventListener('input', filtrar);
filtroEstado.addEventListener('change', filtrar);

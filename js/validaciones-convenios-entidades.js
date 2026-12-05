
// Nombre de la página actual (convenios.html, entidades.html, ...)
const page = location.pathname.split('/').pop();
 
// Datos de ejemplo de cada listado (el último valor de cada fila es el estado)
const datasets = {
    'convenios.html': [
        ['CONV-2026-001', 'Convenio Marco Interinstitucional', 'Claro', '2026-09-15', '2027-09-15', 'Vigente'],
        ['CONV-2026-002', 'Convenio de cooperación académica', 'Municipio de Guayaquil', '2026-10-02', '2027-10-02', 'En revisión']
    ],
    'entidades.html': [
        ['Universidad de Guayaquil', '0990000001001', 'María López', 'contacto@ug.edu.ec', '04 2390000', 'Activa'],
        ['Claro Ecuador', '0990000002001', 'Carlos Pérez', 'convenios@claro.com.ec', '04 5000000', 'Activa']
    ],
    'tutores.html': [
        ['Andrea Mendoza', 'Claro Ecuador', 'Coordinadora de talento humano', 'andrea@claro.com.ec', '0991234567', 'Activo'],
        ['Luis Zambrano', 'Municipio de Guayaquil', 'Analista administrativo', 'luis@guayaquil.gob.ec', '0987654321', 'Activo']
    ]
};
 
let rows = datasets[page] || [];
 
const tbody = document.getElementById('rows');
const count = document.getElementById('count');
 
// Estado -> clase del badge (los colores están en estilosPracticas.css y modal.css)
function badgeClass(estado) {
    if (['Vigente', 'Activa', 'Activo'].includes(estado)) return 'activo';
    if (estado === 'En revisión') return 'en-curso';
    if (estado === 'Vencido') return 'vencido';
    if (['Inactiva', 'Inactivo'].includes(estado)) return 'inactivo';
    return 'sin-asignar';
}
 
// Dibuja la tabla aplicando buscador y filtro de estado
function render() {
    const q = (document.getElementById('search')?.value || '').toLowerCase();
    const st = document.getElementById('status')?.value || '';
    const filtered = rows.filter(r =>
        r.join(' ').toLowerCase().includes(q) && (!st || r[r.length - 1] === st)
    );
 
    tbody.innerHTML = filtered.length
        ? filtered.map(r => {
            const i = rows.indexOf(r);   // posición real en la lista completa
            const celdas = r.map((valor, j) => {
                if (j === r.length - 1) return `<td><span class="badge ${badgeClass(valor)}">${valor}</span></td>`;
                if (j === 0) return `<td class="nombre">${valor}</td>`;
                return `<td>${valor}</td>`;
            }).join('');
 
            return `<tr>${celdas}
                <td class="acciones">
                    <button class="btn-accion" title="Ver" onclick="verRow(${i})"><i class="bi bi-eye"></i></button>
                    <button class="btn-accion" title="Editar" onclick="editRow(${i})"><i class="bi bi-pencil-square"></i></button>
                </td></tr>`;
        }).join('')
        : '<tr><td class="vacio" colspan="7">No se encontraron registros.</td></tr>';
 
    count.textContent = `Mostrando ${filtered.length} de ${rows.length} registros`;
}
 
document.getElementById('search').addEventListener('input', render);
document.getElementById('status').addEventListener('change', render);
 
// ===== Modal =====
function openModal() { document.getElementById('modal').classList.add('show'); }
 
function closeModal() {
    document.getElementById('modal').classList.remove('show');
    document.getElementById('recordForm').reset();
}
 
function verRow(i) { alert('Registro: ' + rows[i][0]); }
 
function editRow(i) { alert('Puedes editar este registro desde el formulario de registro.'); }
 
// ===== Guardar un registro nuevo =====
document.getElementById('recordForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    let r;
 
    if (page === 'convenios.html') {
        r = [`CONV-2026-${String(rows.length + 1).padStart(3, '0')}`, f.get('name'), f.get('entity'), f.get('start'), f.get('end'), f.get('status')];
    } else if (page === 'entidades.html') {
        r = [f.get('name'), f.get('ruc'), f.get('representative'), f.get('email'), f.get('phone'), f.get('status')];
    } else {
        r = [f.get('name'), f.get('entity'), f.get('position'), f.get('email'), f.get('phone'), f.get('status')];
    }
 
    rows.push(r);
    render();
    closeModal();
});
 
render();
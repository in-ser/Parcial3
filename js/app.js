// Precios por categoría
const precios = {
    vip: 50.00,
    butaca: 30.00,
    general: 15.00
};

// Información de categorías
const categoriasInfo = {
    vip: { nombre: 'Puestos VIP' },
    butaca: { nombre: 'Puestos Butacas' },
    general: { nombre: 'Puestos Generales' }
};

let ventas = [];
let resumen = {
    vip: { cantidad: 0, total: 0 },
    butaca: { cantidad: 0, total: 0 },
    general: { cantidad: 0, total: 0 },
    totalBoletos: 0,
    totalDinero: 0
};

// Referencias al DOM
const formulario = document.getElementById('formulario-venta');
const inputCategoria = document.getElementById('categoria');
const inputCantidad = document.getElementById('cantidad');
const btnRegistrar = document.getElementById('btn-registrar');
const btnLimpiar = document.getElementById('btn-limpiar');
const btnImprimir = document.getElementById('btn-imprimir');
const resumenVentas = document.getElementById('resumen-ventas');

// Obtiene información de una categoría
function obtenerInfoCategoria(categoria) {
    return categoriasInfo[categoria] || { nombre: 'Desconocida' };
}

// Valida campos del formulario
function validarCampos(categoria, cantidad) {
    if (!precios.hasOwnProperty(categoria)) {
        mostrarNotificacion('Seleccione una categoría válida.', 'error');
        inputCategoria.focus();
        return false;
    }
    
    if (isNaN(cantidad) || cantidad < 1) {
        mostrarNotificacion('Ingrese una cantidad válida (mínimo 1).', 'error');
        inputCantidad.focus();
        return false;
    }
    
    if (cantidad > 1000) {
        mostrarNotificacion('Máximo 1000 boletos.', 'advertencia');
        inputCantidad.value = 1000;
        inputCantidad.focus();
        return false;
    }
    
    return true;
}

// Genera el HTML del ticket
function generarHTMLResumen() {
    if (resumen.totalBoletos === 0) {
        return '<div class="mensaje-vacio"><p>No hay ventas registradas aún</p><p style="font-size: 0.85rem; margin-top: 0.5rem;">Ingrese los datos en el formulario para comenzar</p></div>';
    }
    
    let htmlCategorias = '';
    for (const [clave, datos] of Object.entries(resumen)) {
        if (clave !== 'totalBoletos' && clave !== 'totalDinero') {
            const info = obtenerInfoCategoria(clave);
            const htmlCategoria = `
                <div class="tarjeta-categoria">
                    <div class="nombre-categoria">${info.nombre}</div>
                    <div class="detalle-categoria">
                        <span>Boletos:</span>
                        <strong>${datos.cantidad}</strong>
                    </div>
                    <div class="detalle-categoria">
                        <span>Acumulado:</span>
                        <strong style="color: #00d4ff;">$${datos.total.toFixed(2)}</strong>
                    </div>
                </div>
            `;
            htmlCategorias += htmlCategoria;
        }
    }
    
    const porcentajeVIP = resumen.totalDinero > 0 ? ((resumen.vip.total / resumen.totalDinero) * 100).toFixed(1) : 0;
    const porcentajeButaca = resumen.totalDinero > 0 ? ((resumen.butaca.total / resumen.totalDinero) * 100).toFixed(1) : 0;
    const porcentajeGeneral = resumen.totalDinero > 0 ? ((resumen.general.total / resumen.totalDinero) * 100).toFixed(1) : 0;
    
    const html = `
        <div class="resumen-categorias">
            ${htmlCategorias}
        </div>
        <hr class="separador-resumen">
        <div class="resumen-totales">
            <div class="fila-total">
                <span class="etiqueta-total">Total de Boletos</span>
                <span class="valor-total">${resumen.totalBoletos}</span>
            </div>
            <div class="fila-total">
                <span class="etiqueta-total">Ingresos Totales</span>
                <span class="valor-dinero">$${resumen.totalDinero.toFixed(2)}</span>
            </div>
            <div style="margin-top: 0.8rem; padding-top: 0.8rem; border-top: 1px solid rgba(0, 212, 255, 0.2); font-size: 0.85rem; color: var(--color-texto-secundario);">
                <div>VIP: ${porcentajeVIP}% | Butacas: ${porcentajeButaca}% | Generales: ${porcentajeGeneral}%</div>
            </div>
        </div>
    `;
    
    return html;
}

// Actualiza el ticket
function actualizarResumen() {
    resumenVentas.innerHTML = generarHTMLResumen();
    resumenVentas.style.animation = 'none';
    void resumenVentas.offsetWidth;
    resumenVentas.style.animation = '';
}

// Muestra notificaciones
function mostrarNotificacion(mensaje, tipo = 'error') {
    const notificacion = document.createElement('div');
    notificacion.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 0.6rem;
        font-weight: 500;
        z-index: 1000;
        animation: deslizarArriba 0.3s ease-out;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
        max-width: 90vw;
        word-wrap: break-word;
    `;
    
    if (tipo === 'error') {
        notificacion.style.background = 'linear-gradient(135deg, #ff4466 0%, #ff0055 100%)';
        notificacion.style.color = 'white';
    } else if (tipo === 'exito') {
        notificacion.style.background = 'linear-gradient(135deg, #00ff88 0%, #00cc66 100%)';
        notificacion.style.color = '#000';
    } else if (tipo === 'advertencia') {
        notificacion.style.background = 'linear-gradient(135deg, #ffaa00 0%, #ff8800 100%)';
        notificacion.style.color = '#000';
    }
    
    notificacion.textContent = mensaje;
    document.body.appendChild(notificacion);
    
    setTimeout(() => {
        notificacion.style.animation = 'fadeOut 0.3s ease-out forwards';
        setTimeout(() => notificacion.remove(), 300);
    }, 3000);
}

// Registra una venta
function registrarVenta(datosVenta) {
    ventas.push(datosVenta);
    
    resumen[datosVenta.categoria].cantidad += datosVenta.cantidad;
    resumen[datosVenta.categoria].total += datosVenta.subtotal;
    resumen.totalBoletos += datosVenta.cantidad;
    resumen.totalDinero += datosVenta.subtotal;
    
    mostrarNotificacion(`Venta registrada: ${datosVenta.cantidad} boleto(s)`, 'exito');
    
    actualizarResumen();
    limpiarFormulario();
    guardarDatos();
}

// Limpia el formulario
function limpiarFormulario() {
    formulario.reset();
    inputCategoria.focus();
}

// Reinicia la aplicación
function reiniciarAplicacion() {
    if (resumen.totalBoletos === 0) {
        mostrarNotificacion('No hay datos que limpiar', 'advertencia');
        return;
    }
    
    const confirmacion = confirm('¿Está seguro de que desea limpiar todos los datos?');
    
    if (!confirmacion) return;
    
    ventas = [];
    resumen = {
        vip: { cantidad: 0, total: 0 },
        butaca: { cantidad: 0, total: 0 },
        general: { cantidad: 0, total: 0 },
        totalBoletos: 0,
        totalDinero: 0
    };
    
    localStorage.removeItem('datosVentas');
    
    actualizarResumen();
    limpiarFormulario();
    
    mostrarNotificacion('Datos limpiados correctamente', 'exito');
}

// Simula impresión de ticket
function imprimirTicket() {
    if (resumen.totalBoletos === 0) {
        mostrarNotificacion('No hay datos para imprimir', 'advertencia');
        return;
    }
    
    // Crear pantalla de carga
    const pantallaCarga = document.createElement('div');
    pantallaCarga.id = 'pantalla-carga-impresion';
    pantallaCarga.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(10, 14, 39, 0.95);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 2000;
        animation: fadeIn 0.3s ease-out;
        backdrop-filter: blur(5px);
    `;
    
    const contenido = document.createElement('div');
    contenido.style.cssText = `
        text-align: center;
        color: white;
    `;
    
    contenido.innerHTML = `
        <div style="margin-bottom: 30px;">
            <div style="
                width: 60px;
                height: 60px;
                border: 4px solid rgba(0, 212, 255, 0.3);
                border-top: 4px solid #00d4ff;
                border-radius: 50%;
                margin: 0 auto 20px;
                animation: girarIcono 1s linear infinite;
            "></div>
            <h2 style="font-size: 1.5rem; margin: 0 0 10px 0; color: #00d4ff;">Imprimiendo Ticket</h2>
            <p style="font-size: 1rem; color: #a8b5c8; margin: 0;">Por favor espere...</p>
        </div>
    `;
    
    pantallaCarga.appendChild(contenido);
    document.body.appendChild(pantallaCarga);
    
    // simula la impresion 
    setTimeout(() => {
        pantallaCarga.style.animation = 'fadeOut 0.3s ease-out forwards';
        
        setTimeout(() => {
            pantallaCarga.remove();
            
            // Limpiar datos
            ventas = [];
            resumen = {
                vip: { cantidad: 0, total: 0 },
                butaca: { cantidad: 0, total: 0 },
                general: { cantidad: 0, total: 0 },
                totalBoletos: 0,
                totalDinero: 0
            };
            localStorage.removeItem('datosVentas');
            actualizarResumen();
            limpiarFormulario();
            
            mostrarNotificacion('Ticket impreso', 'exito');
        }, 300);
    }, 3000);
}

// Guarda datos en localStorage
function guardarDatos() {
    const datos = { ventas: ventas, resumen: resumen };
    localStorage.setItem('datosVentas', JSON.stringify(datos));
}

// Carga datos de localStorage
function cargarDatos() {
    const datosGuardados = localStorage.getItem('datosVentas');
    if (datosGuardados) {
        try {
            const datos = JSON.parse(datosGuardados);
            ventas = datos.ventas || [];
            resumen = datos.resumen || {
                vip: { cantidad: 0, total: 0 },
                butaca: { cantidad: 0, total: 0 },
                general: { cantidad: 0, total: 0 },
                totalBoletos: 0,
                totalDinero: 0
            };
            actualizarResumen();
        } catch (error) {
            console.error('Error al cargar datos:', error);
        }
    }
}

formulario.addEventListener('submit', function(evento) {
    evento.preventDefault();
    
    const categoria = inputCategoria.value;
    const cantidad = parseInt(inputCantidad.value);
    
    if (!validarCampos(categoria, cantidad)) return;
    
    const venta = {
        categoria,
        cantidad,
        subtotal: precios[categoria] * cantidad,
        fecha: new Date().toLocaleString('es-PA')
    };
    
    registrarVenta(venta);
});

// Evento botón limpiar
btnLimpiar.addEventListener('click', reiniciarAplicacion);

// Evento botón imprimir
btnImprimir.addEventListener('click', imprimirTicket);

// Control de cantidad
inputCantidad.addEventListener('input', function() {
    this.value = this.value.replace(/[^0-9]/g, '');
    if (this.value.length > 4) {
        this.value = this.value.slice(0, 4);
    }
});

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    cargarDatos();
    inputCategoria.focus();
});

window.addEventListener('beforeunload', function() {
    guardarDatos();
});

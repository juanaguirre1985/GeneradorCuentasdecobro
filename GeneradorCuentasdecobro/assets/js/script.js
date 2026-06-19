// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function () {
    // Referencias a todos los elementos del formulario
    const parqueadero = document.getElementById('parqueadero');
    const ciudad = document.getElementById('ciudad');
    const direccion = document.getElementById('direccion');
    const conductor = document.getElementById('conductor');
    const tipo = document.getElementById('tipo');
    const placa = document.getElementById('placa');
    const cupo = document.getElementById('cupo');
    const fechaEntrada = document.getElementById('fechaEntrada');
    const fechaSalida = document.getElementById('fechaSalida');
    const valorMinuto = document.getElementById('valorMinuto');
    const recibido = document.getElementById('recibido');
    const btnGenerar = document.getElementById('btnGenerar');
    const btnDescargar = document.getElementById('btnDescargar');

    // Referencias a elementos del ticket
    const t_parqueadero = document.getElementById('t_parqueadero');
    const t_ciudad = document.getElementById('t_ciudad');
    const t_direccion = document.getElementById('t_direccion');
    const t_conductor = document.getElementById('t_conductor');
    const t_tipo = document.getElementById('t_tipo');
    const t_placa = document.getElementById('t_placa');
    const t_cupo = document.getElementById('t_cupo');
    const t_entrada = document.getElementById('t_entrada');
    const t_salida = document.getElementById('t_salida');
    const t_tiempo = document.getElementById('t_tiempo');
    const t_minutos = document.getElementById('t_minutos');
    const t_valorMinuto = document.getElementById('t_valorMinuto');
    const t_subtotal = document.getElementById('t_subtotal');
    const t_iva = document.getElementById('t_iva');
    const t_total = document.getElementById('t_total');
    const t_recibido = document.getElementById('t_recibido');
    const t_cambio = document.getElementById('t_cambio');
    const t_numero = document.getElementById('t_numero');

    // Número de ticket único
    let numeroTicket = Math.floor(Math.random() * 900000) + 100000;

    // Función para formatear números con separador de miles colombiano
    function formatearMoneda(valor) {
        return new Intl.NumberFormat('es-CO', {
            style: 'decimal',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(Math.round(valor));
    }

    // Función para formatear fecha y hora
    function formatearFecha(fecha) {
        if (!fecha) return '--/--/---- --:--';
        const date = new Date(fecha);
        const dia = String(date.getDate()).padStart(2, '0');
        const mes = String(date.getMonth() + 1).padStart(2, '0');
        const anio = date.getFullYear();
        const horas = String(date.getHours()).padStart(2, '0');
        const minutos = String(date.getMinutes()).padStart(2, '0');
        return `${dia}/${mes}/${anio} ${horas}:${minutos}`;
    }

    // Función principal de cálculo y actualización
    function calcular() {
        // Actualizar campos estáticos del ticket
        t_parqueadero.innerText = parqueadero.value || 'PARQUEADERO';
        t_ciudad.innerText = ciudad.value || 'Bogotá D.C.';
        t_direccion.innerText = direccion.value || '';
        t_conductor.innerText = conductor.value || 'Juan Aguirre';
        t_tipo.innerText = tipo.value || 'MOTO';
        t_placa.innerText = placa.value || 'IMN83F';
        t_cupo.innerText = cupo.value || '-';
        t_numero.innerText = String(numeroTicket).padStart(6, '0');

        // Verificar si hay fechas de entrada y salida
        if (!fechaEntrada.value || !fechaSalida.value) {
            t_entrada.innerText = formatearFecha(fechaEntrada.value);
            t_salida.innerText = formatearFecha(fechaSalida.value);
            t_tiempo.innerText = '0h 0min';
            t_minutos.innerText = '0';
            t_valorMinuto.innerText = '0';
            t_subtotal.innerText = '0';
            t_iva.innerText = '0';
            t_total.innerText = '0';
            t_recibido.innerText = '0';
            t_cambio.innerText = '0';
            return;
        }

        // Calcular tiempos
        const entrada = new Date(fechaEntrada.value);
        const salida = new Date(fechaSalida.value);
        const diffMs = salida - entrada;

        // Validar que la salida sea posterior a la entrada
        if (diffMs < 0) {
            mostrarToast('La fecha de salida debe ser posterior a la entrada', 'error');
            return;
        }

        const minutosTotales = Math.ceil(diffMs / 60000);
        const horas = Math.floor(minutosTotales / 60);
        const minutos = minutosTotales % 60;

        // Calcular valores monetarios
        const valorMin = parseFloat(valorMinuto.value) || 0;
        const subtotal = minutosTotales * valorMin;
        const iva = subtotal - (subtotal / 1.19);
        const total = subtotal;
        const montoRecibido = parseFloat(recibido.value) || 0;
        const cambio = montoRecibido - total;

        // Actualizar elementos del ticket
        t_entrada.innerText = formatearFecha(fechaEntrada.value);
        t_salida.innerText = formatearFecha(fechaSalida.value);
        t_tiempo.innerText = `${horas}h ${minutos}min`;
        t_minutos.innerText = minutosTotales.toString();
        t_valorMinuto.innerText = formatearMoneda(valorMin);
        t_subtotal.innerText = formatearMoneda(subtotal);
        t_iva.innerText = formatearMoneda(iva);
        t_total.innerText = formatearMoneda(total);
        t_recibido.innerText = formatearMoneda(montoRecibido);
        t_cambio.innerText = formatearMoneda(cambio);
    }

    // Función para mostrar notificaciones con Toastify
    function mostrarToast(mensaje, tipo = 'success') {
        const colores = {
            success: 'linear-gradient(to right, #11998e, #38ef7d)',
            error: 'linear-gradient(to right, #eb3349, #f45c43)',
            warning: 'linear-gradient(to right, #f7971e, #ffd200)'
        };

        Toastify({
            text: mensaje,
            duration: 3000,
            gravity: 'top',
            position: 'right',
            stopOnFocus: true,
            close: true,
            style: {
                background: colores[tipo] || colores.success,
                borderRadius: '8px',
                fontWeight: '500'
            }
        }).showToast();
    }

    // Función para descargar PDF
    // Función para descargar PDF - VERSIÓN CORREGIDA
    async function descargarPDF() {
        try {
            // Calcular antes de generar el PDF
            calcular();

            const element = document.getElementById('ticket');

            // Crear un clon del elemento para evitar problemas de renderizado
            const clone = element.cloneNode(true);

            // Crear contenedor temporal fuera de la vista
            const tempContainer = document.createElement('div');
            tempContainer.style.position = 'absolute';
            tempContainer.style.left = '-9999px';
            tempContainer.style.top = '0';
            tempContainer.style.width = '80mm';
            tempContainer.style.backgroundColor = 'white';
            tempContainer.appendChild(clone);
            document.body.appendChild(tempContainer);

            // Configurar opciones de html2pdf - CORREGIDO
            const opt = {
                margin: 0,
                filename: 'ticket.pdf',
                image: {
                    type: 'jpeg',
                    quality: 0.98
                },
                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    letterRendering: true,
                    logging: false,
                    width: 302, // 80mm en píxeles (aprox 3.78 px/mm)
                    height: 756, // 200mm en píxeles
                    windowWidth: 302,
                    windowHeight: 756,
                    scrollX: 0,
                    scrollY: 0
                },
                jsPDF: {
                    unit: 'mm',
                    format: [80, 200],
                    orientation: 'portrait',
                    compress: true
                },
                pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
            };

            // Generar PDF desde el clon
            await html2pdf().set(opt).from(clone).save();

            // Limpiar el contenedor temporal
            document.body.removeChild(tempContainer);

            mostrarToast('PDF generado exitosamente', 'success');
        } catch (error) {
            console.error('Error al generar PDF:', error);
            mostrarToast('Error al generar el PDF: ' + error.message, 'error');
        }
    }

    // Agregar event listeners a TODOS los campos para actualización en tiempo real
    const campos = [
        parqueadero, ciudad, direccion, conductor, tipo, placa, cupo,
        fechaEntrada, fechaSalida, valorMinuto, recibido
    ];

    campos.forEach(campo => {
        campo.addEventListener('input', calcular);
        campo.addEventListener('change', calcular);
    });

    // Event listeners para botones
    btnGenerar.addEventListener('click', function () {
        calcular();
        mostrarToast('Ticket generado correctamente', 'success');
    });

    btnDescargar.addEventListener('click', descargarPDF);

    // Establecer fecha y hora actual por defecto
    const ahora = new Date();
    const fechaActual = ahora.toISOString().slice(0, 16);
    fechaEntrada.value = fechaActual;

    // Calcular inicialmente
    calcular();

    // Registrar Service Worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(registration => {
                console.log('Service Worker registrado con éxito:', registration);
            })
            .catch(error => {
                console.log('Error al registrar Service Worker:', error);
            });
    }
});
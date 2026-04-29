const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzR-dMMcnTC0Oo12pmOgEmWGIFBKsZ6-veq8P4aetOCHT9l1n4bENY5I3phToQoQ4nAbA/exec";

window.onload = function() {
    // Resetear el contador de NCF a 1 si no existe
    if (!localStorage.getItem('contadorNCF')) {
        localStorage.setItem('contadorNCF', '1');
    }
    cargarPedidos();
    setInterval(cargarPedidos, 30000);
};

async function cargarPedidos() {
    try {
        console.log('Cargando pedidos desde:', GOOGLE_SCRIPT_URL);
        const lista = document.getElementById('pedidosLista');
        if (!lista) {
            console.error('Elemento pedidosLista no encontrado');
            return;
        }
        
        lista.innerHTML = '<div class="empty-state"><h3>Cargando pedidos...</h3><p>Por favor espera un momento</p></div>';
        
        const response = await fetch(GOOGLE_SCRIPT_URL + '?action=getPedidos', {
            method: 'GET'
        });
        
        console.log('Respuesta recibida:', response.status);
        
        if (!response.ok) {
            throw new Error('Error en la respuesta del servidor: ' + response.status);
        }
        
        const data = await response.json();
        console.log('Datos recibidos:', data);
        
        if (data.pedidos && data.pedidos.length > 0) {
            mostrarPedidos(data.pedidos);
            actualizarEstadisticas(data.pedidos);
        } else {
            lista.innerHTML = '<div class="empty-state"><h3>No hay pedidos</h3><p>Los pedidos aparecerán aquí cuando los clientes realicen compras</p></div>';
        }
    } catch (error) {
        console.error('Error al cargar pedidos:', error);
        const lista = document.getElementById('pedidosLista');
        if (lista) {
            lista.innerHTML = '<div class="empty-state"><h3>Error al cargar pedidos</h3><p>Error: ' + error.message + '</p><p>Verifica que la URL del Google Script sea correcta</p><button class="btn btn-secondary" onclick="cargarPedidos()" style="margin-top: 15px;">Reintentar</button></div>';
        }
    }
}

function mostrarPedidos(pedidos) {
    const lista = document.getElementById('pedidosLista');
    lista.innerHTML = '';

    // Mostrar pedidos en orden (más recientes primero)
    pedidos.forEach(function(pedido) {
        const pedidoDiv = document.createElement('div');
        pedidoDiv.className = 'pedido-item';
        
        const pedidoStr = JSON.stringify(pedido).replace(/'/g, "\\'");
        
        // Mostrar NCF si existe, sino mostrar advertencia
        const ncfDisplay = pedido.ncf ? '<p><strong>NCF:</strong> ' + pedido.ncf + '</p>' : '<p style="color: #ff9800;"><strong>⚠️ NCF no disponible</strong> (actualiza Google Script)</p>';
        
        pedidoDiv.innerHTML = '<div class="pedido-codigo"><div class="label">CÓDIGO</div><div class="codigo">' + pedido.codigo + '</div></div><div class="pedido-info"><h3>' + pedido.nombre + '</h3><p><strong>Productos:</strong> ' + pedido.productos + '</p><p><strong>Fecha:</strong> ' + (pedido.fecha || 'N/A') + '</p>' + ncfDisplay + '<div class="precio">' + pedido.total + '</div></div><div class="pedido-acciones"><button class="btn btn-small btn-print" onclick=\'imprimirRecibo(' + pedidoStr + ')\'>🖨️ Imprimir</button><button class="btn btn-small btn-delete" onclick="eliminarPedido(\'' + pedido.codigo + '\')">🗑️ Eliminar</button></div>';
        
        lista.appendChild(pedidoDiv);
    });
}

function actualizarEstadisticas(pedidos) {
    document.getElementById('totalPedidos').textContent = pedidos.length;
    
    const hoy = new Date().toLocaleDateString();
    const pedidosHoy = pedidos.filter(function(p) {
        if (!p.fecha) return false;
        const fechaPedido = new Date(p.fecha).toLocaleDateString();
        return fechaPedido === hoy;
    });
    document.getElementById('pedidosHoy').textContent = pedidosHoy.length;
    
    const totalVentas = pedidos.reduce(function(sum, p) {
        const precioStr = p.total.toString().replace('$', '').replace(',', '');
        const precio = parseFloat(precioStr);
        return sum + (isNaN(precio) ? 0 : precio);
    }, 0);
    document.getElementById('totalVentas').textContent = '$' + totalVentas.toFixed(2);
}

function imprimirRecibo(pedido) {
    const fecha = pedido.fecha || new Date().toLocaleString('es-DO', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
    });

    // Usar el NCF del pedido si existe, sino generar uno nuevo
    let ncf;
    if (pedido.ncf) {
        ncf = pedido.ncf;
    } else {
        // Generar NCF incremental solo si no existe
        let contadorNCF = parseInt(localStorage.getItem('contadorNCF') || '1');
        ncf = 'B02-' + String(contadorNCF).padStart(8, '0');
        localStorage.setItem('contadorNCF', String(contadorNCF + 1));
    }

    const ventanaImpresion = window.open('', '_blank', 'width=800,height=600');
    
    const html = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Recibo - Hadaria</title><style>@media print { body { margin: 0; } .no-print { display: none; } } body { font-family: "Courier New", monospace; max-width: 400px; margin: 20px auto; padding: 20px; background: white; color: #000; } .recibo { border: 2px dashed #333; padding: 20px; } .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 20px; } .header h1 { margin: 0; font-size: 32px; color: #2E7D32; } .header p { margin: 5px 0; font-size: 14px; color: #666; } .fiscal { text-align: center; background: #f5f5f5; padding: 10px; margin: 15px 0; border: 1px solid #ddd; border-radius: 5px; } .fiscal p { margin: 3px 0; font-size: 12px; font-weight: bold; color: #333; } .detalles { margin: 20px 0; } .detalles-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dotted #ccc; } .detalles-row strong { color: #333; } .total { font-size: 20px; font-weight: bold; text-align: right; margin-top: 15px; padding-top: 15px; border-top: 2px solid #333; color: #2E7D32; } .footer { text-align: center; margin-top: 20px; padding-top: 15px; border-top: 2px solid #333; font-size: 12px; color: #666; } .btn-imprimir { display: block; width: 100%; padding: 12px; background: #2E7D32; color: white; border: none; border-radius: 5px; font-size: 16px; font-weight: bold; cursor: pointer; margin-top: 20px; } .btn-imprimir:hover { background: #1B5E20; }</style></head><body><div class="recibo"><div class="header"><h1>🌿 HADARIA 🌿</h1><p>Donde los sabores despiertan la magia</p><p style="font-size: 11px; margin-top: 10px;">' + fecha + '</p></div><div class="fiscal"><p>RNC: 280-42616-1</p><p>NCF: ' + ncf + '</p></div><div class="detalles"><div class="detalles-row"><strong>Código de Retiro:</strong><span>' + pedido.codigo + '</span></div><div class="detalles-row"><strong>Cliente:</strong><span>' + pedido.nombre + '</span></div><div class="detalles-row"><strong>Producto(s):</strong><span>' + pedido.productos + '</span></div></div><div class="total">TOTAL: ' + pedido.total + '</div><div class="footer"><p>¡Gracias por tu compra!</p><p>Hadaria - Sabores Mágicos</p><p style="margin-top: 10px; font-size: 10px;">Este es un comprobante de pedido</p></div></div><button class="btn-imprimir no-print" onclick="window.print()">🖨️ IMPRIMIR RECIBO</button></body></html>';
    
    ventanaImpresion.document.write(html);
    ventanaImpresion.document.close();
    
    setTimeout(function() {
        ventanaImpresion.print();
    }, 250);
}

async function eliminarPedido(codigo) {
    if (!confirm('¿Estás seguro de eliminar este pedido?')) {
        return;
    }

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            body: JSON.stringify({ action: 'deletePedido', codigo: codigo })
        });
        cargarPedidos();
    } catch (error) {
        console.error('Error al eliminar pedido:', error);
        alert('Error al eliminar el pedido');
    }
}

// Función para resetear el contador de NCF
function resetearContadorNCF() {
    if (confirm('¿Estás seguro de resetear el contador de NCF a 1?\n\nEsto hará que el próximo pedido tenga NCF: B02-00000001')) {
        localStorage.setItem('contadorNCF', '1');
        alert('✓ Contador de NCF reseteado a 1\n\nEl próximo pedido tendrá NCF: B02-00000001');
    }
}

// Función para eliminar todos los pedidos
async function eliminarTodosPedidos() {
    if (!confirm('⚠️ ADVERTENCIA ⚠️\n\n¿Estás seguro de eliminar TODOS los pedidos?\n\nEsta acción NO se puede deshacer.')) {
        return;
    }
    
    if (!confirm('Esta es tu última oportunidad.\n\n¿Realmente quieres eliminar TODOS los pedidos de la base de datos?')) {
        return;
    }
    
    try {
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            body: JSON.stringify({ action: 'deleteAll' })
        });
        
        const result = await response.json();
        
        if (result.status === 'success') {
            alert('✓ Todos los pedidos han sido eliminados');
            cargarPedidos();
        } else {
            alert('Error al eliminar pedidos: ' + (result.message || 'Error desconocido'));
        }
    } catch (error) {
        console.error('Error al eliminar todos los pedidos:', error);
        alert('Error al eliminar pedidos. Por favor, verifica la conexión.');
    }
}

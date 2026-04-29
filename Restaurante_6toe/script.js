
// 1. Configuración de Sliders (Para que se vean los productos)
var swiper1 = new Swiper(".mySwiper-1", {
    slidesPerView: 1,
    spaceBetween: 30,
    loop: true,
    pagination: { el: ".swiper-pagination", clickable: true },
    navigation: { nextEl: ".swiper-button-next", prevEl: ".swiper-button-prev" }
});

var swiperProducts = new Swiper(".mySwiper-2, .mySwiper-3", {
    slidesPerView: 3,
    spaceBetween: 20,
    loop: true,
    navigation: { nextEl: ".swiper-button-next", prevEl: ".swiper-button-prev" },
    breakpoints: { 
        0: { slidesPerView: 1 },
        520: { slidesPerView: 2 },
        950: { slidesPerView: 3 }
    }
});

// 2. Variables Globales y Lógica de Tabs
var productoSeleccionado = "";
var precioSeleccionado = "";
var miTelefono = "8495198200"; 
var carrito = [];

// URL de tu Google Apps Script
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzR-dMMcnTC0Oo12pmOgEmWGIFBKsZ6-veq8P4aetOCHT9l1n4bENY5I3phToQoQ4nAbA/exec";

let tabInputs = document.querySelectorAll(".tabInput"); 
tabInputs.forEach(function(input) { 
    input.addEventListener('change', function() {
        let id = input.value; 
        let swiperElement = document.querySelector('#swiper' + id);
        if(swiperElement && swiperElement.swiper) {
            swiperElement.swiper.update(); 
        }
    });
});

// 3. Funciones del Formulario
function abrirFormulario(producto, precio) {
    document.getElementById("infoProducto").innerText = "Has seleccionado: " + producto;
    document.getElementById("precioProducto").innerText = "Precio: " + precio;
    
    productoSeleccionado = producto; 
    precioSeleccionado = precio;     
    
    document.getElementById("capaFondo").style.display = "block";
    document.getElementById("miFormulario").style.display = "block";
}

// Función para agregar al carrito
function agregarAlCarrito(producto, precio) {
    // Limpiar el precio (quitar $ y convertir a número)
    const precioNumerico = parseFloat(precio.replace('$', ''));
    
    // Buscar si el producto ya está en el carrito
    const productoExistente = carrito.find(item => item.nombre === producto);
    
    if (productoExistente) {
        productoExistente.cantidad++;
    } else {
        carrito.push({
            nombre: producto,
            precio: precioNumerico,
            cantidad: 1
        });
    }
    
    actualizarCarrito();
    mostrarNotificacion(`${producto} agregado al carrito`);
}

// Función para actualizar el carrito
function actualizarCarrito() {
    const carritoCantidad = document.getElementById('carritoCantidad');
    const cantidadTotal = carrito.reduce((total, item) => total + item.cantidad, 0);
    
    carritoCantidad.innerText = cantidadTotal;
}

// Función para mostrar el carrito
function mostrarCarrito() {
    const modalCarrito = document.getElementById('modalCarrito');
    const listaCarrito = document.getElementById('listaCarrito');
    const totalCarrito = document.getElementById('totalCarrito');
    
    if (carrito.length === 0) {
        listaCarrito.innerHTML = '<p style="color: #A5D6A7; text-align: center; padding: 20px;">El carrito está vacío</p>';
        totalCarrito.innerText = '$0.00';
        document.getElementById('btnFinalizarCompra').style.display = 'none';
    } else {
        let html = '';
        let total = 0;
        
        carrito.forEach((item, index) => {
            const subtotal = item.precio * item.cantidad;
            total += subtotal;
            
            html += `
                <div style="background: rgba(10, 31, 15, 0.5); padding: 15px; border-radius: 10px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
                    <div style="flex: 1;">
                        <p style="color: #C8E6C9; font-size: 14px; margin: 0; font-weight: 600;">${item.nombre}</p>
                        <p style="color: #A5D6A7; font-size: 12px; margin: 5px 0;">$${item.precio.toFixed(2)} x ${item.cantidad}</p>
                    </div>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <button onclick="cambiarCantidad(${index}, -1)" style="background: #2E7D32; color: white; border: none; border-radius: 50%; width: 28px; height: 28px; cursor: pointer; font-size: 16px;">-</button>
                        <span style="color: #8BC34A; font-weight: bold; min-width: 20px; text-align: center;">${item.cantidad}</span>
                        <button onclick="cambiarCantidad(${index}, 1)" style="background: #2E7D32; color: white; border: none; border-radius: 50%; width: 28px; height: 28px; cursor: pointer; font-size: 16px;">+</button>
                        <button onclick="eliminarDelCarrito(${index})" style="background: #c62828; color: white; border: none; border-radius: 50%; width: 28px; height: 28px; cursor: pointer; font-size: 16px;">×</button>
                    </div>
                </div>
            `;
        });
        
        listaCarrito.innerHTML = html;
        totalCarrito.innerText = `$${total.toFixed(2)}`;
        document.getElementById('btnFinalizarCompra').style.display = 'block';
    }
    
    modalCarrito.style.display = 'block';
}

// Función para cerrar el carrito
function cerrarCarrito() {
    document.getElementById('modalCarrito').style.display = 'none';
}

// Función para cambiar cantidad
function cambiarCantidad(index, cambio) {
    carrito[index].cantidad += cambio;
    
    if (carrito[index].cantidad <= 0) {
        carrito.splice(index, 1);
    }
    
    actualizarCarrito();
    mostrarCarrito();
}

// Función para eliminar del carrito
function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    actualizarCarrito();
    mostrarCarrito();
}

// Función para vaciar el carrito
function vaciarCarrito() {
    if (confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
        carrito = [];
        actualizarCarrito();
        mostrarCarrito();
    }
}

// Función para finalizar compra
function finalizarCompra() {
    if (carrito.length === 0) {
        alert('El carrito está vacío');
        return;
    }
    
    cerrarCarrito();
    document.getElementById("capaFondo").style.display = "block";
    document.getElementById("miFormulario").style.display = "block";
    
    // Actualizar el formulario con los productos del carrito
    let productosTexto = carrito.map(item => `${item.nombre} (x${item.cantidad})`).join(', ');
    let totalCarrito = carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);
    
    document.getElementById("infoProducto").innerText = productosTexto;
    document.getElementById("precioProducto").innerText = `Total: $${totalCarrito.toFixed(2)}`;
    
    productoSeleccionado = productosTexto;
    precioSeleccionado = `$${totalCarrito.toFixed(2)}`;
}

// Función para mostrar notificación
function mostrarNotificacion(mensaje) {
    const notif = document.createElement('div');
    notif.innerText = mensaje;
    notif.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, #2E7D32 0%, #388E3C 100%);
        color: white;
        padding: 10px 20px;
        border-radius: 50px;
        box-shadow: 0 0 15px rgba(46, 125, 50, 0.6);
        z-index: 10000;
        font-weight: 600;
        font-size: 13px;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notif);
    
    setTimeout(() => {
        notif.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notif.remove(), 300);
    }, 2000);
}

function cerrarFormulario() {
    document.getElementById("capaFondo").style.display = "none";
    document.getElementById("miFormulario").style.display = "none";
}

async function guardarPedidoEnBaseDeDatos() {
    const nombreInput = document.getElementById("nombreCliente");
    const nombre = nombreInput ? nombreInput.value.trim() : "";

    if (nombre === "") {
        alert("Por favor, escribe tu nombre antes de encargar.");
        return;
    }

    // Generar código aleatorio de 6 caracteres PRIMERO
    const codigoPedido = generarCodigoAleatorio();
    
    // Generar NCF incremental
    let contadorNCF = parseInt(localStorage.getItem('contadorNCF') || '1');
    const ncf = 'B02-' + String(contadorNCF).padStart(8, '0');
    localStorage.setItem('contadorNCF', String(contadorNCF + 1));
    
    // Mostrar el código INMEDIATAMENTE
    cerrarFormulario();
    mostrarCodigoPedido(codigoPedido, nombre, productoSeleccionado, precioSeleccionado);
    nombreInput.value = "";
    
    // Vaciar el carrito después de confirmar
    carrito = [];
    actualizarCarrito();

    // Guardar en segundo plano
    const formData = new FormData();
    formData.append('nombre', nombre);
    formData.append('productos', productoSeleccionado);
    formData.append('total', precioSeleccionado);
    formData.append('codigo', codigoPedido);
    formData.append('ncf', ncf);

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            body: formData 
        });
    } catch (error) {
        console.log("Error al guardar, pero el código ya fue generado:", error);
    }
}

// Función para generar código aleatorio
function generarCodigoAleatorio() {
    const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let codigo = '';
    for (let i = 0; i < 6; i++) {
        codigo += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
    }
    return codigo;
}

// Función para mostrar el código del pedido
function mostrarCodigoPedido(codigo, nombre, producto, precio) {
    const modal = document.getElementById('modalCodigo');
    document.getElementById('codigoGenerado').innerText = codigo;
    document.getElementById('nombreCliente2').innerText = nombre;
    document.getElementById('productoCliente').innerText = producto;
    document.getElementById('precioCliente').innerText = precio;
    
    // Generar código primero, luego guardar
    modal.style.display = 'block';
}

// Función para cerrar el modal del código
function cerrarModalCodigo() {
    document.getElementById('modalCodigo').style.display = 'none';
}

// 5. ENVIAR POR WHATSAPP
function enviarSoloWhatsApp() {
    var nombre = document.getElementById('nombreCliente').value;
    if (nombre.trim() === "") {
        alert("Por favor, ingresa tu nombre.");
        return;
    }

    var mensaje = "¡Hola! Quiero hacer un pedido:\n\n" +
                  "👤 *Nombre:* " + nombre + "\n" +
                  "🍔 *Producto:* " + productoSeleccionado + "\n" +
                  "💰 *Precio:* " + precioSeleccionado;

    var urlWhatsapp = "https://wa.me/" + miTelefono + "?text=" + encodeURIComponent(mensaje);
    window.open(urlWhatsapp, '_blank');
}

// 6. Modal de Información (Ver Más)
const infoProductos = {
    hamburguesa: {
        titulo: "Hamburguesa Especial",
        desc: "Carne de res premium, queso fundido, vegetales frescos y nuestra salsa secreta.",
        precio: "$12.00"
    },
    pizza: {
        titulo: "Pizza Artesanal",
        desc: "Masa madurada por 48 horas, mozzarella de búfala y albahaca fresca.",
        precio: "$15.00"
    }
};

function verMas(id) {
    const producto = infoProductos[id];
    const modal = document.getElementById("productModal");
    const body = document.getElementById("modalBody");

    body.innerHTML = `
        <h2>${producto.titulo}</h2>
        <p style="color: #070303; margin: 15px 0;">${producto.desc}</p>
        <strong style="font-size: 1.5rem; color: #333;">${producto.precio}</strong>
    `;
    modal.style.display = "block";
}

document.querySelector(".close-btn").onclick = () => document.getElementById("productModal").style.display = "none";


// Efectos hover para los inputs del formulario
document.addEventListener('DOMContentLoaded', function() {
    const inputs = document.querySelectorAll('#nombreCliente, #direccionCliente');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.style.borderColor = '#8BC34A';
            this.style.boxShadow = '0 0 15px rgba(139, 195, 74, 0.5)';
        });
        input.addEventListener('blur', function() {
            this.style.borderColor = '#4CAF50';
            this.style.boxShadow = 'none';
        });
    });

    // Efectos hover para botones del formulario
    const buttons = document.querySelectorAll('#miFormulario button');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px) scale(1.02)';
            this.style.boxShadow = '0 0 30px rgba(76, 175, 80, 0.7)';
        });
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
            this.style.boxShadow = '0 0 20px rgba(76, 175, 80, 0.4)';
        });
    });
});

// Función para acceder al panel de administración
function accederAdmin() {
    document.getElementById('modalLoginAdmin').style.display = 'block';
    document.getElementById('passwordAdmin').value = '';
    setTimeout(() => document.getElementById('passwordAdmin').focus(), 100);
}

function verificarPasswordAdmin() {
    const password = document.getElementById('passwordAdmin').value;
    if (password === "hadaria23") {
        window.location.href = "admin.html";
    } else if (password !== "") {
        alert("❌ Contraseña incorrecta");
        document.getElementById('passwordAdmin').value = '';
        document.getElementById('passwordAdmin').focus();
    }
}

function cerrarLoginAdmin(event) {
    if (event && event.target.id !== 'modalLoginAdmin') return;
    document.getElementById('modalLoginAdmin').style.display = 'none';
    document.getElementById('passwordAdmin').value = '';
}

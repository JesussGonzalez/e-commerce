let carrito = JSON.parse(localStorage.getItem('miCarrito')) || [];
    const contenedorLista = document.getElementById('lista-carrito');
    const precioTotalTexto = document.getElementById('precio-total');
    const contadorTexto = document.getElementById('contador-carrito');

    document.getElementById('input-busqueda').addEventListener('keyup', e => {
    const textoBusqueda = e.target.value.toLowerCase();
    const productos = document.querySelectorAll(".producto");
    const mensajeSinResultados = document.getElementById("sin-resultados");
    
    let contadorVisibles = 0; // Para contar cuántos quedan

    productos.forEach(producto => {
        const nombreProducto = producto.querySelector(".nombre-p").textContent.toLowerCase();

        if (nombreProducto.includes(textoBusqueda)) {
            producto.style.display = "block";
            contadorVisibles++; // Si coincide, sumamos 1
        } else {
            producto.style.display = "none";
        }
    });

    // 3. Lógica del mensaje de error
    if (contadorVisibles === 0) {
        mensajeSinResultados.style.display = "block";
    } else {
        mensajeSinResultados.style.display = "none";
    }
});

// Función extra para el botón de "Ver todos"
function limpiarBusqueda() {
    const input = document.getElementById('input-busqueda');
    input.value = ""; // Limpiamos el texto
    // Disparamos manualmente el evento para que se muestre todo de nuevo
    input.dispatchEvent(new Event('keyup'));
}

// FUNCIÓN PARA MOSTRAR LOS PRODUCTOS EN PANTALLA
function renderizarCarrito() {
    contenedorLista.innerHTML = '';
    let totalCosto = 0;

    if (carrito.length === 0) {
        contenedorLista.innerHTML = '<p>Tu carrito está vacío.</p>';
        contadorTexto.innerText = "Carrito (0)";
        precioTotalTexto.innerText = "0";
    } else {
        carrito.forEach((item, index) => {
            totalCosto += parseFloat(item.precio);
            
            // Agregamos la imagen al HTML usando item.imagen
            contenedorLista.innerHTML += `
                <div style="display: flex; align-items: center; gap: 15px; border-bottom: 1px solid #eee; padding: 10px 0;">
                    
                    <img src="${item.imagen}" alt="${item.nombre}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px; border: 1px solid #ddd;">
                    
                    <div style="flex-grow: 1;">
                        <strong>${item.nombre}</strong> <br>
                        <small style="color: #27ae60; font-weight: bold;">$${item.precio}</small>
                    </div>
                    
                    <button onclick="eliminarDelCarrito(${index})" style="background: #ff4757; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer; font-size: 0.8rem;">
                        Eliminar
                    </button>
                </div>
            `;
        });
    }

    precioTotalTexto.innerText = totalCosto.toFixed(2);
    contadorTexto.innerText = `Carrito (${carrito.length})`;
}

window.eliminarDelCarrito = function(indice) {
    const nombreProducto = carrito[indice].nombre;

    if (confirm(`¿Estás seguro de que quieres eliminar "${nombreProducto}" del carrito?`)) {
        carrito.splice(indice, 1);
        localStorage.setItem('miCarrito', JSON.stringify(carrito));
        renderizarCarrito();
        
        // LLAMADA AL TOAST ROJO:
        mostrarToast(`"${nombreProducto}" eliminado`, 'error');
        
    
    }
};

   document.querySelectorAll('.btn-agregar').forEach(boton => {
    boton.addEventListener('click', (e) => {
        const nuevoProducto = {
            nombre: e.target.getAttribute('data-nombre'),
            precio: e.target.getAttribute('data-precio'),
            imagen: e.target.getAttribute('data-imagen')
        };

        carrito.push(nuevoProducto);
        localStorage.setItem('miCarrito', JSON.stringify(carrito));
        
        renderizarCarrito(); // Actualiza la lista
        mostrarToast(nuevoProducto.nombre); // Muestra el cartelito verde
    });
});

 // 1. Lógica para VACIAR el carrito
const botonVaciar = document.getElementById('btn-vaciar');

if (botonVaciar) { // Verificamos que el botón exista antes de darle el evento
    botonVaciar.addEventListener('click', () => {
        // Limpiamos el array
        carrito = []; 
        
        // Limpiamos el almacenamiento local
        localStorage.removeItem('miCarrito'); 
        
        // Actualizamos la pantalla
        renderizarCarrito(); 
        
        console.log("Carrito vaciado con éxito");
    });
}

// 2. Iniciar la vista al cargar la página
// Lo ideal es envolverlo en un DOMContentLoaded para que espere a que el HTML cargue
document.addEventListener('DOMContentLoaded', () => {
    renderizarCarrito();
});


document.addEventListener('DOMContentLoaded', () => {
    const btnMenu = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (btnMenu && navMenu) {
        btnMenu.addEventListener('click', () => {
            console.log("¡Clic en el menú!"); // Si ves esto en la consola, el botón funciona
            navMenu.classList.toggle('active');
            
            // Cambia el icono a una X cuando abre
            btnMenu.innerHTML = navMenu.classList.contains('active') ? '&#10006;' : '&#9776;';
        });
    } else {
        console.error("No encontré el botón o el menú. Revisa los IDs en el HTML.");
    }
});

function enviarPedidoWhatsApp() {
    const btnFinalizar = document.getElementById('btn-finalizar');

    if (!btnFinalizar) return; // Si el botón no existe en el HTML, no hace nada

    btnFinalizar.addEventListener('click', () => {
        // REVISIÓN: ¿Hay algo en el carrito? (asumimos que tu variable se llama 'carrito')
        if (typeof carrito === 'undefined' || carrito.length === 0) {
            alert("⚠️ El carrito está vacío. Agrega productos para continuar.");
            return;
        }

        // --- CONFIGURACIÓN ---
        // Pon tu número aquí (Sin +, sin espacios, con código de país)
        // Ejemplo para Argentina: 549 + área + número
        const miTelefono = "5491100000000"; 
        
        // --- CONSTRUCCIÓN DEL MENSAJE ---
        let mensaje = "*NUEVO PEDIDO - MITIENDA.COM*\n";
        mensaje += "----------------------------------\n\n";
        
        let totalCosto = 0;

        carrito.forEach((item, index) => {
            mensaje += `✅ *${item.nombre}* - $${item.precio}\n`;
            totalCosto += parseFloat(item.precio);
        });

        mensaje += `\n----------------------------------`;
        mensaje += `\n💰 *TOTAL A PAGAR: $${totalCosto.toFixed(2)}*`;
        mensaje += `\n----------------------------------`;
        mensaje += `\n\n_Por favor, confirmame el stock para coordinar el pago._`;

        // --- APERTURA DE WHATSAPP ---
        // encodeURIComponent convierte los espacios y saltos de línea para la URL
        const mensajeFinal = encodeURIComponent(mensaje);
        const url = `https://wa.me/${miTelefono}?text=${mensajeFinal}`;

        // Abrimos en una nueva pestaña
        window.open(url, '_blank');
    });
}

// 2. Ejecutar la función cuando la página cargue
document.addEventListener('DOMContentLoaded', () => {
    enviarPedidoWhatsApp();
});


function mostrarToast(mensaje, tipo = 'exito') {
    const toast = document.getElementById("toast");
    toast.innerText = mensaje;
    
    // Limpiamos clases previas y aplicamos las nuevas
    toast.className = "mostrar"; 
    if (tipo === 'error') {
        toast.classList.add('eliminar'); // Ponemos el fondo rojo
    }

    // Lo quitamos después de 3 segundos
    setTimeout(() => { 
        toast.className = ""; 
    }, 3000);
};
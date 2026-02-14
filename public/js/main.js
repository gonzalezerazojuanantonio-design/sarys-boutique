// js/main.js

let carrito = [];
let inventarioLocal = []; 

// 2. Función para pedir productos al servidor
async function obtenerProductos() {
    try {
        const respuesta = await fetch('/api/buscar');
        inventarioLocal = await respuesta.json(); 
        renderizarTarjetas(inventarioLocal);
    } catch (error) {
        console.error("Error al conectar con el servidor:", error);
    }
}

// 3. Función para "dibujar" las tarjetas con TALLA y COLOR
function renderizarTarjetas(lista) {
    const grid = document.getElementById('productGrid');
    grid.innerHTML = ''; 

    lista.forEach(producto => {
        const opcionesTallas = producto.tallas.map(t => `<option value="${t}">${t}</option>`).join('');
        
        // Creamos las opciones de colores (si existen en el inventario)
        const opcionesColores = producto.colores 
            ? producto.colores.map(c => `<option value="${c}">${c}</option>`).join('') 
            : '<option value="Único">Único</option>';

        const card = document.createElement('article');
        card.className = 'product-card';
        
        card.innerHTML = `
            <div class="product-card__image">
                <span class="badge">${producto.categoria === 'prendas' ? 'Hecho a Mano' : 'Nuevo'}</span>
                <img src="${producto.foto}" alt="${producto.nombre}">
            </div>
            <div class="product-card__info">
                <p class="product-card__name">${producto.nombre}</p>
                <p class="product-card__price">$${producto.precio}</p>
                
                <div class="product-card__selectors">
                    <select id="talla-${producto.id}" class="product-card__select">
                        <option value="" disabled selected>Talla</option>
                        ${opcionesTallas}
                    </select>

                    <select id="color-${producto.id}" class="product-card__select">
                        <option value="" disabled selected>Color</option>
                        ${opcionesColores}
                    </select>
                </div>

                <button class="product-card__add" onclick="agregarAlCarrito(${producto.id})">
                    Añadir al carrito
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// --- LÓGICA DEL MODAL DEL CARRITO ---

window.abrirCarrito = () => {
    const modal = document.getElementById('cartModal');
    modal.style.display = 'flex'; 
    renderizarContenidoCarrito();
};

window.cerrarCarrito = () => {
    document.getElementById('cartModal').style.display = 'none';
};

function renderizarContenidoCarrito() {
    const contenedor = document.getElementById('cartItems');
    const totalElt = document.getElementById('cartTotal');
    contenedor.innerHTML = '';
    let sumaTotal = 0;

    if (carrito.length === 0) {
        contenedor.innerHTML = '<p style="text-align:center; padding:20px;">Tu carrito está vacío 🌸</p>';
    } else {
        carrito.forEach((item, index) => {
            const producto = inventarioLocal.find(p => p.id === item.id);
            if (producto) {
                sumaTotal += producto.precio;
                contenedor.innerHTML += `
                    <div class="cart-item" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1px solid #eee; padding-bottom:5px;">
                        <div>
                            <p style="margin:0; font-weight:bold;">${producto.nombre}</p>
                            <small>Talla: ${item.talla} | Color: ${item.color}</small>
                        </div>
                        <div style="display:flex; align-items:center; gap:10px;">
                            <span>$${producto.precio}</span>
                            <button onclick="eliminarDelCarrito(${index})" style="background:none; border:none; cursor:pointer;">🗑️</button>
                        </div>
                    </div>
                `;
            }
        });
    }
    totalElt.innerText = `$${sumaTotal.toFixed(2)}`;
}

window.eliminarDelCarrito = (index) => {
    carrito.splice(index, 1);
    document.getElementById('cartCount').innerText = carrito.length;
    renderizarContenidoCarrito();
};

// --- AGREGAR AL CARRITO (Ahora captura ID, Talla y Color) ---

window.agregarAlCarrito = (id) => {
    const tallaElegida = document.getElementById(`talla-${id}`).value;
    const colorElegido = document.getElementById(`color-${id}`).value;

    if (!tallaElegida || !colorElegido) {
        alert("Por favor selecciona talla y color para tu prenda ✨");
        return;
    }

    carrito.push({ 
        id: id, 
        talla: tallaElegida, 
        color: colorElegido 
    });

    document.getElementById('cartCount').innerText = carrito.length;
    
    // Feedback visual rápido
    const btn = event.target;
    const originalText = btn.innerText;
    btn.innerText = "¡Agregado! ✓";
    btn.style.backgroundColor = "#4CAF50";
    setTimeout(() => {
        btn.innerText = originalText;
        btn.style.backgroundColor = "";
    }, 1000);
};

window.enviarPedido = async () => {
    if (carrito.length === 0) return alert("¡El carrito está vacío! Elige algo lindo primero.");
    
    // Formato para el servidor: "id-talla-color,id-talla-color"
    const pedidoFormateado = carrito.map(item => `${item.id}-${item.talla}-${item.color}`).join(',');
    
    const respuesta = await fetch(`/api/generar-pedido?pedido=${pedidoFormateado}`);
    const data = await respuesta.json();
    window.open(data.url, '_blank');
};

document.addEventListener('DOMContentLoaded', obtenerProductos);

// --- Filtros ---
const priceRange = document.getElementById('priceRange');
const priceVal = document.getElementById('priceVal');

priceRange.addEventListener('input', async (e) => {
    const max = e.target.value;
    priceVal.innerText = max;
    const res = await fetch(`/api/buscar?maximo=${max}`);
    const productos = await res.json();
    renderizarTarjetas(productos);
});

const searchInput = document.getElementById('searchInput');
searchInput.addEventListener('keyup', async (e) => {
    const termino = e.target.value;
    const res = await fetch(`/api/buscar?termino=${termino}`);
    const productos = await res.json();
    renderizarTarjetas(productos);
});
const express = require('express');
const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json()); 
app.use(express.static('public')); 

// --- INVENTARIO AMPLIADO CON COLORES Y PRODUCTOS ARTESANALES ---
const inventario = [
    { 
        id: 101, categoria: "prendas", nombre: "Abrigo Camel Elegante", 
        precio: 120, tallas: ["S", "M", "L"], colores: ["Camel", "Negro"],
        foto: "https://images.unsplash.com/photo-1539533757359-46aa3202528c?w=500" 
    },
    { 
        id: 105, categoria: "prendas", nombre: "Blusa Artesanal Bordada", 
        precio: 35, tallas: ["S", "M", "L", "XL"], colores: ["Blanco/Rojo", "Azul/Blanco", "Negro/Oro"],
        foto: "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=500" 
    },
    { 
        id: 106, categoria: "prendas", nombre: "Huipil Hecho a Mano", 
        precio: 45, tallas: ["Única"], colores: ["Multicolor", "Añil", "Tierra"],
        foto: "https://images.unsplash.com/photo-1605763240000-7e93b172d754?w=500" 
    },
    { 
        id: 201, categoria: "calzado", nombre: "Botas de Cuero Vintage", 
        precio: 85, tallas: ["36", "37", "38", "39"], colores: ["Café", "Miel"],
        foto: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=500" 
    },
    { 
        id: 202, categoria: "calzado", nombre: "Tenis Deportivos Blancos", 
        precio: 55, tallas: ["37", "38", "39", "40"], colores: ["Blanco Total"],
        foto: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500" 
    },
    { 
        id: 301, categoria: "accesorios", nombre: "Bolso Piel Sintética", 
        precio: 65, tallas: ["Única"], colores: ["Rosa", "Beige", "Negro"],
        foto: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500" 
    }
];

// --- 1. MOTOR DE BÚSQUEDA ---
app.get('/api/buscar', (req, res) => {
    const busqueda = req.query.termino ? req.query.termino.toLowerCase().trim() : "";
    const maximo = req.query.maximo ? Number(req.query.maximo) : Infinity;

    const resultados = inventario.filter(producto => {
        const nombreProducto = producto.nombre.toLowerCase();
        const categoriaProducto = producto.categoria.toLowerCase();
        const coincideTexto = nombreProducto.includes(busqueda) || categoriaProducto.includes(busqueda);
        const esBarato = producto.precio <= maximo;
        return coincideTexto && esBarato;
    });

    res.json(resultados);
});

// --- 2. LÓGICA DEL CARRITO (AHORA CON TALLA Y COLOR) ---
app.get('/api/generar-pedido', (req, res) => {
    const pedidoRaw = req.query.pedido; // Espera formato: "id-talla-color,id-talla-color"
    
    if (!pedidoRaw) {
        return res.status(400).json({ error: "El carrito está vacío" });
    }

    const items = pedidoRaw.split(',');
    let listaTexto = "";
    let total = 0;

    items.forEach((item, index) => {
        // Separamos los 3 datos: ID, Talla y Color
        const [id, talla, color] = item.split('-');
        const producto = inventario.find(p => p.id == id);
        
        if (producto) {
            // El mensaje ahora incluye el color elegido
            listaTexto += `${index + 1}. ${producto.nombre} | Talla: ${talla} | Color: ${color} - $${producto.precio}\n`;
            total += producto.precio;
        }
    });

    const miTelefono = "50377058881"; // Recuerda poner tu número real
    const mensajeFinal = `*Sary's Boutique - Nuevo Pedido*\n\n${listaTexto}\n*Total a pagar: $${total}*`;
    
    const urlWa = `https://wa.me/${miTelefono}?text=${encodeURIComponent(mensajeFinal)}`;

    res.json({ url: urlWa });
});

app.listen(PORT, () => {
    console.log(`Servidor de Sary's Boutique corriendo en el puerto ${PORT}`);
});
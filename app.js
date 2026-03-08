/* ================================================================
   FRUTAS NATURALES DE GUATEMALA — app.js
   Toda la lógica de la aplicación: datos, navegación, carrito,
   cesta personalizada, sesión, y confirmación de pedido.
================================================================ */


/* ================================================================
   1. DATOS SIMULADOS
   Aquí están todos los datos que usaría un backend real.
   Para una app real, esto vendría de una API o base de datos.
================================================================ */

// Usuarios válidos para el login (simulados)
const USUARIOS_VALIDOS = [
  { usuario: 'cliente',  clave: '1234', nombre: 'Usuario' },
  { usuario: 'ana',      clave: 'ana', nombre: 'Ana' },
  { usuario: 'admin',    clave: 'admin', nombre: 'Administrador' },
];

// Catálogo de frutas con toda su información
const FRUTAS = [
  {
    id: 1,
    nombre: 'Mango Tommy',
    emoji: '🥭',
    precio: 5.50,
    unidad: 'unidad',
    origen: 'Escuintla, GT',
    categoria: 'tropical',
    stock: 'Disponible',
  },
  {
    id: 2,
    nombre: 'Papaya Maradol',
    emoji: '🍈',
    precio: 18.00,
    unidad: 'libra',
    origen: 'Petén, GT',
    categoria: 'tropical',
    stock: 'Disponible',
  },
  {
    id: 3,
    nombre: 'Piña Golden',
    emoji: '🍍',
    precio: 12.00,
    unidad: 'unidad',
    origen: 'Izabal, GT',
    categoria: 'tropical',
    stock: 'Disponible',
  },
  {
    id: 4,
    nombre: 'Banano Criollo',
    emoji: '🍌',
    precio: 3.00,
    unidad: 'racimo',
    origen: 'Alta Verapaz',
    categoria: 'tropical',
    stock: 'Disponible',
  },
  {
    id: 5,
    nombre: 'Naranja Valencia',
    emoji: '🍊',
    precio: 2.50,
    unidad: 'unidad',
    origen: 'Retalhuleu, GT',
    categoria: 'citrica',
    stock: 'Disponible',
  },
  {
    id: 6,
    nombre: 'Limón Persa',
    emoji: '🍋',
    precio: 1.50,
    unidad: 'unidad',
    origen: 'Suchitepéquez, GT',
    categoria: 'citrica',
    stock: 'Disponible',
  },
  {
    id: 7,
    nombre: 'Mandarina',
    emoji: '🍊',
    precio: 3.00,
    unidad: 'unidad',
    origen: 'Santa Rosa, GT',
    categoria: 'citrica',
    stock: 'Oferta',
  },
  {
    id: 8,
    nombre: 'Fresa',
    emoji: '🍓',
    precio: 15.00,
    unidad: 'libra',
    origen: 'Chimaltenango, GT',
    categoria: 'baya',
    stock: 'Disponible',
  },
  {
    id: 9,
    nombre: 'Mora',
    emoji: '🫐',
    precio: 20.00,
    unidad: 'libra',
    origen: 'San Marcos, GT',
    categoria: 'baya',
    stock: 'Limitado',
  },
  {
    id: 10,
    nombre: 'Sandía',
    emoji: '🍉',
    precio: 25.00,
    unidad: 'unidad',
    origen: 'Zacapa, GT',
    categoria: 'tropical',
    stock: 'Disponible',
  },
];

// Costo de envío fijo
const COSTO_ENVIO = 15.00;


/* ================================================================
   2. ESTADO DE LA APLICACIÓN
   Variables que cambian mientras el usuario usa la app.
================================================================ */

// Carrito: array de objetos { fruta, cantidad }
// Se guarda en localStorage para persistir si se recarga la página
let carrito = JSON.parse(localStorage.getItem('fng_carrito')) || [];

// Cesta personalizada: objeto { tamaño, límite, items: [{ fruta, cantidad }] }
let cesta = {
  tamano: 'pequeña',
  limite: 3,
  items: [],
};

// Nombre del usuario que inició sesión
let nombreUsuario = localStorage.getItem('fng_usuario') || '';

// Categoría seleccionada en el filtro
let categoriaActiva = 'all';


/* ================================================================
   3. INICIALIZACIÓN — se ejecuta cuando carga la página
================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  // Si el usuario ya había iniciado sesión, ir al catálogo
  if (nombreUsuario) {
    document.getElementById('user-name').textContent = nombreUsuario;
    goToScreen('screen-catalog');
  }

  // Renderizar el catálogo de frutas
  renderFruitsGrid(FRUTAS);

  // Renderizar la lista de frutas en la sección de cesta
  renderBasketFruits();

  // Actualizar el contador del carrito
  updateCartBadge();
});


/* ================================================================
   4. NAVEGACIÓN ENTRE PANTALLAS
================================================================ */

/**
 * Navega a la pantalla indicada por su ID.
 * @param {string} screenId - El ID del elemento de la pantalla destino
 */
function goToScreen(screenId) {
  // Ocultar todas las pantallas
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));

  // Mostrar la pantalla solicitada
  document.getElementById(screenId).classList.add('active');

  // Manejar visibilidad de la barra de navegación inferior
  const nav = document.getElementById('bottom-nav');
  const screensConNav = ['screen-catalog', 'screen-basket', 'screen-cart'];

  if (screensConNav.includes(screenId)) {
    nav.classList.remove('hidden');
  } else {
    nav.classList.add('hidden');
  }

  // Actualizar el ítem activo en la barra de navegación
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));

  if (screenId === 'screen-catalog') document.getElementById('nav-catalog').classList.add('active');
  if (screenId === 'screen-basket')  document.getElementById('nav-basket').classList.add('active');
  if (screenId === 'screen-cart') {
    document.getElementById('nav-cart').classList.add('active');
    renderCartScreen(); // Actualizar carrito al navegar a él
  }

  // Hacer scroll al inicio de la pantalla
  document.getElementById(screenId).scrollTop = 0;
}


/* ================================================================
   5. PANTALLA DE LOGIN
================================================================ */

/**
 * Maneja el intento de inicio de sesión.
 * Valida las credenciales contra los usuarios simulados.
 */
function handleLogin() {
  const inputUsuario = document.getElementById('login-user').value.trim();
  const inputClave   = document.getElementById('login-pass').value;
  const errorMsg     = document.getElementById('login-error');

  // Buscar si el usuario existe y la contraseña es correcta
  const usuarioEncontrado = USUARIOS_VALIDOS.find(
    u => u.usuario === inputUsuario && u.clave === inputClave
  );

  if (usuarioEncontrado) {
    // Login exitoso: guardar sesión y navegar al catálogo
    nombreUsuario = usuarioEncontrado.nombre;
    localStorage.setItem('fng_usuario', nombreUsuario);
    document.getElementById('user-name').textContent = nombreUsuario;
    errorMsg.classList.add('hidden');
    goToScreen('screen-catalog');
  } else {
    // Login fallido: mostrar mensaje de error
    errorMsg.classList.remove('hidden');
    // Efecto de vibración en los campos
    document.getElementById('login-user').style.animation = 'none';
    document.getElementById('login-pass').value = '';
  }
}

function handleLogout() {
  localStorage.removeItem('fng_usuario');
  localStorage.removeItem('fng_carrito');
  nombreUsuario = '';
  carrito = [];
  document.getElementById('login-user').value = '';
  document.getElementById('login-pass').value = '';
  updateCartBadge();
  goToScreen('screen-login');
}

// Permitir hacer login presionando la tecla Enter
document.addEventListener('keydown', function (e) {
  const loginScreen = document.getElementById('screen-login');
  if (e.key === 'Enter' && loginScreen.classList.contains('active')) {
    handleLogin();
  }
});


/* ================================================================
   6. PANTALLA DE CATÁLOGO
================================================================ */

/**
 * Renderiza las tarjetas de frutas en el grid del catálogo.
 * @param {Array} frutasAMostrar - Array de frutas a renderizar
 */
function renderFruitsGrid(frutasAMostrar) {
  const grid = document.getElementById('fruits-grid');

  // Si no hay frutas que mostrar
  if (frutasAMostrar.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 40px 0; color: var(--text-light);">
        <span style="font-size: 40px;">🔍</span>
        <p style="margin-top: 8px;">No se encontraron frutas</p>
      </div>
    `;
    return;
  }

  // Construir el HTML de todas las tarjetas
  grid.innerHTML = frutasAMostrar.map(fruta => {
    // Verificar si esta fruta ya está en el carrito (para resaltarla)
    const estaEnCarrito = carrito.some(item => item.fruta.id === fruta.id);

    return `
      <div class="fruit-card ${estaEnCarrito ? 'in-cart' : ''}" id="card-${fruta.id}">
        <div class="fruit-emoji-box">
          <span>${fruta.emoji}</span>
          <span class="fruit-stock-badge">${fruta.stock}</span>
        </div>
        <div class="fruit-info">
          <p class="fruit-name">${fruta.nombre}</p>
          <p class="fruit-origin">📍 ${fruta.origen}</p>
          <div class="fruit-footer">
            <p class="fruit-price">Q${fruta.precio.toFixed(2)} <span>/${fruta.unidad}</span></p>
            <button class="add-btn" onclick="addToCart(${fruta.id})">+</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Filtra las frutas por texto de búsqueda.
 * Se activa al escribir en la barra de búsqueda.
 */
function filterFruits() {
  const query = document.getElementById('search-input').value.toLowerCase();

  const filtradas = FRUTAS.filter(f => {
    const coincideTexto = f.nombre.toLowerCase().includes(query) || f.origen.toLowerCase().includes(query);
    const coincideCategoria = categoriaActiva === 'all' || f.categoria === categoriaActiva;
    return coincideTexto && coincideCategoria;
  });

  renderFruitsGrid(filtradas);
}

/**
 * Filtra las frutas por categoría.
 * Se activa al presionar los botones de filtro.
 * @param {string} categoria - Categoría seleccionada
 * @param {HTMLElement} boton - El botón que fue presionado
 */
function filterByCategory(categoria, boton) {
  categoriaActiva = categoria;

  // Actualizar estilo de los botones
  document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
  boton.classList.add('active');

  // Limpiar la búsqueda de texto y volver a filtrar
  document.getElementById('search-input').value = '';
  filterFruits();
}


/* ================================================================
   7. CARRITO DE COMPRAS
================================================================ */

/**
 * Agrega una fruta al carrito (desde el catálogo).
 * Si ya existe, incrementa la cantidad en 1.
 * @param {number} frutaId - ID de la fruta a agregar
 */
function addToCart(frutaId) {
  const fruta = FRUTAS.find(f => f.id === frutaId);
  if (!fruta) return;

  // Buscar si ya existe en el carrito
  const itemExistente = carrito.find(item => item.fruta.id === frutaId);

  if (itemExistente) {
    // Ya existe: incrementar cantidad
    itemExistente.cantidad += 1;
  } else {
    // No existe: agregar nuevo ítem
    carrito.push({ fruta: fruta, cantidad: 1 });
  }

  // Guardar en localStorage
  saveCart();

  // Actualizar la UI
  updateCartBadge();
  markCardAsInCart(frutaId);

  // Mostrar notificación toast
  showToast(`${fruta.emoji} ${fruta.nombre} agregado`);
}

/**
 * Elimina un ítem del carrito por el ID de la fruta.
 * @param {number} frutaId - ID de la fruta a eliminar
 */
function removeFromCart(frutaId) {
  carrito = carrito.filter(item => item.fruta.id !== frutaId);
  saveCart();
  updateCartBadge();
  renderCartScreen();
  renderFruitsGrid(getFilteredFruits()); // Actualizar tarjetas del catálogo
}

/**
 * Vacía completamente el carrito.
 */
function clearCart() {
  if (carrito.length === 0) return;
  carrito = [];
  saveCart();
  updateCartBadge();
  renderCartScreen();
  renderFruitsGrid(getFilteredFruits());
}

/**
 * Guarda el carrito en localStorage para que persista.
 */
function saveCart() {
  localStorage.setItem('fng_carrito', JSON.stringify(carrito));
}

/**
 * Actualiza el número que aparece en el ícono del carrito.
 */
function updateCartBadge() {
  const total = carrito.reduce((sum, item) => sum + item.cantidad, 0);
  document.getElementById('cart-count').textContent = total;
}

/**
 * Marca visualmente una tarjeta como "en el carrito".
 * @param {number} frutaId
 */
function markCardAsInCart(frutaId) {
  const card = document.getElementById(`card-${frutaId}`);
  if (card) card.classList.add('in-cart');
}

/**
 * Devuelve las frutas filtradas según el estado actual.
 */
function getFilteredFruits() {
  if (categoriaActiva === 'all') return FRUTAS;
  return FRUTAS.filter(f => f.categoria === categoriaActiva);
}

/**
 * Renderiza la pantalla del carrito con todos los ítems.
 */
function renderCartScreen() {
  const lista    = document.getElementById('cart-items-list');
  const vacio    = document.getElementById('cart-empty');
  const delivery = document.getElementById('delivery-section');

  if (carrito.length === 0) {
    // Mostrar estado vacío
    lista.innerHTML = '';
    vacio.classList.remove('hidden');
    delivery.classList.add('hidden');
    return;
  }

  // Ocultar estado vacío y mostrar ítems
  vacio.classList.add('hidden');
  delivery.classList.remove('hidden');

  // Construir la lista de ítems
  lista.innerHTML = carrito.map(item => `
    <div class="cart-item">
      <div class="cart-item-emoji">${item.fruta.emoji}</div>
      <div class="cart-item-details">
        <p class="cart-item-name">${item.fruta.nombre}</p>
        <p class="cart-item-meta">Q${item.fruta.precio.toFixed(2)} × ${item.cantidad} ${item.fruta.unidad}</p>
      </div>
      <span class="cart-item-subtotal">Q${(item.fruta.precio * item.cantidad).toFixed(2)}</span>
      <button class="remove-btn" onclick="removeFromCart(${item.fruta.id})">
        <span class="material-symbols-rounded">close</span>
      </button>
    </div>
  `).join('');

  // Calcular y mostrar totales
  updateTotals();
}

/**
 * Calcula y muestra el subtotal, costo de envío y total.
 */
function updateTotals() {
  const subtotal = carrito.reduce((sum, item) => sum + item.fruta.precio * item.cantidad, 0);
  const total    = subtotal + COSTO_ENVIO;

  document.getElementById('subtotal').textContent      = `Q${subtotal.toFixed(2)}`;
  document.getElementById('shipping-cost').textContent = `Q${COSTO_ENVIO.toFixed(2)}`;
  document.getElementById('total-price').textContent   = `Q${total.toFixed(2)}`;
}


/* ================================================================
   8. CESTA PERSONALIZADA
================================================================ */

/**
 * Cambia el tamaño de la cesta y actualiza el límite de frutas.
 * @param {string} tamano - 'pequeña', 'mediana' o 'grande'
 * @param {HTMLElement} elemento - El div de la opción seleccionada
 */
function selectBasketSize(tamano, elemento) {
  // Definir los límites según el tamaño
  const limites = { 'pequeña': 3, 'mediana': 6, 'grande': 10 };

  cesta.tamano = tamano;
  cesta.limite = limites[tamano];
  cesta.items  = []; // Reiniciar los ítems de la cesta al cambiar tamaño

  // Actualizar estilos de las opciones
  document.querySelectorAll('.basket-option').forEach(op => op.classList.remove('active'));
  elemento.classList.add('active');

  // Actualizar el contador de progreso
  updateBasketProgress();

  // Re-renderizar la lista de frutas de la cesta
  renderBasketFruits();
}

/**
 * Renderiza la lista de frutas en la pantalla de cesta personalizada.
 */
function renderBasketFruits() {
  const lista = document.getElementById('basket-fruits-list');

  lista.innerHTML = FRUTAS.map(fruta => {
    // Buscar si esta fruta ya está en la cesta
    const itemCesta = cesta.items.find(item => item.fruta.id === fruta.id);
    const cantidadActual = itemCesta ? itemCesta.cantidad : 0;

    return `
      <div class="basket-fruit-item">
        <div class="basket-fruit-emoji">${fruta.emoji}</div>
        <div class="basket-fruit-details">
          <p class="basket-fruit-name">${fruta.nombre}</p>
          <p class="basket-fruit-price">Q${fruta.precio.toFixed(2)}/${fruta.unidad}</p>
        </div>
        <div class="qty-control">
          <button class="qty-btn" onclick="changeBasketQty(${fruta.id}, -1)">−</button>
          <span class="qty-value" id="basket-qty-${fruta.id}">${cantidadActual}</span>
          <button class="qty-btn" onclick="changeBasketQty(${fruta.id}, +1)">+</button>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Cambia la cantidad de una fruta en la cesta.
 * @param {number} frutaId - ID de la fruta
 * @param {number} cambio  - +1 para aumentar, -1 para disminuir
 */
function changeBasketQty(frutaId, cambio) {
  const fruta = FRUTAS.find(f => f.id === frutaId);
  if (!fruta) return;

  // Buscar el ítem en la cesta
  let itemCesta = cesta.items.find(item => item.fruta.id === frutaId);

  // Calcular la nueva cantidad
  const cantidadActual = itemCesta ? itemCesta.cantidad : 0;
  const nuevaCantidad  = cantidadActual + cambio;

  // No permitir cantidades negativas
  if (nuevaCantidad < 0) return;

  // Verificar que no se exceda el límite de la cesta
  const totalActual = cesta.items.reduce((sum, item) => sum + item.cantidad, 0);
  if (cambio > 0 && totalActual >= cesta.limite) {
    showToast(`⚠️ Límite de cesta: ${cesta.limite} frutas`);
    return;
  }

  if (nuevaCantidad === 0) {
    // Eliminar de la cesta
    cesta.items = cesta.items.filter(item => item.fruta.id !== frutaId);
  } else if (itemCesta) {
    // Actualizar cantidad existente
    itemCesta.cantidad = nuevaCantidad;
  } else {
    // Agregar nuevo ítem
    cesta.items.push({ fruta: fruta, cantidad: nuevaCantidad });
  }

  // Actualizar el número en pantalla
  const qtySpan = document.getElementById(`basket-qty-${frutaId}`);
  if (qtySpan) qtySpan.textContent = nuevaCantidad;

  // Actualizar el indicador de progreso
  updateBasketProgress();
}

/**
 * Actualiza el contador de progreso de la cesta (ej: "3 / 6").
 */
function updateBasketProgress() {
  const total   = cesta.items.reduce((sum, item) => sum + item.cantidad, 0);
  const counter = document.getElementById('basket-counter');
  counter.textContent = `${total} / ${cesta.limite}`;
}

/**
 * Agrega todos los ítems de la cesta al carrito principal.
 */
function addBasketToCart() {
  if (cesta.items.length === 0) {
    showToast('⚠️ Agrega frutas a la cesta primero');
    return;
  }

  // Agregar cada ítem de la cesta al carrito
  cesta.items.forEach(itemCesta => {
    const itemCarrito = carrito.find(item => item.fruta.id === itemCesta.fruta.id);

    if (itemCarrito) {
      itemCarrito.cantidad += itemCesta.cantidad;
    } else {
      carrito.push({ fruta: itemCesta.fruta, cantidad: itemCesta.cantidad });
    }
  });

  saveCart();
  updateCartBadge();

  // Reiniciar la cesta
  cesta.items = [];
  renderBasketFruits();
  updateBasketProgress();

  showToast(`🧺 Cesta ${cesta.tamano} agregada al carrito`);

  // Navegar al carrito después de un momento
  setTimeout(() => goToScreen('screen-cart'), 800);
}


/* ================================================================
   9. CONFIRMACIÓN DEL PEDIDO
================================================================ */

/**
 * Valida los datos de entrega y confirma el pedido.
 */
function handleCheckout() {
  const direccion = document.getElementById('delivery-address').value.trim();
  const horario   = document.getElementById('delivery-time').value;

  // Validar que se ingresó una dirección
  if (!direccion) {
    showToast('⚠️ Ingresa tu dirección de entrega');
    document.getElementById('delivery-address').focus();
    return;
  }

  // Validar que se seleccionó un horario
  if (!horario) {
    showToast('⚠️ Selecciona un horario de entrega');
    return;
  }

  // Calcular el total del pedido
  const subtotal = carrito.reduce((sum, item) => sum + item.fruta.precio * item.cantidad, 0);
  const total    = subtotal + COSTO_ENVIO;

  // Generar un número de pedido aleatorio
  const numeroPedido = '#FNG-' + Math.floor(1000 + Math.random() * 9000);

  // Llenar la pantalla de confirmación con los datos del pedido
  document.getElementById('order-number').textContent  = numeroPedido;
  document.getElementById('confirm-address').textContent = direccion;
  document.getElementById('confirm-time').textContent  = horario;
  document.getElementById('confirm-total').textContent  = `Q${total.toFixed(2)}`;

  // Mostrar el resumen de ítems en la confirmación
  const confirmList = document.getElementById('confirm-items-list');
  confirmList.innerHTML = carrito.map(item => `
    <div class="confirm-item-row">
      <div class="confirm-item-left">
        <span>${item.fruta.emoji}</span>
        <span>${item.fruta.nombre} × ${item.cantidad}</span>
      </div>
      <span class="confirm-item-price">Q${(item.fruta.precio * item.cantidad).toFixed(2)}</span>
    </div>
  `).join('');

  // Agregar fila del envío
  confirmList.innerHTML += `
    <div class="confirm-item-row" style="color: var(--text-light); font-size: 12px;">
      <div class="confirm-item-left">
        <span>🚚</span><span>Costo de envío</span>
      </div>
      <span>Q${COSTO_ENVIO.toFixed(2)}</span>
    </div>
  `;

  // Vaciar el carrito después de confirmar
  carrito = [];
  saveCart();
  updateCartBadge();

  // También limpiar los campos del formulario
  document.getElementById('delivery-address').value = '';
  document.getElementById('delivery-time').value    = '';

  // Navegar a la pantalla de confirmación
  goToScreen('screen-confirm');
}

/**
 * Reinicia la app para hacer un nuevo pedido.
 * Lleva al usuario al catálogo.
 */
function newOrder() {
  // Reiniciar también la cesta
  cesta.items = [];
  renderBasketFruits();
  updateBasketProgress();
  renderFruitsGrid(FRUTAS);

  goToScreen('screen-catalog');
}


/* ================================================================
   10. TOAST DE NOTIFICACIÓN
   Muestra un mensaje temporal en la parte inferior de la pantalla.
================================================================ */

let toastTimeout = null;

/**
 * Muestra una notificación tipo toast por 2.5 segundos.
 * @param {string} mensaje - El texto a mostrar
 */
function showToast(mensaje) {
  // Eliminar toast existente si hay uno
  const existente = document.querySelector('.toast');
  if (existente) existente.remove();
  if (toastTimeout) clearTimeout(toastTimeout);

  // Crear el elemento del toast
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = mensaje;

  // Agregar al teléfono (no al body, para que quede dentro del shell)
  document.querySelector('.phone-shell').appendChild(toast);

  // Animación: mostrar
  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });

  // Ocultar después de 2.5 segundos
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}
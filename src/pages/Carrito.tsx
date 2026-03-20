import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Carrito.css';

const Carrito = () => {
    const navigate = useNavigate();
    const [carrito, setCarrito] = useState<any[]>([]);
    const [mensaje, setMensaje] = useState('');
    
    // Estados para el Modal estilo Factura
    const [showCheckout, setShowCheckout] = useState(false);
    const [procesandoPago, setProcesandoPago] = useState(false);
    const [compraExitosa, setCompraExitosa] = useState(false);

    const URL_API = 'http://localhost:3001/api';
    const id_usuario_actual = 4; // Tu usuario de prueba

    useEffect(() => {
        const carritoGuardado = JSON.parse(localStorage.getItem('carrito_epic') || '[]');
        setCarrito(carritoGuardado);
    }, []);

    const eliminarDelCarrito = (id_videojuego: number) => {
        const nuevoCarrito = carrito.filter(item => item.id_videojuego !== id_videojuego);
        setCarrito(nuevoCarrito);
        localStorage.setItem('carrito_epic', JSON.stringify(nuevoCarrito));
    };

    // Cálculos matemáticos para la factura
    const totalOriginal = carrito.reduce((sum, juego) => sum + Number(juego.precio_original || juego.precio), 0);
    const totalPagar = carrito.reduce((sum, juego) => sum + Number(juego.precio), 0);
    const descuentoTotal = totalOriginal - totalPagar;

    const confirmarCompra = async () => {
        if (carrito.length === 0) return;
        setProcesandoPago(true);

        try {
            // Recorremos el carrito y compramos cada juego
            for (const juego of carrito) {
                await fetch(`${URL_API}/comprar`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id_usuario: id_usuario_actual, id_videojuego: juego.id_videojuego })
                });
            }
            
            // Éxito: Mostramos la animación
            setCompraExitosa(true);
            
            // Esperamos 3 segundos viendo el Check y luego limpiamos todo
            setTimeout(() => {
                setShowCheckout(false);
                setCompraExitosa(false);
                setCarrito([]);
                localStorage.removeItem('carrito_epic');
                setMensaje('✅ ¡Compra realizada con éxito! Los juegos están en tu biblioteca.');
                
                setTimeout(() => setMensaje(''), 5000); // Ocultar mensaje verde después de 5s
            }, 3000);

        } catch (error) {
            setShowCheckout(false);
            setMensaje('❌ Hubo un error al procesar tu compra.');
        } finally {
            setProcesandoPago(false);
        }
    };

    return (
        <div className="carrito-wrapper">
            <div className="carrito-container">
                <nav className="detalle-nav">
                    <button onClick={() => navigate('/cliente')} className="btn-back-epic">
                        <span>‹</span> Seguir comprando
                    </button>
                </nav>

                <h1 className="carrito-titulo">Mi Carrito</h1>

                {mensaje && (
                    <div className={mensaje.includes('✅') ? "alerta-mensaje exito" : "alerta-mensaje error"}>
                        {mensaje}
                    </div>
                )}

                {carrito.length === 0 ? (
                    <div className="carrito-vacio">
                        <div className="vacio-icono">🛒</div>
                        <h2>Tu carrito está vacío</h2>
                        <p>Explora la tienda para encontrar juegos increíbles.</p>
                        <button onClick={() => navigate('/cliente')} className="btn-comprar-epic btn-explorar">
                            Ir a la tienda
                        </button>
                    </div>
                ) : (
                    <div className="carrito-grid">
                        {/* Lista de juegos */}
                        <div className="carrito-items">
                            {carrito.map((juego, index) => {
                                const tieneDescuento = juego.precio_original && Number(juego.precio) < Number(juego.precio_original);
                                const porcentaje = tieneDescuento ? Math.round(((juego.precio_original - juego.precio) / juego.precio_original) * 100) : 0;

                                return (
                                    <div className="carrito-item-card" key={index}>
                                        <img src={juego.url_imagen} alt={juego.titulo} className="item-img" />
                                        <div className="item-info">
                                            <div className="item-badge">Juego base</div>
                                            <h3>{juego.titulo}</h3>
                                            <button onClick={() => eliminarDelCarrito(juego.id_videojuego)} className="btn-eliminar">
                                                Eliminar
                                            </button>
                                        </div>
                                        <div className="item-precio">
                                            {tieneDescuento && (
                                                <div className="descuento-badge">-{porcentaje}%</div>
                                            )}
                                            <div className="precios-textos">
                                                {tieneDescuento && (
                                                    <span className="precio-tachado">USD {Number(juego.precio_original).toFixed(2)}</span>
                                                )}
                                                <span className="precio-final">USD {Number(juego.precio).toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Resumen Lateral */}
                        <div className="carrito-resumen">
                            <h2>Resumen de juegos y aplicaciones</h2>
                            
                            <div className="resumen-row">
                                <span>Precio original</span>
                                <span>USD {totalOriginal.toFixed(2)}</span>
                            </div>
                            
                            {descuentoTotal > 0 && (
                                <div className="resumen-row descuento-row">
                                    <span>Descuentos aplicados</span>
                                    <span>-USD {descuentoTotal.toFixed(2)}</span>
                                </div>
                            )}
                            
                            <hr className="resumen-divider" />
                            
                            <div className="resumen-row total-row">
                                <span>Total a pagar</span>
                                <span>USD {totalPagar.toFixed(2)}</span>
                            </div>

                            <button 
                                onClick={() => setShowCheckout(true)} 
                                className="btn-comprar-epic w-100 mt-4"
                            >
                                REALIZAR PEDIDO
                            </button>
                            
                            <p className="terminos-mini">
                                Al hacer clic en "Realizar pedido", confirmas que estás de acuerdo con los Términos de Servicio.
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* MODAL DE PAGO (ESTILO FACTURA / EPIC GAMES) */}
            {showCheckout && (
                <div className="checkout-overlay">
                    <div className="checkout-modal">
                        
                        {compraExitosa ? (
                            /* PANTALLA DE ÉXITO ANIMADA */
                            <div className="checkout-success-view">
                                <div className="success-animation">
                                    <svg className="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                                        <circle className="checkmark__circle" cx="26" cy="26" r="25" fill="none" />
                                        <path className="checkmark__check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
                                    </svg>
                                </div>
                                <h2 className="success-title">¡Gracias por tu compra!</h2>
                                <p className="success-message">Los artículos se han añadido a tu biblioteca.</p>
                            </div>
                        ) : (
                            /* PANTALLA DE FACTURA NORMAL */
                            <>
                                <div className="checkout-header">
                                    <h2>RESUMEN DEL PEDIDO</h2>
                                    <button onClick={() => setShowCheckout(false)} className="checkout-close-btn">&times;</button>
                                </div>

                                <div className="checkout-body">
                                    {/* Lista resumida de productos en lugar de imagen */}
                                    <div className="checkout-multi-items" style={{ marginBottom: '1.5rem' }}>
                                        <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>
                                            Tu pedido ({carrito.length} {carrito.length === 1 ? 'artículo' : 'artículos'})
                                        </h3>
                                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '0.85rem', color: '#555' }}>
                                            {carrito.slice(0, 3).map((j: any) => (
                                                <li key={j.id_videojuego} style={{ marginBottom: '4px' }}>• {j.titulo}</li>
                                            ))}
                                            {carrito.length > 3 && (
                                                <li style={{ color: '#0074e4', fontWeight: 'bold' }}>y {carrito.length - 3} artículo(s) más...</li>
                                            )}
                                        </ul>
                                    </div>

                                    <div className="checkout-invoice">
                                        <div className="invoice-row">
                                            <span>Precio Original</span>
                                            <span>USD {totalOriginal.toFixed(2)}</span>
                                        </div>
                                        {descuentoTotal > 0 && (
                                            <div className="invoice-row">
                                                <span>Descuento total</span>
                                                <span>-USD {descuentoTotal.toFixed(2)}</span>
                                            </div>
                                        )}
                                        <hr className="invoice-divider" />
                                        <div className="invoice-row total-row">
                                            <span>Total</span>
                                            <span>USD {totalPagar.toFixed(2)}</span>
                                        </div>
                                    </div>

                                    <div className="checkout-rewards">
                                        <span className="rewards-icon">✪</span>
                                        <span>Gana <strong>USD {(totalPagar * 0.05).toFixed(2)}</strong> en recompensas de Epic con esta compra.</span>
                                    </div>

                                    <div className="checkout-creator">
                                        <input type="text" placeholder="Ingresa el código de creador" />
                                    </div>

                                    <div className="checkout-terms">
                                        <label className="terms-label">
                                            <input type="checkbox" className="terms-checkbox" />
                                            <span>Haz clic aquí para aceptar compartir tu correo electrónico con los desarrolladores para fines de marketing según su <a href="#">política de privacidad</a>.</span>
                                        </label>
                                        <p className="help-link">¿Necesitas ayuda? <a href="#">Contáctanos</a></p>
                                    </div>

                                    <div className="checkout-disclaimer">
                                        Adquirirás una licencia digital de estos productos. Para ver todos los términos, consulta la <a href="#">política de compra</a>.<br /><br />
                                        Al seleccionar "Realizar pedido" a continuación, declaras que eres mayor de 18 años y aceptas el <a href="#">Acuerdo de licencia de usuario final</a>.
                                    </div>
                                </div>

                                <div className="checkout-footer">
                                    <button 
                                        onClick={confirmarCompra} 
                                        disabled={procesandoPago} 
                                        className="btn-realizar-pedido"
                                    >
                                        {procesandoPago ? 'PROCESANDO...' : 'CONFIRMAR Y PAGAR'}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Carrito;
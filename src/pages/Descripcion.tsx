import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../styles/Descripcion.css';

const Descripcion = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [juego, setJuego] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [mensaje, setMensaje] = useState('');

    const [showCheckout, setShowCheckout] = useState(false);
    const [procesandoPago, setProcesandoPago] = useState(false);
    const [yaComprado, setYaComprado] = useState(false);
    const [compraExitosa, setCompraExitosa] = useState(false);
    const [enCarrito, setEnCarrito] = useState(false); // ESTADO PARA EL CARRITO

    const URL_API = 'http://localhost:3001/api';
    const id_usuario_actual = 4;

    useEffect(() => {
        const cargarDatos = async () => {
            try {
                const resJuegos = await fetch(`${URL_API}/juegos`);
                const dataJuegos = await resJuegos.json();
                const juegoEncontrado = dataJuegos.find((j: any) => j.id_videojuego === Number(id));
                setJuego(juegoEncontrado);

                if (juegoEncontrado) {
                    const resCompras = await fetch(`${URL_API}/compras/${id_usuario_actual}`);
                    const dataCompras = await resCompras.json();
                    const loTiene = dataCompras.some((compra: any) => compra.juego === juegoEncontrado.titulo);
                    setYaComprado(loTiene);
                }
            } catch (error) {
                console.error("Error al cargar:", error);
            } finally {
                setLoading(false);
            }
        };

        cargarDatos();

        // Verificar si el juego ya está en el carrito al cargar
        const carritoGuardado = JSON.parse(localStorage.getItem('carrito_epic') || '[]');
        const yaEsta = carritoGuardado.some((item: any) => item.id_videojuego === Number(id));
        setEnCarrito(yaEsta);

    }, [id]);

    const mostrarAlerta = (msg: string) => {
        setMensaje(msg);
        setTimeout(() => setMensaje(''), 4000);
    };

    // FUNCIÓN PARA AGREGAR AL CARRITO
    const agregarAlCarrito = () => {
        let carritoGuardado = JSON.parse(localStorage.getItem('carrito_epic') || '[]');
        
        // Evitar duplicados
        if (!carritoGuardado.some((item: any) => item.id_videojuego === juego.id_videojuego)) {
            carritoGuardado.push(juego);
            localStorage.setItem('carrito_epic', JSON.stringify(carritoGuardado));
            setEnCarrito(true);
            mostrarAlerta(`🛒 ${juego.titulo} se añadió a tu carrito.`);
        }
    };

    const confirmarCompra = async () => {
        setProcesandoPago(true);
        try {
            const response = await fetch(`${URL_API}/comprar`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id_usuario: id_usuario_actual, id_videojuego: juego.id_videojuego })
            });

            if (response.ok) {
                setCompraExitosa(true);
                setJuego({ ...juego, stock: juego.stock - 1 });
                setYaComprado(true);
                
                setTimeout(() => {
                    setShowCheckout(false);
                    setCompraExitosa(false);
                }, 3000);

            } else {
                const errorData = await response.json();
                mostrarAlerta(`❌ Error: ${errorData.error || 'No se pudo procesar la compra.'}`);
            }
        } catch (error) {
            mostrarAlerta("❌ Error de conexión con el servidor.");
        } finally {
            setProcesandoPago(false);
        }
    };

    if (loading) return <div className="loading-screen">Cargando...</div>;
    if (!juego) return <div className="error-screen"><h2>Juego no encontrado</h2></div>;

    const tieneDescuento = juego.precio_original && Number(juego.precio) < Number(juego.precio_original);
    const porcentajeDescuento = tieneDescuento 
        ? Math.round(((juego.precio_original - juego.precio) / juego.precio_original) * 100) 
        : 0;

    return (
        <div className="detalle-wrapper">
            <div className="detalle-container">
                <nav className="detalle-nav">
                    <button onClick={() => navigate('/cliente')} className="btn-back-epic">
                        <span>‹</span> Volver a la tienda
                    </button>
                </nav>

                {mensaje && (
                    <div className="alerta-mensaje">
                        {mensaje}
                    </div>
                )}

                <header className="epic-header-top">
                    <h1 className="juego-titulo-main">{juego.titulo}</h1>
                    <div className="epic-tabs">
                        <span className="epic-tab active">Información general</span>
                        <span className="epic-tab">Logros</span>
                    </div>
                </header>

                <div className="detalle-grid">
                    <div className="col-multimedia">
                        <div className="imagen-principal-container">
                            <img src={juego.url_imagen} alt={juego.titulo} className="imagen-principal" />
                        </div>
                        
                        <div className="carousel-thumbnails">
                            <button className="carousel-arrow">‹</button>
                            <div className="thumbnails-track">
                                <div className="thumb active"><img src={juego.url_imagen} alt="thumb1" /></div>
                                <div className="thumb"><img src={juego.url_imagen} alt="thumb2" /></div>
                                <div className="thumb"><img src={juego.url_imagen} alt="thumb3" /></div>
                                <div className="thumb"><img src={juego.url_imagen} alt="thumb4" /></div>
                                <div className="thumb"><img src={juego.url_imagen} alt="thumb5" /></div>
                            </div>
                            <button className="carousel-arrow">›</button>
                        </div>

                        <div className="epic-section-block mt-4">
                            <h2 className="section-title">Logros disponibles</h2>
                            <div className="logros-grid">
                                <div className="logro-card"><div className="logro-img img-1"></div><p>Arsenal</p><span>🏆 75 de EXP</span></div>
                                <div className="logro-card"><div className="logro-img img-2"></div><p>Charon has a...</p><span>🏆 10 de EXP</span></div>
                                <div className="logro-card"><div className="logro-img img-3"></div><p>Darvin Award</p><span>🏆 15 de EXP</span></div>
                            </div>
                            <a href="#" className="link-epic">Ver todos los logros de 30 →</a>
                        </div>

                        <div className="epic-section-block mt-4">
                            <h2 className="section-title">Calificaciones y reseñas</h2>
                            <div className="resenas-stats">
                                <div className="stat-circle"><h3>29 %</h3><p>Recomiendan</p></div>
                                <div className="stat-circle"><h3>65</h3><p>Calificación</p></div>
                                <div className="stat-circle"><h3>Débil</h3><p>Valoración</p></div>
                            </div>
                        </div>
                    </div>

                    <div className="col-compra">
                        <div className="compra-card">
                            <div className="logo-juego-mini">
                                <img src={juego.url_imagen} alt="Logo" />
                            </div>

                            <div className="esrb-box">
                                <div className="esrb-icon">M</div>
                                <div className="esrb-text">
                                    <strong>Mature 17+</strong>
                                    <span>Blood and Gore, Strong Language, Violence</span>
                                </div>
                            </div>

                            <div className="badge-juego-base">Juego base</div>

                            <div className="precio-seccion-epic">
                                {tieneDescuento ? (
                                    <>
                                        <div className="descuento-badge">-{porcentajeDescuento} %</div>
                                        <div className="precio-tachado">USD {Number(juego.precio_original).toFixed(2)}*</div>
                                        <div className="precio-final">USD {Number(juego.precio).toFixed(2)}</div>
                                    </>
                                ) : (
                                    <div className="precio-final">USD {Number(juego.precio).toFixed(2)}</div>
                                )}
                            </div>

                            <p className="oferta-termina">La oferta termina el 24/3/2026 a las 10:00</p>

                            <div className="botones-accion-row">
                                <button
                                    className="btn-comprar-epic"
                                    disabled={juego.stock <= 0 || yaComprado}
                                    onClick={() => setShowCheckout(true)}
                                >
                                    {yaComprado ? 'EN BIBLIOTECA' : (juego.stock > 0 ? 'Cómpralo ya' : 'AGOTADO')}
                                </button>
                                
                                {/* BOTÓN DE CARRITO ACTUALIZADO */}
                                {!yaComprado && (
                                    <button 
                                        className="btn-icon-cart" 
                                        onClick={agregarAlCarrito}
                                        disabled={enCarrito || juego.stock <= 0}
                                        title={enCarrito ? "Ya está en el carrito" : "Añadir al carrito"}
                                        style={{ 
                                            backgroundColor: enCarrito ? '#05d581' : '', 
                                            color: enCarrito ? '#000' : '',
                                            cursor: enCarrito ? 'default' : 'pointer' 
                                        }}
                                    >
                                        {enCarrito ? '✔️' : '🛒'}
                                    </button>
                                )}
                            </div>

                            <button className="btn-secondary-epic mt-2">
                                + Lista de deseos
                            </button>

                            <div className="metadatos-grid">
                                <div className="meta-row">
                                    <span className="meta-label">Recompensas de Epic</span>
                                    <span className="meta-value">Obtén una devolución del 5 %</span>
                                </div>
                                <div className="meta-row">
                                    <span className="meta-label">Tipo de reembolso</span>
                                    <span className="meta-value">Reembolsable de forma automática</span>
                                </div>
                                <div className="meta-row">
                                    <span className="meta-label">Stock Actual</span>
                                    <span className="meta-value">{juego.stock} uds.</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {showCheckout && (
                <div className="checkout-overlay">
                    <div className="checkout-modal">
                        
                        {compraExitosa ? (
                            <div className="checkout-success-view">
                                <div className="success-animation">
                                    <svg className="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                                        <circle className="checkmark__circle" cx="26" cy="26" r="25" fill="none" />
                                        <path className="checkmark__check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
                                    </svg>
                                </div>
                                <h2 className="success-title">¡Gracias por tu compra!</h2>
                                <p className="success-message"><strong>{juego.titulo}</strong> se ha añadido a tu biblioteca.</p>
                            </div>
                        ) : (
                            <>
                                <div className="checkout-header">
                                    <h2>RESUMEN DEL PEDIDO</h2>
                                    <button onClick={() => setShowCheckout(false)} className="checkout-close-btn">&times;</button>
                                </div>

                                <div className="checkout-body">
                                    <div className="checkout-product">
                                        <img src={juego.url_imagen} alt={juego.titulo} className="checkout-img" />
                                        <div className="checkout-product-info">
                                            <h3>{juego.titulo}</h3>
                                            <p className="checkout-dev">{juego.categoria || 'Juego Digital'}</p>
                                            <div className="checkout-product-price">
                                                {tieneDescuento && <span className="descuento-badge">-{porcentajeDescuento}%</span>}
                                                {tieneDescuento && <span className="precio-tachado">USD {Number(juego.precio_original).toFixed(2)}</span>}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="checkout-invoice">
                                        <div className="invoice-row">
                                            <span>Precio</span>
                                            <span>USD {tieneDescuento ? Number(juego.precio_original).toFixed(2) : Number(juego.precio).toFixed(2)}</span>
                                        </div>
                                        {tieneDescuento && (
                                            <div className="invoice-row">
                                                <span>Descuento por oferta</span>
                                                <span>-USD {(Number(juego.precio_original) - Number(juego.precio)).toFixed(2)}</span>
                                            </div>
                                        )}
                                        <hr className="invoice-divider" />
                                        <div className="invoice-row total-row">
                                            <span>Total</span>
                                            <span>USD {Number(juego.precio).toFixed(2)}</span>
                                        </div>
                                    </div>

                                    <div className="checkout-rewards">
                                        <span className="rewards-icon">✪</span>
                                        <span>Gana <strong>USD {(Number(juego.precio) * 0.05).toFixed(2)}</strong> en recompensas de Epic con esta compra.</span>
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
                                        Adquirirás una licencia digital de este producto. Para ver todos los términos, consulta la <a href="#">política de compra</a>.<br /><br />
                                        Al seleccionar "Realizar pedido" a continuación, declaras que eres mayor de 18 años y aceptas el <a href="#">Acuerdo de licencia de usuario final</a>.
                                    </div>
                                </div>

                                <div className="checkout-footer">
                                    <button 
                                        onClick={confirmarCompra} 
                                        disabled={procesandoPago} 
                                        className="btn-realizar-pedido"
                                    >
                                        {procesandoPago ? 'PROCESANDO...' : 'REALIZAR PEDIDO'}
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

export default Descripcion;
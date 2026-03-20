import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Cliente.css';

const Cliente = () => {
  const navigate = useNavigate();
  const [tabActiva, setTabActiva] = useState('tienda');
  const [catalogo, setCatalogo] = useState<any[]>([]);
  const [biblioteca, setBiblioteca] = useState<any[]>([]);
  const [totalGastado, setTotalGastado] = useState(0);
  const [mensaje, setMensaje] = useState('');
  const [heroIndex, setHeroIndex] = useState(0);

  const URL_API = 'http://localhost:3001/api';
  
  const nombre_usuario_actual = localStorage.getItem('userName') || 'Gamer_X';

  const cargarDatos = async () => {
    try {
      const resCatalogo = await fetch(`${URL_API}/juegos`);
      const dataCatalogo = await resCatalogo.json();
      setCatalogo(dataCatalogo);

      setBiblioteca([]);
      setTotalGastado(0);

    } catch (error) {
      console.error("Error al cargar datos:", error);
      mostrarAlerta("❌ Error al conectar con el servidor.");
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    if (catalogo.length === 0 || tabActiva !== 'tienda') return;
    
    const maxIndex = Math.min(catalogo.length, 5) - 1;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 5000);

    return () => clearInterval(timer);
  }, [catalogo, tabActiva]);

  const mostrarAlerta = (msg: string) => {
    setMensaje(msg);
    setTimeout(() => setMensaje(''), 4000);
  };

  // FUNCIÓN PARA CERRAR SESIÓN CORRECTAMENTE
  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userRole');
    navigate('/login');
  };

  const heroGames = catalogo.slice(0, 5);
  const juegoDestacado = heroGames[heroIndex];

  return (
    <div className="cliente-wrapper epic-theme">
      <div className="cliente-layout">
        
        {/* SIDEBAR */}
        <aside className="cliente-sidebar">
          <div className="brand-epic">
            <h2>G-STORE</h2>
          </div>
          
          <nav className="cliente-nav">
            <button 
              className={`nav-btn ${tabActiva === 'tienda' ? 'active' : ''}`}
              onClick={() => setTabActiva('tienda')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
              Tienda
            </button>
            <button 
              className={`nav-btn ${tabActiva === 'biblioteca' ? 'active' : ''}`}
              onClick={() => setTabActiva('biblioteca')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>
              Biblioteca
            </button>
            <div className="nav-divider"></div>
            
            <button onClick={handleLogout} className="nav-btn return-btn" style={{background: 'transparent', border: 'none', textAlign: 'left', width: '100%', cursor: 'pointer', color: '#ff4a4a'}}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
              Cerrar Sesión
            </button>
          </nav>

          <div className="sidebar-bottom">
            <div className="wallet-mini">
              <span className="wallet-label">Billetera</span>
              <span className="wallet-amount">${totalGastado.toFixed(2)}</span>
            </div>
            
            <div className="profile-zone-mini">
              <div className="avatar-gamer-mini">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${nombre_usuario_actual}`} alt="Avatar" />
              </div>
              <div className="profile-info-mini">
                <span className="gamer-username-mini" style={{textTransform: 'capitalize'}}>{nombre_usuario_actual}</span>
                <span className="role-tag-mini">En línea</span>
              </div>
            </div>
          </div>
        </aside>

        {/* PANEL CENTRAL */}
        <main className="cliente-main">
          <header className="main-header epic-header">
            <div className="search-bar-epic">
              <input type="text" placeholder="Buscar en la tienda" />
            </div>
            <div className="header-links">
              <span className={tabActiva === 'tienda' ? 'active' : ''} onClick={() => setTabActiva('tienda')}>Descubre</span>
              <span className={tabActiva === 'biblioteca' ? 'active' : ''} onClick={() => setTabActiva('biblioteca')}>Biblioteca</span>
              <span className={tabActiva === 'carrito' ? 'active' : ''} onClick={() => navigate('/carrito')}>Carrito</span>
            </div>
          </header>

          {mensaje && (
            <div className="alert-box-gamer">
              <span className="alert-icon">✨</span> {mensaje}
            </div>
          )}

          {/* VISTA 1: TIENDA */}
          {tabActiva === 'tienda' && (
            <div className="tienda-container">
              
              {juegoDestacado && (
                <div className="epic-hero-section">
                  <div 
                    key={juegoDestacado.id_videojuego} 
                    className="hero-main-game fade-in-anim" 
                    onClick={() => navigate(`/juego/${juegoDestacado.id_videojuego}`)}
                  >
                    <img src={juegoDestacado.url_imagen || "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070"} alt={juegoDestacado.titulo} className="hero-bg" />
                    <div className="hero-gradient"></div>
                    <div className="hero-content">
                      <span className="hero-category">{juegoDestacado.categoria || "Juego Nuevo"}</span>
                      <h2 className="hero-title">{juegoDestacado.titulo}</h2>
                      <p className="hero-desc">¡Disponible ahora! Descubre este increíble título y sumérgete en una nueva aventura.</p>
                      <div className="hero-actions">
                        <span className="hero-price">${juegoDestacado.precio}</span>
                      </div>
                    </div>
                  </div>

                  <div className="hero-side-list">
                    {heroGames.map((juego, index) => (
                      <div 
                        key={juego.id_videojuego} 
                        className={`side-list-item ${index === heroIndex ? 'active' : ''}`} 
                        onMouseEnter={() => setHeroIndex(index)} 
                        onClick={() => navigate(`/juego/${juego.id_videojuego}`)}
                      >
                        <div className="side-img-wrapper">
                          {juego.url_imagen ? (
                            <img src={juego.url_imagen} alt={juego.titulo} />
                          ) : (
                            <span className="placeholder-mini">🎮</span>
                          )}
                        </div>
                        <div className="side-info">
                          <h4>{juego.titulo}</h4>
                          <span>${juego.precio}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="section-divider">
                <h3>Descubre algo nuevo <span>›</span></h3>
              </div>
              
              <div className="store-grid">
                {catalogo.map(juego => (
                  <div key={juego.id_videojuego} className="game-card-epic" onClick={() => navigate(`/juego/${juego.id_videojuego}`)}>
                    <div className="game-image-placeholder">
                      {juego.url_imagen ? (
                        <img src={juego.url_imagen} alt={juego.titulo} className="game-cover-epic" />
                      ) : (
                        <span style={{ fontSize: '3rem' }}>🎮</span>
                      )}
                    </div>
                    <div className="game-info-epic">
                      <span className="game-category-epic">{juego.categoria || 'JUEGO BASE'}</span>
                      <h3 className="game-title-epic">{juego.titulo}</h3>
                      {juego.precio_original && Number(juego.precio) < Number(juego.precio_original) ? (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '8px' }}>
                          <span style={{ background: '#0ebcff', color: '#000', padding: '4px 12px', borderRadius: '15px', fontWeight: 'bold', fontSize: '0.9rem' }}>
                            -{Math.round(((juego.precio_original - juego.precio) / juego.precio_original) * 100)}%
                          </span>
                          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column' }}>
                            <span style={{ textDecoration: 'line-through', color: '#888', fontSize: '0.85rem', marginBottom: '2px' }}>
                              USD {juego.precio_original}*
                            </span>
                            <span className="game-price-epic" style={{ padding: 0, marginTop: 0, fontSize: '1.1rem' }}>USD {juego.precio}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="game-price-epic" style={{ textAlign: 'right', marginTop: '10px' }}>USD {juego.precio}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VISTA 2: BIBLIOTECA - AHORA SIEMPRE ESTÁ VACÍA AL INICIO */}
          {tabActiva === 'biblioteca' && (
            <div className="library-section">
              <h2 style={{ marginBottom: '2rem', fontSize: '1.5rem' }}>Mi Colección</h2>
              <div className="library-grid">
                {biblioteca.length > 0 ? biblioteca.map(item => (
                  <div key={item.id_compra} className="library-card">
                    <div className="library-image-wrapper">
                      {item.url_imagen ? <img src={item.url_imagen} alt={item.juego} className="library-cover" /> : <span className="library-placeholder-icon">🎮</span>}
                      <div className="library-overlay">
                        <button className="btn-play-epic">▶ Instalar / Jugar</button>
                      </div>
                    </div>
                    <div className="library-info">
                      <h4 className="library-game-title">{item.juego}</h4>
                      <span className="library-date">Adquirido: {new Date(item.fecha_compra).toLocaleDateString()}</span>
                    </div>
                  </div>
                )) : (
                  <div style={{ width: '100%', gridColumn: '1 / -1', padding: '40px', textAlign: 'center', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                    <span style={{ fontSize: '3rem', display: 'block', marginBottom: '15px', opacity: 0.5 }}>🎮</span>
                    <p style={{ color: '#8b949e', fontSize: '1.1rem', margin: 0 }}>
                      Aún no tienes juegos en tu biblioteca.<br/>
                      <span style={{ fontSize: '0.9rem', opacity: 0.7 }}>¡Explora la tienda para añadir tu primera aventura!</span>
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Cliente;
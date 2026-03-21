import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Catalogo.css';

const Catalogo = () => {
  const [juegos, setJuegos] = useState<any[]>([]);
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todos');
  
  // NUEVO: Estado para controlar el modal
  const [juegoSeleccionado, setJuegoSeleccionado] = useState<any | null>(null);

  useEffect(() => {
    const obtenerJuegos = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/juegos');
        const data = await response.json();
        setJuegos(data);
      } catch (error) {
        console.error("Error al cargar el catálogo:", error);
      }
    };
    obtenerJuegos();
  }, []);

  const juegosFiltrados = categoriaFiltro === 'Todos' 
    ? juegos 
    : juegos.filter(j => j.categoria === categoriaFiltro);

  const categorias = ['Todos', ...new Set(juegos.map(j => j.categoria))];

  return (
    <div className="catalogo-dark-container">
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      
      <div className="nav-top">
         <Link to="/" className="back-link">
           <span className="back-icon">←</span> Volver al Inicio
         </Link>
      </div>
      
      <header className="catalogo-header">
        <span className="top-tag">Explora la colección</span>
        <h1 className="main-title">G-STORE <span className="gradient-text">Catalogo</span></h1>
        
        <div className="filter-pills">
          {categorias.map(cat => (
            <button 
              key={cat} 
              className={`pill-btn ${categoriaFiltro === cat ? 'active' : ''}`}
              onClick={() => setCategoriaFiltro(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      <main className="cards-layout">
        {juegosFiltrados.map((juego) => (
          // NUEVO: Al hacer clic en la tarjeta, abrimos el modal
          <div 
            key={juego.id_videojuego} 
            className="soft-card" 
            onClick={() => setJuegoSeleccionado(juego)}
            style={{ cursor: 'pointer' }}
          >
            
            <div className="card-image">
               {juego.url_imagen && juego.url_imagen !== '' ? (
                 <img src={juego.url_imagen} alt={juego.titulo} className="game-cover" />
               ) : (
                 <div className="image-placeholder">🎮</div>
               )}
            </div>
            
            <div className="card-content">
              <h3>{juego.titulo}</h3>
              <div className="card-footer">
                <div className="price-info" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                   {juego.precio_original && Number(juego.precio) < Number(juego.precio_original) && (
                       <span style={{ textDecoration: 'line-through', color: '#999', fontSize: '0.8rem' }}>
                           ${juego.precio_original}*
                       </span>
                   )}
                   <div>
                       <span className="price-symbol">$</span>
                       <span className="price-value">{juego.precio}</span>
                   </div>
                </div>
                <div className={`status-dot ${juego.stock > 0 ? 'available' : 'empty'}`}>
                   {juego.stock > 0 ? 'En Stock' : 'Agotado'}
                </div>
              </div>
              
              {/* Le ponemos e.stopPropagation() para que al dar clic al botón no se abra el modal también */}
              <button 
                className="cta-button" 
                disabled={juego.stock <= 0}
                onClick={(e) => {
                  e.stopPropagation(); 
                  alert("Agregado al carrito: " + juego.titulo);
                }}
              >
                {juego.stock > 0 ? 'Añadir al carrito' : 'No disponible'}
              </button>
            </div>
          </div>
        ))}
      </main>

      {/* ==========================================
          NUEVO: MODAL DE DESCRIPCIÓN DEL JUEGO
          ========================================== */}
      {juegoSeleccionado && (
        <div className="cat-modal-overlay" onClick={() => setJuegoSeleccionado(null)}>
          <div className="cat-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="cat-close-btn" onClick={() => setJuegoSeleccionado(null)}>×</button>
            
            <div className="cat-modal-grid">
              <div className="cat-modal-img-box">
                {juegoSeleccionado.url_imagen ? (
                  <img src={juegoSeleccionado.url_imagen} alt={juegoSeleccionado.titulo} />
                ) : (
                  <div className="image-placeholder" style={{ height: '100%', borderRadius: '12px' }}>🎮</div>
                )}
              </div>
              
              <div className="cat-modal-info">
                <h2>{juegoSeleccionado.titulo}</h2>
                
                <div className="cat-modal-price">
                  <span className="price-symbol" style={{ fontSize: '1.5rem' }}>$</span>
                  <span className="price-value" style={{ fontSize: '2rem' }}>{juegoSeleccionado.precio}</span>
                </div>
                
                <div className="cat-modal-desc">
                  <h4>Acerca de este juego:</h4>
                  <p>
                    {juegoSeleccionado.descripcion || 
                    `Sumérgete en una increíble aventura de ${juegoSeleccionado.categoria}. Disfruta de horas de entretenimiento, gráficos impresionantes y una jugabilidad diseñada para llevarte al límite. ¿Estás listo para el desafío?`}
                  </p>
                </div>

                <div className="cat-modal-stock">
                  Stock disponible: <strong style={{ color: juegoSeleccionado.stock > 0 ? '#05d581' : '#ff4a4a' }}>{juegoSeleccionado.stock} unidades</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Catalogo;
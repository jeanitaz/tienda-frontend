import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Catalogo.css';

const Catalogo = () => {
  const [juegos, setJuegos] = useState<any[]>([]);
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todos');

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
    <div className="catalogo-light-container">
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
          <div key={juego.id_videojuego} className="soft-card">
            
            {/* CORRECCIÓN: Aquí agregamos la imagen real */}
            <div className="card-image">
               <span className="category-label">{juego.categoria}</span>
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
              
              <button className="cta-button" disabled={juego.stock <= 0}>
                {juego.stock > 0 ? 'Añadir al carrito' : 'No disponible'}
              </button>
            </div>
          </div>
        ))}
      </main>
    </div>
  );
};

export default Catalogo;
import { Link } from 'react-router-dom';
import '../styles/Home.css';

export default function Home() {
  return (
    <div className="home-container">
      {/* Background shape layers */}
      <div className="h-bg-shape h-shape-1"></div>
      <div className="h-bg-shape h-shape-2"></div>
      <div className="h-bg-shape h-shape-3"></div>
      
      {/* Navbar Minimalista */}
      <header className="h-navbar">
        <div className="h-logo">
          <span className="h-logo-accent">G-</span>STORE 
        </div>
        <nav>
          <Link to="/login" className="h-btn-nav">
            Ingresar <span className="h-arrow">→</span>
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="h-hero">
        <div className="h-hero-content">
          <div className="h-badge-wrap">
            <span className="h-badge">🚀 Sistema Gestor v1.0</span>
          </div>
          <h1 className="h-hero-title">
            Desbloquea el <br />
            <span className="h-text-gradient">Siguiente Nivel</span>
          </h1>
          <p className="h-hero-desc">
            Explora el catálogo, realiza compras en tiempo real y gestiona tu biblioteca. 
            Potenciado por bases de datos relacionales y triggers automatizados.
          </p>
          <div className="h-hero-actions">
            <Link to="/catalogo" className="h-btn-primary">
              Explorar Catálogo
            </Link>
          </div>
        </div>
        
        {/* Features Grid */}
        <section id="features" className="h-features-grid">
          <div className="h-feature-card">
            <div className="h-card-glow"></div>
            <div className="h-feature-icon h-feature-icon-blue">⚡</div>
            <h3>Triggers en Tiempo Real</h3>
            <p>Control exacto del stock. Cada compra actualiza el inventario al instante mediante disparadores SQL.</p>
          </div>
          <div className="h-feature-card">
            <div className="h-card-glow"></div>
            <div className="h-feature-icon h-feature-icon-purple">🛡️</div>
            <h3>Auditoría y Seguridad</h3>
            <p>4 roles de usuario y un log de auditoría inquebrantable que registra cada movimiento crítico.</p>
          </div>
          <div className="h-feature-card">
            <div className="h-card-glow"></div>
            <div className="h-feature-icon h-feature-icon-pink">📊</div>
            <h3>Vistas Optimizadas</h3>
            <p>Consultas de alto rendimiento con índices estratégicos para cargar el catálogo a la velocidad de la luz.</p>
          </div>
        </section>
      </main>
    </div>
  );
}
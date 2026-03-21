import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Admin.css';

const Admin = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const navigate = useNavigate();

  // ESTADO PARA LOS DATOS REALES
  const [stats, setStats] = useState({
    ingresosTotales: 0,
    totalUsuarios: 0,
    totalJuegos: 0,
    ultimasVentas: [] as any[]
  });

  const URL_API = 'http://localhost:3001/api';

  useEffect(() => {
    const cargarDatosDashboard = async () => {
      try {
        const response = await fetch(`${URL_API}/estadisticas`);
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Error al cargar el dashboard:", error);
      }
    };

    cargarDatosDashboard();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    navigate('/');
  };

  // Función para formatear la fecha de las ventas
  const formatearFecha = (fechaString: string) => {
    if (!fechaString) return 'Desconocida';
    const fecha = new Date(fechaString);
    return fecha.toLocaleString('es-ES', { 
      day: '2-digit', month: 'short', 
      hour: '2-digit', minute: '2-digit' 
    });
  };

  return (
    <div className="admin-layout">
      
      {/* BARRA LATERAL (SIDEBAR) */}
      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <div className="system-badge dark-teal">G-STORE</div>
          <h2>ADMIN</h2>
        </div>

        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={`nav-item ${activeTab === 'inventario' ? 'active' : ''}`}
            onClick={() => navigate('/estadisticas')}
          >
            Inventario
          </button>
          <button 
            className={`nav-item ${activeTab === 'usuarios' ? 'active' : ''}`}
            onClick={() => navigate('/creacion')}
          >
            Usuarios
          </button>
          <button 
            className={`nav-item ${activeTab === 'historial' ? 'active' : ''}`}
            onClick={() => navigate('/historial')}
          >
            Historial de Usuarios
          </button>
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">
            ← Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="admin-main-content">
        
        <header className="admin-header">
          <div>
            <h1 className="header-title">Panel de Control</h1>
            <p className="header-subtitle">Resumen general de la tienda G-STORE.</p>
          </div>
          <div className="admin-profile">
            <span className="profile-name">Administrador Root</span>
            <div className="profile-avatar">A</div>
          </div>
        </header>

        {/* Tarjetas de Estadísticas */}
        <section className="stats-grid">
          <div className="stat-card">
            <h3>Ventas Totales</h3>
            <p className="stat-value">${Number(stats.ingresosTotales).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
            <span className="stat-trend positive">↑ En tiempo real</span>
          </div>
          <div className="stat-card">
            <h3>Juegos en Catálogo</h3>
            <p className="stat-value">{stats.totalJuegos}</p>
            <span className="stat-trend">Títulos disponibles</span>
          </div>
          <div className="stat-card">
            <h3>Clientes Registrados</h3>
            <p className="stat-value">{stats.totalUsuarios}</p>
            <span className="stat-trend positive">↑ Usuarios Activos</span>
          </div>
          <div className="stat-card">
            <h3>Tickets de Soporte</h3>
            <p className="stat-value warning">0</p>
            <span className="stat-trend warning">Módulo en desarrollo</span>
          </div>
        </section>

        {/* Tabla de Actividad Reciente */}
        <section className="recent-activity">
          <div className="section-header">
            <h2>Últimas Ventas</h2>
            <button className="text-link preserved-link">Ver todo</button>
          </div>
          
          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID Pedido</th>
                  <th>Cliente (Email)</th>
                  <th>Juego</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {stats.ultimasVentas && stats.ultimasVentas.length > 0 ? (
                  stats.ultimasVentas.map((venta) => (
                    <tr key={venta.id_compra}>
                      <td>#ORD-{venta.id_compra.toString().padStart(3, '0')}</td>
                      <td>{venta.cliente}</td>
                      <td>{venta.juego}</td>
                      <td>{formatearFecha(venta.fecha_compra)}</td>
                      <td><span className="status completed">Completado</span></td>
                      <td>${venta.total}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: '#8b949e' }}>
                      Aún no hay ventas registradas en el sistema.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  );
};

export default Admin;
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Admin.css';

const Admin = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const navigate = useNavigate();

  const handleLogout = () => {
    // Aquí podrías limpiar tokens de sesión
    navigate('/');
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
          <button 
            className={`nav-item ${activeTab === 'ventas' ? 'active' : ''}`}
            onClick={() => setActiveTab('ventas')}
          >
            Reporte de Ventas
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
            <h3>Ventas del Mes</h3>
            <p className="stat-value">$12,450</p>
            <span className="stat-trend positive">↑ +15% vs mes anterior</span>
          </div>
          <div className="stat-card">
            <h3>Juegos en Catálogo</h3>
            <p className="stat-value">342</p>
            <span className="stat-trend">12 añadidos esta semana</span>
          </div>
          <div className="stat-card">
            <h3>Usuarios Activos</h3>
            <p className="stat-value">1,204</p>
            <span className="stat-trend positive">↑ +52 nuevos</span>
          </div>
          <div className="stat-card">
            <h3>Tickets de Soporte</h3>
            <p className="stat-value warning">8</p>
            <span className="stat-trend warning">Requieren atención</span>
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
                  <th>Cliente</th>
                  <th>Juego</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>#ORD-001</td>
                  <td>carlos.gamer@correo.com</td>
                  <td>Cyberpunk 2077</td>
                  <td>Hoy, 14:30</td>
                  <td><span className="status completed">Completado</span></td>
                  <td>$59.99</td>
                </tr>
                <tr>
                  <td>#ORD-002</td>
                  <td>ana.smith@correo.com</td>
                  <td>Elden Ring</td>
                  <td>Hoy, 11:15</td>
                  <td><span className="status completed">Completado</span></td>
                  <td>$59.99</td>
                </tr>
                <tr>
                  <td>#ORD-003</td>
                  <td>luis.perez@correo.com</td>
                  <td>Stardew Valley</td>
                  <td>Ayer, 18:45</td>
                  <td><span className="status pending">Pendiente</span></td>
                  <td>$14.99</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  );
};

export default Admin;
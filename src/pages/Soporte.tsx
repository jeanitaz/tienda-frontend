import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Soporte.css';

const Soporte = () => {
  const [historial, setHistorial] = useState<any[]>([]);
  const [mensaje, setMensaje] = useState('');
  
  const URL_API = 'http://localhost:3001/api';

  // 1. CARGAR EL HISTORIAL (AUDITORÍA) DESDE MYSQL
  const cargarHistorial = async () => {
    try {
      const response = await fetch(`${URL_API}/historial`);
      const data = await response.json();
      
      // BLINDAJE: Verificamos que data sea un arreglo real antes de guardarlo
      // Así evitamos el error "historial.map is not a function"
      if (Array.isArray(data)) {
         setHistorial(data);
      } else {
         setHistorial([]); // Si hay un error desde el servidor, ponemos un arreglo vacío
         console.error("Error de formato en BD:", data);
      }
    } catch (error) {
      console.error("Error al cargar historial:", error);
      setHistorial([]); // Previene el crash si el servidor se apaga
      mostrarAlerta("❌ Error al conectar con la base de datos.");
    }
  };

  useEffect(() => {
    cargarHistorial();
  }, []);

  const mostrarAlerta = (msg: string) => {
    setMensaje(msg);
    setTimeout(() => setMensaje(''), 4000);
  };

  // Formatear la fecha para que se vea bonita (opcional)
  const formatearFecha = (fechaString: string) => {
    if (!fechaString) return 'Fecha desconocida';
    const fecha = new Date(fechaString);
    return fecha.toLocaleString('es-ES', { 
      day: '2-digit', month: 'short', year: 'numeric', 
      hour: '2-digit', minute: '2-digit' 
    });
  };

  return (
    <div className="soporte-wrapper">
      <div className="tech-grid-bg amber-tint"></div>

      <div className="soporte-layout">
        <aside className="helpdesk-sidebar">
          <div className="brand-zone">
            <h2 className="amber-text">G-STORE</h2>
            <p className="role-tag">MÓDULO DE SOPORTE</p>
          </div>
          
          <nav className="helpdesk-nav">
            <a href="#tickets" className="nav-btn active">📥 Bandeja de Casos</a>
            {/* Este enlace lleva a tu otra vista Usuarios.tsx donde se banea */}
            <Link to="/usuarios" className="nav-btn">👥 Gestión de Cuentas</Link>
            <Link to="/login" className="nav-btn return-btn">⌂ Salir al Inicio</Link>
          </nav>
        </aside>

        <main className="helpdesk-main">
          <header className="main-header">
            <h1>Panel de Operador</h1>
            <div className="operator-profile">
              <span className="avatar">Sc</span>
              <span>Soporte Técnico L1</span>
            </div>
          </header>

          {mensaje && (
            <div className="alert-box">
              <span className="alert-icon">⚡</span> {mensaje}
            </div>
          )}

          <section className="dashboard-section">
            <h3 className="section-title">Tickets Recientes (Prioridad Alta)</h3>
            <div className="tickets-grid">
              <div className="ticket-card critical">
                <div className="ticket-header">
                  <span className="ticket-id">#TK-882</span>
                  <span className="ticket-time">Hace 10 min</span>
                </div>
                <h4>Fallo de compra - Stock en negativo</h4>
                <p>Usuario reporta que se le cobró pero el trigger bloqueó la entrega...</p>
                <button className="action-link">Revisar Log</button>
              </div>
              <div className="ticket-card warning">
                <div className="ticket-header">
                  <span className="ticket-id">#TK-881</span>
                  <span className="ticket-time">Hace 45 min</span>
                </div>
                <h4>Reporte de toxicidad</h4>
                <p>Múltiples quejas sobre el usuario 'troll_master'. Requiere revisión de cuenta.</p>
                <button className="action-link">Ver Evidencia</button>
              </div>
            </div>
          </section>

          {/* NUEVA SECCIÓN: HISTORIAL DE AUDITORÍA */}
          <section className="dashboard-section">
            <div className="section-header-flex">
              <h3 className="section-title">Historial de Actividades (Auditoría SQL)</h3>
              <button onClick={cargarHistorial} className="btn-action btn-warn">🔄 Refrescar Log</button>
            </div>
            
            <div className="table-container mt-3">
              <table className="tech-table">
                <thead>
                  <tr>
                    <th>ID Log</th>
                    <th>Fecha y Hora</th>
                    <th>Acción Realizada</th>
                    <th>Tabla Afectada</th>
                    <th>Detalles / Usuario BD</th>
                  </tr>
                </thead>
                <tbody>
                  {historial.map((log) => (
                    <tr key={log.id_log || log.id}>
                      <td><span className="code-id">#{log.id_log || log.id}</span></td>
                      <td className="sys-date">{formatearFecha(log.fecha)}</td>
                      <td>
                        {/* Le damos color según el tipo de acción si es posible */}
                        <span className={`report-badge ${log.accion?.includes('SUSPENDER') || log.accion?.includes('DELETE') ? 'danger' : 'safe'}`}>
                          {log.accion}
                        </span>
                      </td>
                      <td className="username-cell">{log.tabla_afectada}</td>
                      <td>
                        <small style={{ color: '#a1a1aa' }}>
                          {log.detalles || log.usuario_db || 'Sin detalles adicionales'}
                        </small>
                      </td>
                    </tr>
                  ))}
                  {historial.length === 0 && (
                    <tr>
                      <td colSpan={5} className="empty-state">No hay registros en el historial de auditoría.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Soporte;
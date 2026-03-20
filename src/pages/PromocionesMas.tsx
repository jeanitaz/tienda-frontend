    import { useState, useEffect } from 'react';
    import { Link } from 'react-router-dom';
    import '../styles/Vendedor.css'; // Usamos los mismos estilos del vendedor

    const PromocionesMas = () => {
        const [historialPromos, setHistorialPromos] = useState<any[]>([]);
        const [loading, setLoading] = useState(true);

        const URL_API = 'http://localhost:3001/api';

        useEffect(() => {
            const cargarHistorial = async () => {
                try {
                    // Consultamos el historial de auditoría de tu backend
                    const response = await fetch(`${URL_API}/historial`);
                    const data = await response.json();

                    // Filtramos el historial para intentar mostrar solo los cambios en la tabla Videojuegos (donde se aplican los precios/descuentos)
                    // Nota: Ajusta 'tabla_afectada' o 'accion' según cómo se llamen las columnas en tu base de datos
                    const filtradoPromos = data.filter((log: any) => 
                        log.tabla_afectada === 'Videojuegos' || 
                        (log.accion && log.accion.toLowerCase().includes('update'))
                    );

                    // Si el filtro encuentra datos, los muestra. Si no, muestra todo el log de auditoría como respaldo.
                    setHistorialPromos(filtradoPromos.length > 0 ? filtradoPromos : data);
                } catch (error) {
                    console.error("Error al cargar las promociones:", error);
                } finally {
                    setLoading(false);
                }
            };

            cargarHistorial();
        }, []);

        return (
            <div className="vendor-wrapper">
                <div className="tech-grid-bg emerald-tint"></div>
                
                <div className="vendor-layout">
                    {/* SIDEBAR */}
                    <aside className="vendor-sidebar">
                        <div className="brand-zone">
                            <h2 className="emerald-text">G-STORE</h2>
                            <p className="role-tag">MÓDULO DE OFERTAS</p>
                        </div>
                        <nav className="vendor-nav">
                            {/* El Link te permite volver al panel del vendedor */}
                            <Link to="/vendedor" className="nav-btn return-btn">‹ Volver a Inventario</Link>
                            <a href="#historial" className="nav-btn active">📊 Registro de Promos</a>
                        </nav>
                    </aside>

                    {/* PANEL CENTRAL */}
                    <main className="vendor-main">
                        <header className="main-header">
                            <h1>Historial de Promociones</h1>
                            <div className="operator-profile emerald-border">
                                <span className="avatar">Sys</span>
                                <span>Auditoría de Sistema</span>
                            </div>
                        </header>

                        <div className="alert-box-gamer" style={{ marginBottom: '2rem', borderLeft: '4px solid #00f3ff' }}>
                            <span className="alert-icon">💡</span> 
                            Aquí puedes monitorear todas las actualizaciones de precios y ofertas masivas registradas por los Triggers en la base de datos.
                        </div>

                        <section id="historial" className="dashboard-section">
                            <div className="section-header-flex">
                                <h3 className="section-title">Log de Movimientos</h3>
                                <span className="role-tag" style={{ background: 'rgba(0, 243, 255, 0.1)', color: '#00f3ff' }}>
                                    Total Registros: {historialPromos.length}
                                </span>
                            </div>

                            {loading ? (
                                <div style={{ textAlign: 'center', padding: '3rem', color: '#00f3ff' }}>
                                    <h2>Cargando registros...</h2>
                                </div>
                            ) : (
                                <div className="table-container mt-3">
                                    <table className="tech-table">
                                        <thead>
                                            <tr>
                                                <th>ID Log</th>
                                                <th>Fecha y Hora</th>
                                                <th>Usuario DB</th>
                                                <th>Acción Registrada</th>
                                                <th>Tabla Afectada</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {historialPromos.length > 0 ? (
                                                historialPromos.map((log) => (
                                                    <tr key={log.id_log || log.id_auditoria}>
                                                        <td className="code-id">#{log.id_log || log.id_auditoria}</td>
                                                        <td>
                                                            {new Date(log.fecha_accion || log.fecha).toLocaleString()}
                                                        </td>
                                                        <td style={{ color: '#bc13fe', fontWeight: 'bold' }}>
                                                            {log.usuario || 'root@localhost'}
                                                        </td>
                                                        <td>
                                                            {/* Ponemos un badge verde si fue un UPDATE (como cuando cambias un precio) */}
                                                            <span className={
                                                                (log.accion || '').includes('UPDATE') 
                                                                ? 'stock-badge in-stock' 
                                                                : 'stock-badge out-of-stock'
                                                            } style={{ background: 'transparent', border: '1px solid' }}>
                                                                {log.accion}
                                                            </span>
                                                        </td>
                                                        <td style={{ color: '#00f3ff' }}>
                                                            {log.tabla_afectada}
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>
                                                        No hay historial de promociones registrado aún.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </main>
                </div>
            </div>
        );
    };

    export default PromocionesMas;
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Usuarios.css';

const Usuarios = () => {
    const navigate = useNavigate();
    const [busqueda, setBusqueda] = useState('');
    const [usuarios, setUsuarios] = useState<any[]>([]); // Array para datos reales
    const URL_API = 'http://localhost:3001/api';

    // 1. CARGAR DATOS REALES DE MYSQL
    const cargarUsuarios = async () => {
        try {
            const response = await fetch(`${URL_API}/usuarios`);
            const data = await response.json();
            
            // Adaptamos los nombres de las columnas que vienen de MySQL
            // (id_usuario, nombre_usuario, email, rol, etc.)
            setUsuarios(data);
        } catch (error) {
            console.error("Error al cargar usuarios:", error);
        }
    };

    useEffect(() => {
        cargarUsuarios();
    }, []);

    const [modal, setModal] = useState({
        abierto: false,
        tipo: '', 
        usuarioId: null as number | null,
        inputMotivo: '',
        paso: 'confirmacion'
    });

    const abrirModalBanear = (id: number) => setModal({ abierto: true, tipo: 'banear', usuarioId: id, inputMotivo: '', paso: 'confirmacion' });
    const abrirModalAvisar = (id: number) => setModal({ abierto: true, tipo: 'avisar', usuarioId: id, inputMotivo: '', paso: 'confirmacion' });
    
    const cerrarModal = () => setModal({ abierto: false, tipo: '', usuarioId: null, inputMotivo: '', paso: 'confirmacion' });

    // 2. CONECTAR EL BOTÓN CONFIRMAR CON LA BASE DE DATOS
    const confirmarAccionModal = async () => {
        if (modal.tipo === 'banear' && modal.usuarioId) {
            try {
                // Hacemos la petición a MySQL para suspenderlo
                const response = await fetch(`${URL_API}/usuarios/suspender/${modal.usuarioId}`, {
                    method: 'PUT'
                });

                if (response.ok) {
                    // Animación de éxito
                    setModal({ ...modal, paso: 'exito' });
                    
                    setTimeout(() => {
                        cerrarModal(); 
                        cargarUsuarios(); // Recargamos para que desaparezca de la vista (o cambie estado)
                    }, 2000);
                } else {
                    alert("Error en el servidor al intentar banear.");
                    cerrarModal();
                }
            } catch (error) {
                alert("Error de conexión al banear.");
                cerrarModal();
            }

        } else if (modal.tipo === 'avisar' && modal.usuarioId) {
            if (!modal.inputMotivo.trim()) return;
            
            try {
                // Usamos la ruta de avisos que creaste en el backend
                const response = await fetch(`${URL_API}/usuarios/avisar/${modal.usuarioId}`, {
                    method: 'PUT'
                });

                if(response.ok){
                    cargarUsuarios(); // Actualizar el contador de avisos en la tabla
                    cerrarModal();
                }
            } catch (error) {
                alert("Error al enviar advertencia");
            }
        }
    };

    // 3. ACTUALIZAR FILTRO CON NOMBRES REALES DE BD
    const usuariosFiltrados = usuarios.filter(user => 
        (user.nombre_usuario && user.nombre_usuario.toLowerCase().includes(busqueda.toLowerCase())) || 
        (user.email && user.email.toLowerCase().includes(busqueda.toLowerCase()))
    );

    return (
        <div className="sys-container">
            <nav className="sys-topbar">
                <button className="btn-back" onClick={() => navigate('/soporte')}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="19" y1="12" x2="5" y2="12"></line>
                        <polyline points="12 19 5 12 12 5"></polyline>
                    </svg>
                    Volver a Soporte Técnico
                </button>
            </nav>

            <header className="sys-header">
                <div className="sys-header-text">
                    <h1 className="sys-title">Gestión de Cuentas</h1>
                    <p className="sys-subtitle">Panel de control de usuarios, advertencias y suspensiones del sistema.</p>
                </div>
                <div className="sys-search-box">
                    <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input 
                        type="text" 
                        placeholder="Buscar por nombre o correo..." 
                        className="sys-input-search"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </div>
            </header>

            <div className="sys-card">
                <div className="table-responsive">
                    <table className="sys-table">
                        <thead>
                            <tr>
                                <th>Usuario</th>
                                <th>Rol / ID</th>
                                <th>Estado</th>
                                <th className="text-center">Avisos</th>
                                <th className="text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usuariosFiltrados.length > 0 ? (
                                usuariosFiltrados.map((usuario) => (
                                    <tr key={usuario.id_usuario}>
                                        <td>
                                            <div className="sys-profile">
                                                <div className={`sys-avatar avatar-bg-${usuario.id_usuario % 3}`}>
                                                    {usuario.nombre_usuario ? usuario.nombre_usuario.charAt(0).toUpperCase() : '?'}
                                                </div>
                                                <div className="sys-profile-info">
                                                    <span className="sys-name">{usuario.nombre_usuario}</span>
                                                    <span className="sys-email">{usuario.email}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="sys-date">
                                            {usuario.rol} <br/> 
                                            <small style={{color:'#666'}}>ID: {usuario.id_usuario}</small>
                                        </td>
                                        <td>
                                            <div className={`sys-badge badge-activo`}>
                                                <span className="badge-dot"></span>
                                                Activo
                                            </div>
                                        </td>
                                        <td className="text-center">
                                            <span className="sys-avisos">{usuario.avisos || 0}</span>
                                        </td>
                                        <td className="sys-actions">
                                            <button 
                                                onClick={() => abrirModalAvisar(usuario.id_usuario)} 
                                                className="btn-action btn-warn"
                                                title="Sumar Advertencia"
                                            >
                                                Advertir
                                            </button>
                                            
                                            {/* Protección para no banear administradores */}
                                            {usuario.rol !== 'admin_master' && (
                                                <button 
                                                    onClick={() => abrirModalBanear(usuario.id_usuario)} 
                                                    className="btn-action btn-ban"
                                                >
                                                    Banear
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="sys-empty">
                                        No se encontraron resultados para "{busqueda}"
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- MODAL REDISEÑADO CON ANIMACIÓN --- */}
            {modal.abierto && (
                <div className="sys-modal-overlay">
                    <div className="sys-modal">
                        {modal.paso === 'exito' ? (
                            <div className="sys-success-anim">
                                <svg className="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                                    <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
                                    <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
                                </svg>
                                <h3>¡Usuario Baneado!</h3>
                                <p>El acceso ha sido revocado correctamente de la Base de Datos.</p>
                            </div>
                        ) : (
                            <>
                                <div className={`sys-modal-header ${modal.tipo === 'banear' ? 'bg-danger' : 'bg-warning'}`}>
                                    <h2>{modal.tipo === 'banear' ? 'Suspender Cuenta Definitivamente' : 'Emitir Advertencia'}</h2>
                                </div>
                                
                                <div className="sys-modal-body">
                                    {modal.tipo === 'banear' ? (
                                        <p className="sys-modal-text">¿Estás seguro de que deseas ejecutar el proceso <b>sp_suspender_usuario</b>? Esta acción quedará registrada en el sistema y el usuario no podrá acceder.</p>
                                    ) : (
                                        <div className="sys-input-group">
                                            <label>Detalle el motivo del aviso técnico:</label>
                                            <textarea 
                                                className="sys-textarea" 
                                                placeholder="Ej. Uso inadecuado del sistema..."
                                                value={modal.inputMotivo}
                                                onChange={(e) => setModal({ ...modal, inputMotivo: e.target.value })}
                                                autoFocus
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="sys-modal-footer">
                                    <button onClick={cerrarModal} className="btn-modal btn-ghost">Cancelar</button>
                                    <button 
                                        onClick={confirmarAccionModal} 
                                        className={`btn-modal ${modal.tipo === 'banear' ? 'btn-modal-danger' : 'btn-modal-primary'}`}
                                        disabled={modal.tipo === 'avisar' && !modal.inputMotivo.trim()}
                                    >
                                        Confirmar Acción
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

export default Usuarios;
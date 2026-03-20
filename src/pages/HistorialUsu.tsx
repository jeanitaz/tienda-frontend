import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeftIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  PencilSquareIcon // Importamos un icono para el botón de editar
} from '@heroicons/react/24/outline';
import '../styles/HistorialUsu.css';

interface Usuario {
  id_usuario: number;
  username: string; 
  email: string;    
  rol: string;
  fecha_registro?: string;
  estado?: string; // Aseguramos que el estado esté en la interfaz
}

const HistorialUsu = () => {
    const navigate = useNavigate();
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filtroRol, setFiltroRol] = useState<string>('Todos');
    const [searchTerm, setSearchTerm] = useState('');

    // --- ESTADOS DEL MODAL ---
    const [showModal, setShowModal] = useState(false);
    const [usuarioSeleccionado, setUsuarioSeleccionado] = useState<Usuario | null>(null);
    const [nuevoEstado, setNuevoEstado] = useState<string>('');
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        fetchUsuarios();
    }, []);

    const fetchUsuarios = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('http://localhost:3001/api/usuarios');
            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data)) {
                    setUsuarios(data);
                } else {
                    console.error("Los datos recibidos no son un arreglo:", data);
                    setUsuarios([]);
                }
            } else {
                console.error("Error fetching users:", response.statusText);
            }
        } catch (error) {
            console.error("Fetch error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // Filtros de búsqueda
    const usuariosFiltrados = usuarios.filter(user => {
        const userRol = user.rol || '';
        const userNombre = user.username || ''; 
        const userCorreo = user.email || '';    

        const matchesRole = filtroRol === 'Todos' || userRol.toLowerCase() === filtroRol.toLowerCase();
        const matchesSearch = userNombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              userCorreo.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesRole && matchesSearch;
    });

    const getRoleBadgeClass = (rol: string) => {
        const roleLower = rol?.toLowerCase() || '';
        if (roleLower === 'admin' || roleLower === 'administrador') return 'role-admin';
        if (roleLower === 'vendedor') return 'role-vendedor';
        if (roleLower === 'soporte') return 'role-soporte';
        if (roleLower === 'cliente') return 'role-cliente';
        return 'role-default';
    };

    // --- FUNCIONES DEL MODAL ---
    const openModal = (user: Usuario) => {
        setUsuarioSeleccionado(user);
        setNuevoEstado(user.estado || 'Activo');
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setUsuarioSeleccionado(null);
        setNuevoEstado('');
    };

    const handleActualizarEstado = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!usuarioSeleccionado) return;

        setIsUpdating(true);
        try {
            // Nota: Debes asegurarte de tener esta ruta configurada en tu backend Node.js.
            // Por ejemplo: app.put('/api/usuarios/estado/:id', ...)
            const response = await fetch(`http://localhost:3001/api/usuarios/estado/${usuarioSeleccionado.id_usuario}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ estado: nuevoEstado })
            });

            if (response.ok) {
                alert(`El estado del usuario ${usuarioSeleccionado.username} se actualizó a: ${nuevoEstado}`);
                closeModal();
                fetchUsuarios(); // Recargamos la lista para ver los cambios
            } else {
                alert('Hubo un error al actualizar el estado.');
            }
        } catch (error) {
            console.error("Error al actualizar:", error);
            alert('Error de conexión con el servidor.');
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="hist-layout">
            <div className="hist-container">
                {/* HEADER */}
                <header className="hist-header">
                    <div className="hist-header-top">
                        <button className="hist-back-btn" onClick={() => navigate('/admin')}>
                            <ArrowLeftIcon className="hist-icon-sm" />
                            <span>Volver al Admin</span>
                        </button>
                    </div>
                    
                    <div className="hist-title-area">
                        <h1 className="hist-title">Historial de Usuarios</h1>
                        <p className="hist-subtitle">Listado general de cuentas registradas en G-STORE.</p>
                    </div>
                </header>

                {/* CONTROLS (Search & Filter) */}
                <div className="hist-controls">
                    <div className="hist-search-box">
                        <MagnifyingGlassIcon className="hist-search-icon" />
                        <input 
                            type="text" 
                            placeholder="Buscar por nombre o correo..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="hist-search-input"
                        />
                    </div>

                    <div className="hist-filters">
                        <div className="hist-filter-label">
                            <FunnelIcon className="hist-icon-sm" />
                            <span>Filtrar:</span>
                        </div>
                        <div className="hist-filter-pills">
                            {['Todos', 'Administrador', 'Vendedor', 'Soporte', 'Cliente'].map((r) => (
                                <button
                                    key={r}
                                    className={`hist-pill ${filtroRol === r ? 'active' : ''}`}
                                    onClick={() => setFiltroRol(r)}
                                >
                                    {r}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* TABLE AREA */}
                <div className="hist-table-container">
                    {isLoading ? (
                        <div className="hist-loading-state">
                            <div className="hist-spinner"></div>
                            <p>Cargando datos del servidor...</p>
                        </div>
                    ) : usuariosFiltrados.length > 0 ? (
                        <table className="hist-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nombre de Usuario</th>
                                    <th>Correo Electrónico</th>
                                    <th>Rol</th>
                                    <th>Registro</th>
                                    <th>Estado</th>
                                    <th>Acciones</th> {/* Nueva columna */}
                                </tr>
                            </thead>
                            <tbody>
                                {usuariosFiltrados.map((user) => (
                                    <tr key={user.id_usuario}>
                                        <td className="hist-td-id">#{user.id_usuario}</td>
                                        <td className="hist-td-name">{user.username}</td>
                                        <td className="hist-td-email">{user.email}</td>
                                        <td>
                                            <span className={`hist-badge ${getRoleBadgeClass(user.rol)}`}>
                                                {user.rol}
                                            </span>
                                        </td>
                                        <td className="hist-td-date">
                                            {user.fecha_registro ? new Date(user.fecha_registro).toLocaleDateString() : 'N/A'}
                                        </td>
                                        <td>
                                            {/* Modificamos el estado para que sea dinámico */}
                                            <span className={user.estado === 'Activo' ? "hist-status-active" : "hist-status-inactive"}>
                                                {user.estado === 'Activo' ? '● Activo' : '● Inhabilitado'}
                                            </span>
                                        </td>
                                        <td>
                                            {/* Botón para abrir el modal */}
                                            <button 
                                                onClick={() => openModal(user)}
                                                className="hist-edit-btn"
                                                title="Editar Estado"
                                            >
                                                <PencilSquareIcon className="hist-icon-sm" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="hist-empty-state">
                            <p>No se encontraron usuarios que coincidan con los filtros actuales.</p>
                            <button className="hist-btn-outline" onClick={() => { setFiltroRol('Todos'); setSearchTerm(''); }}>
                                Limpiar Filtros
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* =========================================
                MODAL DE EDICIÓN DE ESTADO (REDISEÑO)
                ========================================= */}
            {showModal && usuarioSeleccionado && (
                <div className="modal-overlay">
                    <div className="hist-modal-content">
                        <button className="close-modal-btn" onClick={closeModal}>&times;</button>
                        
                        <h2>Modificar Estado</h2>
                        <p>
                            Usuario: <strong style={{color: '#00f3ff'}}>{usuarioSeleccionado.username}</strong>
                        </p>

                        <form onSubmit={handleActualizarEstado}>
                            <div className="clean-input-group">
                                <label>ESTADO DE LA CUENTA</label>
                                <div style={{ position: 'relative' }}>
                                    <select 
                                        value={nuevoEstado} 
                                        onChange={(e) => setNuevoEstado(e.target.value)}
                                        className="hist-modal-select"
                                    >
                                        <option value="Activo">Activo</option>
                                        <option value="Suspendido">Inhabilitado / Suspendido</option>
                                    </select>
                                    {/* Flechita personalizada para el select */}
                                    <span style={{ position: 'absolute', right: '15px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#00f3ff', fontSize: '0.8rem'}}>▼</span>
                                </div>
                            </div>
                            
                            <div className="hist-modal-actions">
                                <button 
                                    type="button" 
                                    className="hist-btn-cancel" 
                                    onClick={closeModal}
                                >
                                    Cancelar
                                </button>
                                <button 
                                    type="submit" 
                                    className="hist-btn-save" 
                                    disabled={isUpdating}
                                >
                                    {isUpdating ? 'Guardando...' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HistorialUsu;
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  UserPlusIcon, 
  ArrowLeftIcon, 
  CheckCircleIcon, 
  ExclamationCircleIcon 
} from '@heroicons/react/24/outline';
import '../styles/CreacionUsuarios.css';

const CreacionUsuarios = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState<any>({
        nombre: '',
        apellidos: '', // Añadido para consistencia con backend
        correo: '',
        password: '',
        rol: 'Vendedor',
        fotoPerfil: null
    });
    const [isLoading, setIsLoading] = useState(false);
    const [statusMensaje, setStatusMensaje] = useState({ tipo: '', texto: '' });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFormData({ ...formData, fotoPerfil: e.target.files[0] });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setStatusMensaje({ tipo: '', texto: '' });

        // Mapeo de roles a IDs de base de datos
        const roleMapping: { [key: string]: number } = {
            'Vendedor': 2,
            'Soporte': 3
        };

        const data = new FormData();
        data.append('nombre', formData.nombre);
        data.append('apellidos', formData.apellidos);
        data.append('correo', formData.correo);
        data.append('password', formData.password);
        data.append('id_rol', roleMapping[formData.rol].toString());
        
        if (formData.fotoPerfil) {
            data.append('fotoPerfil', formData.fotoPerfil);
        }

        try {
            const response = await fetch('http://localhost:3001/api/usuarios/registro', {
                method: 'POST',
                body: data
            });

            if (response.ok) {
                setStatusMensaje({ 
                    tipo: 'success', 
                    texto: `Usuario ${formData.nombre} (${formData.rol}) creado exitosamente.` 
                });
                setFormData({ nombre: '', apellidos: '', correo: '', password: '', rol: 'Vendedor', fotoPerfil: null });
            } else {
                const errorData = await response.json();
                setStatusMensaje({ tipo: 'error', texto: errorData.error || 'Error al crear usuario.' });
            }
        } catch (error) {
            console.error("Error:", error);
            setStatusMensaje({ tipo: 'error', texto: 'Error de conexión con el servidor.' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="cr-page-container">
            {/* Elementos decorativos de fondo */}
            <div className="cr-bg-glow glow-1"></div>
            <div className="cr-bg-glow glow-2"></div>
            
            <div className="cr-card">
                <div className="cr-card-header">
                    <button className="cr-back-btn" onClick={() => navigate(-1)} aria-label="Volver">
                        <ArrowLeftIcon className="cr-icon-small" />
                    </button>
                    <div className="cr-header-content">
                        <div className="cr-icon-wrapper">
                            <UserPlusIcon className="cr-icon-large" />
                        </div>
                        <h2>Creación de Usuarios</h2>
                        <p>Añade un nuevo operador al sistema G-STORE.</p>
                    </div>
                </div>

                <div className="cr-card-body">
                    {statusMensaje.texto && (
                        <div className={`cr-alert cr-alert-${statusMensaje.tipo}`}>
                            {statusMensaje.tipo === 'success' ? (
                                <CheckCircleIcon className="cr-alert-icon" />
                            ) : (
                                <ExclamationCircleIcon className="cr-alert-icon" />
                            )}
                            <span>{statusMensaje.texto}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="cr-form">
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <div className="cr-form-group" style={{ flex: 1 }}>
                                <label htmlFor="nombre">Nombre</label>
                                <input 
                                    type="text" 
                                    id="nombre"
                                    name="nombre"
                                    value={formData.nombre}
                                    onChange={handleChange}
                                    placeholder="Ej: Carlos"
                                    required
                                />
                            </div>
                            <div className="cr-form-group" style={{ flex: 1 }}>
                                <label htmlFor="apellidos">Apellidos</label>
                                <input 
                                    type="text" 
                                    id="apellidos"
                                    name="apellidos"
                                    value={formData.apellidos}
                                    onChange={handleChange}
                                    placeholder="Ej: Mendoza"
                                    required
                                />
                            </div>
                        </div>

                        <div className="cr-form-group">
                            <label htmlFor="correo">Correo Electrónico</label>
                            <input 
                                type="email" 
                                id="correo"
                                name="correo"
                                value={formData.correo}
                                onChange={handleChange}
                                placeholder="operador@gstore.com"
                                required
                            />
                        </div>

                        <div className="cr-form-group">
                            <label htmlFor="password">Contraseña de Acceso</label>
                            <input 
                                type="password" 
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <div className="cr-form-group">
                            <label htmlFor="rol">Rol Asignado</label>
                            <div className="cr-select-wrapper">
                                <select 
                                    id="rol"
                                    name="rol"
                                    value={formData.rol}
                                    onChange={handleChange}
                                    className={`cr-select-role role-${formData.rol.toLowerCase()}`}
                                >
                                    <option value="Vendedor">🏷️ Vendedor (Gestión de Ventas)</option>
                                    <option value="Soporte">🛠️ Soporte Técnico (Atención)</option>
                                </select>
                                <span className="cr-custom-arrow"></span>
                            </div>
                        </div>

                        <div className="cr-form-group">
                            <label>Foto de Perfil</label>
                            <div 
                                className="cr-upload-area" 
                                onClick={() => document.getElementById('fotoPerfilInput')?.click()}
                                style={{ 
                                    border: '2px dashed #30363d', 
                                    borderRadius: '8px', 
                                    padding: '20px', 
                                    textAlign: 'center', 
                                    cursor: 'pointer',
                                    backgroundColor: 'rgba(255,255,255,0.02)',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <span style={{ color: '#8b949e' }}>
                                    {formData.fotoPerfil ? `Seleccionado: ${formData.fotoPerfil.name}` : 'Haga clic para subir una foto'}
                                </span>
                            </div>
                            <input 
                                id="fotoPerfilInput"
                                type="file" 
                                accept="image/*" 
                                onChange={handleFileChange} 
                                style={{ display: 'none' }}
                            />
                        </div>

                        <div className="cr-form-actions">
                            <Link to="/usuarios" className="cr-btn-cancel">
                                Cancelar
                            </Link>
                            <button 
                                type="submit" 
                                className="cr-btn-submit"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Procesando...' : 'Crear Usuario'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreacionUsuarios;
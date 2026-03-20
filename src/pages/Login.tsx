import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/Login.css';

const Login = () => {
  const [rol, setRol] = useState('Vendedor');
  const [email, setEmail] = useState('vendedor@gstore.com');
  const [password, setPassword] = useState('ventas1234');
  const navigate = useNavigate();

  const [showModal, setShowModal] = useState(false);
  const [errorRegistro, setErrorRegistro] = useState(''); 
  const [nuevoCliente, setNuevoCliente] = useState<any>({
    nombre: '',
    apellidos: '',
    correo: '',
    password: '',
    confirmPassword: '',
    fotoPerfil: null 
  });

  useEffect(() => {
    switch (rol) {
      case 'Soporte':
        setEmail('soporte@gstore.com');
        setPassword('soporte1234');
        break;
      case 'Vendedor':
        setEmail('vendedor@gstore.com');
        setPassword('ventas1234');
        break;
      case 'Cliente':
        setEmail('cliente@correo.com');
        setPassword('cliente1234');
        break;
      default:
        setEmail('');
        setPassword('');
    }
  }, [rol]); 

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    if (email === 'admin@gstore.com' || email === 'admin_master') {
      if (password === 'password123' || password === 'admin1234') {
        console.log("Acceso concedido: Administrador Oculto");
        localStorage.setItem('userRole', 'Administrador'); 
        navigate('/admin');
        return; 
      }
    }

    console.log(`Autenticando como ${rol}: ${email}`);
    localStorage.setItem('userRole', rol); 
    
    if (rol === 'Vendedor') navigate('/vendedor');
    else if (rol === 'Soporte') navigate('/soporte');
    else {
      // SIMULACIÓN: Si entra como cliente genérico y no tiene ID
      if (!localStorage.getItem('userId')) {
        localStorage.setItem('userId', '4'); 
        localStorage.setItem('userName', 'Usuario Invitado'); // Guardamos un nombre genérico
      }
      navigate('/cliente');
    }
  };

  const openModal = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setErrorRegistro('');
    setNuevoCliente({ nombre: '', apellidos: '', correo: '', password: '', confirmPassword: '', fotoPerfil: null });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorRegistro(''); 

    if (nuevoCliente.password !== nuevoCliente.confirmPassword) {
      setErrorRegistro('Las contraseñas no coinciden.');
      return;
    }

    const passwordRegex = /^(?=.*[a-zA-Z])(?=.*[0-9])/;
    if (!passwordRegex.test(nuevoCliente.password)) {
      setErrorRegistro('La contraseña debe contener al menos una letra y un número.');
      return;
    }

    const formData = new FormData();
    formData.append('nombre', nuevoCliente.nombre);
    formData.append('apellidos', nuevoCliente.apellidos);
    formData.append('correo', nuevoCliente.correo);
    formData.append('password', nuevoCliente.password);
    
    if (nuevoCliente.fotoPerfil) {
      formData.append('fotoPerfil', nuevoCliente.fotoPerfil);
    }

    try {
      const response = await fetch('http://localhost:3001/api/usuarios/registro', {
        method: 'POST',
        body: formData, 
      });

      if (response.ok) {
        const data = await response.json();
        alert(`¡Cuenta creada con éxito para ${nuevoCliente.nombre} ${nuevoCliente.apellidos}! Ya puedes iniciar sesión.`);
        
        // GUARDAMOS LOS DATOS REALES EN EL NAVEGADOR
        localStorage.setItem('userId', data.id_usuario.toString());
        localStorage.setItem('userName', nuevoCliente.nombre); // Guardamos el nombre
        localStorage.setItem('userRole', 'Cliente');

        setRol('Cliente');
        setEmail(nuevoCliente.correo);
        setPassword(nuevoCliente.password);
        closeModal();
      } else {
        const errorData = await response.json();
        setErrorRegistro(errorData.error || 'Hubo un error al registrar el usuario.');
      }
    } catch (error) {
      console.error("Error en la conexión:", error);
      setErrorRegistro('Error de conexión con el servidor. ¿El backend está encendido?');
    }
  };

  return (
    <div className="split-layout-wrapper">
      
      {/* LADO IZQUIERDO */}
      <div className={`split-left-banner theme-${rol}`}>
        <div className="banner-content">
          <div className="system-badge dark-teal">TIENDA DE VIDEOJUEGOS</div>
          <h1 className="banner-title white">G-STORE</h1>
          <p className="banner-text dark-charcoal">
            Panel de control centralizado. Gestiona el catálogo de videojuegos, 
            supervisa el inventario en tiempo real y administra los roles de usuario 
            de forma segura.
          </p>
          <div className="banner-decoration">
             <span className="dec-line teal-gradient"></span>
             <span className="dec-dot teal"></span>
          </div>
        </div>
      </div>

      {/* LADO DERECHO: Formulario Login */}
      <div className="split-right-form preserved-panel">
        <div className="form-container">
          <div className="form-header">
            <h2 className="preserved-title">Bienvenido de nuevo</h2>
            <p className="preserved-subtitle">Ingresa tus credenciales para acceder al sistema.</p>
          </div>

          <form onSubmit={handleLogin} className="clean-form">
            <div className="clean-input-group">
              <label>ROL DE ACCESO</label>
              <div className="clean-select-wrapper preserved-dropdown">
                <select value={rol} onChange={(e) => setRol(e.target.value)} className="clean-select preserved-field">
                  <option value="Vendedor">Vendedor</option>
                  <option value="Soporte">Soporte Técnico</option>
                  <option value="Cliente">Cliente</option>
                </select>
              </div>
            </div>

            <div className="clean-input-group">
              <label>CORREO O USUARIO</label>
              <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} className="clean-input preserved-field" />
            </div>

            <div className="clean-input-group">
              <label>CONTRASEÑA</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="clean-input preserved-field masked" />
            </div>

            <button type="submit" className="solid-btn-submit preserved-btn">
              INICIAR SESIÓN
            </button>

            {(rol === 'Cliente' || rol === 'Vendedor' || rol === 'Soporte') && (
              <div className="register-prompt" style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                <span style={{ color: '#8b949e', fontSize: '0.9rem' }}>¿No tienes cuenta? </span>
                <button 
                  onClick={openModal} 
                  type="button"
                  style={{ background: 'none', border: 'none', color: '#00f3ff', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem', padding: 0 }}
                >
                  Regístrate aquí
                </button>
              </div>
            )}
          </form>

          <div className="form-footer">
            <Link to="/" className="text-link preserved-link">← Volver a la página principal</Link>
          </div>
        </div>
      </div>

      {/* MODAL DE REGISTRO DE CLIENTES */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '550px' }}>
            <button className="close-modal-btn" onClick={closeModal}>&times;</button>
            <h2 className="preserved-title" style={{ marginBottom: '0.5rem', fontSize: '1.8rem' }}>Crear Cuenta</h2>
            <p className="preserved-subtitle" style={{ marginBottom: '1.5rem' }}>Únete a G-Store. Todos los campos son obligatorios.</p>
            
            {errorRegistro && (
              <div style={{ backgroundColor: 'rgba(255, 74, 74, 0.1)', color: '#ff4a4a', padding: '10px', borderRadius: '8px', border: '1px solid #ff4a4a', margin: '0 0 1rem 0', fontSize: '0.9rem', fontWeight: '600' }}>
                {errorRegistro}
              </div>
            )}

            <form onSubmit={handleRegister}>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                <div className="clean-input-group" style={{ flex: 1, marginBottom: 0 }}>
                  <label>NOMBRE</label>
                  <input type="text" value={nuevoCliente.nombre} onChange={e => setNuevoCliente({...nuevoCliente, nombre: e.target.value})} className="clean-input preserved-field" required placeholder="Ej: Juan" />
                </div>
                <div className="clean-input-group" style={{ flex: 1, marginBottom: 0 }}>
                  <label>APELLIDOS</label>
                  <input type="text" value={nuevoCliente.apellidos} onChange={e => setNuevoCliente({...nuevoCliente, apellidos: e.target.value})} className="clean-input preserved-field" required placeholder="Ej: Pérez" />
                </div>
              </div>

              <div className="clean-input-group">
                <label>CORREO ELECTRÓNICO</label>
                <input type="email" value={nuevoCliente.correo} onChange={e => setNuevoCliente({...nuevoCliente, correo: e.target.value})} className="clean-input preserved-field" required placeholder="tucorreo@ejemplo.com" />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                <div className="clean-input-group" style={{ flex: 1, marginBottom: 0 }}>
                  <label>CONTRASEÑA</label>
                  <input type="password" value={nuevoCliente.password} onChange={e => setNuevoCliente({...nuevoCliente, password: e.target.value})} className="clean-input preserved-field masked" required placeholder="Letras y números" />
                </div>
                <div className="clean-input-group" style={{ flex: 1, marginBottom: 0 }}>
                  <label>CONFIRMAR</label>
                  <input type="password" value={nuevoCliente.confirmPassword} onChange={e => setNuevoCliente({...nuevoCliente, confirmPassword: e.target.value})} className="clean-input preserved-field masked" required placeholder="Repite contraseña" />
                </div>
              </div>

              <div className="clean-input-group">
                <label>FOTO DE PERFIL</label>
                <div 
                  className="profile-pic-upload-area" 
                  onClick={() => document.getElementById('fotoPerfilInput')?.click()}
                >
                  <span className="upload-text">Haga clic para subir una foto</span>
                  {nuevoCliente.fotoPerfil && (
                    <span className="file-name-preview">
                      <br/>Archivo: {nuevoCliente.fotoPerfil.name}
                    </span>
                  )}
                </div>
                <input 
                  id="fotoPerfilInput"
                  type="file" 
                  accept="image/*" 
                  onChange={e => setNuevoCliente({...nuevoCliente, fotoPerfil: e.target.files ? e.target.files[0] : null})} 
                  className="clean-input preserved-field file-input" 
                  style={{ display: 'none' }}
                  required 
                />
              </div>
              
              <button type="submit" className="solid-btn-submit preserved-btn" style={{ marginTop: '1.5rem' }}>
                COMPLETAR REGISTRO
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Login;
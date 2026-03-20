import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Vendedor.css';

const Vendedor = () => {
  const [juegos, setJuegos] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [mensaje, setMensaje] = useState('');
  
  // Estados para Modal de Agregar
  const [showModal, setShowModal] = useState(false);
  
  // Estados para Modal de Edición y Checklist
  const [showEditModal, setShowEditModal] = useState(false);
  const [juegoEditando, setJuegoEditando] = useState<any>(null);
  const [showChecklist, setShowChecklist] = useState(false);

  const URL_API = 'http://localhost:3001/api'; 

  const cargarDatos = async () => {
    try {
      const resJuegos = await fetch(`${URL_API}/juegos`);
      const resCat = await fetch(`${URL_API}/categorias`);
      
      const dataJuegos = await resJuegos.json();
      const dataCat = await resCat.json();

      setJuegos(dataJuegos);
      setCategorias(dataCat);
    } catch (error) {
      mostrarAlerta("❌ Error al conectar con el servidor.");
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const mostrarAlerta = (msg: string) => {
    setMensaje(msg);
    setTimeout(() => setMensaje(''), 5000);
  };

  const [nuevoJuego, setNuevoJuego] = useState({ 
    titulo: '', 
    id_categoria: '', 
    precio: '', 
    stock: '', 
    url_imagen: '' 
  });
  
  const [promo, setPromo] = useState({ id_categoria: '', porcentaje: '' });

  // --- FUNCIONES DE AGREGAR ---
  const handleAgregarJuego = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const response = await fetch(`${URL_API}/juegos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevoJuego)
      });
      
      if (response.ok) {
        cargarDatos(); 
        closeModal();
        
        // Mostrar la animación de éxito por 3 segundos al agregar
        setShowChecklist(true);
        setTimeout(() => setShowChecklist(false), 3000);
      } else {
        mostrarAlerta("❌ Error al guardar.");
      }
    } catch (error) {
      mostrarAlerta("❌ Error de conexión al guardar.");
    }
  };

  // --- FUNCIONES DE EDICIÓN ---
  const abrirModalEdicion = (juego: any) => {
    setJuegoEditando({ ...juego }); // Copiamos los datos del juego seleccionado
    setShowEditModal(true);
  };

  const cerrarModalEdicion = () => {
    setShowEditModal(false);
    setJuegoEditando(null);
  };

  const handleEditarJuego = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const response = await fetch(`${URL_API}/juegos/${juegoEditando.id_videojuego}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(juegoEditando)
      });
      
      if (response.ok) {
        cerrarModalEdicion();
        cargarDatos();
        
        // Mostrar la animación de éxito por 3 segundos
        setShowChecklist(true);
        setTimeout(() => setShowChecklist(false), 3000);
      } else {
        mostrarAlerta("❌ Error al actualizar el juego.");
      }
    } catch (error) {
      mostrarAlerta("❌ Error de conexión al editar.");
    }
  };

  // --- FUNCIONES DE PROMOCIONES ---
  const handleAplicarPromo = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!promo.porcentaje) {
      mostrarAlerta("❌ Por favor ingrese un porcentaje.");
      return;
    }
    try {
      const response = await fetch(`${URL_API}/juegos/descuento`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_categoria: Number(promo.id_categoria), // Aseguramos que sea número
          porcentaje: Number(promo.porcentaje)      // Aseguramos que sea número
        })
      });
      
      if (response.ok) {
        // Recargamos la tabla para ver los nuevos precios bajados
        cargarDatos();
        
        // Limpiamos el formulario
        setPromo({ id_categoria: '', porcentaje: '' });
        
        // Mostramos la animación de éxito gigante por 3 segundos
        setShowChecklist(true);
        setTimeout(() => setShowChecklist(false), 3000);
      } else {
        const errorData = await response.json();
        mostrarAlerta(`❌ Error: ${errorData.error || 'No se pudo aplicar la promoción'}`);
      }
    } catch (error) {
      mostrarAlerta("❌ Error de conexión al servidor.");
    }
  };

  const handleQuitarPromo = async () => {
    if (!promo.id_categoria) {
      mostrarAlerta("❌ Por favor seleccione una categoría para quitar la promoción.");
      return;
    }
    try {
      const response = await fetch(`${URL_API}/juegos/quitar-descuento`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_categoria: Number(promo.id_categoria)
        })
      });
      
      if (response.ok) {
        cargarDatos();
        setPromo({ id_categoria: '', porcentaje: '' });
        setShowChecklist(true);
        setTimeout(() => setShowChecklist(false), 3000);
        mostrarAlerta("✅ Promoción eliminada. Precios restaurados.");
      } else {
        const errorData = await response.json();
        mostrarAlerta(`❌ Error: ${errorData.error || 'No se pudo quitar la promoción'}`);
      }
    } catch (error) {
      mostrarAlerta("❌ Error de conexión al servidor.");
    }
  };

  const openModal = (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => { 
    if(e) e.preventDefault(); 
    setShowModal(true); 
  };
  
  const closeModal = () => {
    setShowModal(false);
    setNuevoJuego({ titulo: '', id_categoria: '', precio: '', stock: '', url_imagen: '' }); 
  };

  return (
    <div className="vendor-wrapper">
      <div className="tech-grid-bg emerald-tint"></div>
      <div className="vendor-layout">
        <aside className="vendor-sidebar">
          <div className="brand-zone">
            <h2 className="emerald-text">G-STORE</h2>
            <p className="role-tag">MÓDULO DE VENTAS</p>
          </div>
          <nav className="vendor-nav">
            <a href="#inventario" className="nav-btn active">📦 Inventario Activo</a>
            <a href="#agregar" className="nav-btn" onClick={openModal}>➕ Nuevo Título</a>
            <a href="/promociones" className="nav-btn">🏷️ Promociones masivas</a>
            <Link to="/login" className="nav-btn return-btn">⌂ Salir al Inicio</Link>
          </nav>
        </aside>

        <main className="vendor-main">
          <header className="main-header">
            <h1>Gestión de Catálogo</h1>
            <div className="operator-profile emerald-border">
              <span className="avatar">Vn</span>
              <span>Vendedor Autorizado</span>
            </div>
          </header>

          {mensaje && <div className="alert-box-success"><span className="alert-icon">⚡</span> {mensaje}</div>}

          {/* SELECT DE PROMOCIONES */}
          <section id="promociones" className="vendor-card">
            <h3 className="section-title">Campaña de Ofertas</h3>
            <form onSubmit={handleAplicarPromo} className="vendor-form inline-form">
              <div className="input-group">
                <label>Categoría</label>
                <select value={promo.id_categoria} onChange={e => setPromo({...promo, id_categoria: e.target.value})} required>
                  <option value="">Seleccione...</option>
                  {categorias.map(c => (
                    <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>Porcentaje (%)</label>
                <input type="number" value={promo.porcentaje} onChange={e => setPromo({...promo, porcentaje: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
                <button type="submit" className="btn-emerald-outline">Aplicar Promo</button>
                <button type="button" className="btn-emerald" onClick={handleQuitarPromo} style={{ background: '#ff3366', borderColor: '#ff3366', color: 'white' }}>Quitar Promo</button>
              </div>
            </form>
          </section>

          {/* TABLA DE INVENTARIO ACTUALIZADA */}
          <section id="inventario" className="dashboard-section mt-4">
             <div className="section-header-flex">
               <h3 className="section-title">Inventario</h3>
               <button onClick={openModal} className="btn-emerald small-btn">➕ Nuevo Juego</button>
             </div>
            <div className="table-container mt-3">
              <table className="tech-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Título (Clic para editar)</th>
                    <th>Stock</th>
                    <th>Precio ($)</th>
                  </tr>
                </thead>
                <tbody>
                  {juegos.map((juego) => (
                    <tr key={juego.id_videojuego}>
                      <td className="code-id">#{juego.id_videojuego}</td>
                      {/* Título clickeable para abrir edición */}
                      <td 
                        className="game-title" 
                        style={{ cursor: 'pointer', color: '#10b981', textDecoration: 'underline' }}
                        onClick={() => abrirModalEdicion(juego)}
                        title="Hacer clic para editar todos los detalles"
                      >
                        {juego.titulo}
                      </td>
                      <td>
                        <span className={`stock-badge ${juego.stock <= 0 ? 'out-of-stock' : 'in-stock'}`}>
                          {juego.stock <= 0 ? 'AGOTADO' : juego.stock}
                        </span>
                      </td>
                      <td className="price-cell" style={{ fontWeight: 'bold' }}>
                        ${juego.precio}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>

      {/* MODAL PARA AGREGAR NUEVO JUEGO */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content vendor-card">
            <div className="modal-header"><h3>Ingreso a Bodega</h3><button onClick={closeModal}>×</button></div>
            <form onSubmit={handleAgregarJuego} className="vendor-form">
              <div className="input-group">
                <label>Título</label>
                <input type="text" value={nuevoJuego.titulo} onChange={e => setNuevoJuego({...nuevoJuego, titulo: e.target.value})} required />
              </div>
              <div className="input-group">
                <label>URL Imagen</label>
                <input type="url" value={nuevoJuego.url_imagen} onChange={e => setNuevoJuego({...nuevoJuego, url_imagen: e.target.value})} />
              </div>
              <div className="input-group">
                <label>Categoría</label>
                <select value={nuevoJuego.id_categoria} onChange={e => setNuevoJuego({...nuevoJuego, id_categoria: e.target.value})} required>
                  <option value="">Seleccione...</option>
                  {categorias.map(c => (
                    <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="input-row">
                 <div className="input-group">
                   <label>Precio</label>
                   <input type="number" step="0.01" value={nuevoJuego.precio} onChange={e => setNuevoJuego({...nuevoJuego, precio: e.target.value})} required />
                 </div>
                 <div className="input-group">
                   <label>Stock</label>
                   <input type="number" value={nuevoJuego.stock} onChange={e => setNuevoJuego({...nuevoJuego, stock: e.target.value})} required />
                 </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-emerald-outline" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="btn-emerald">Agregar Juego</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PARA EDITAR JUEGO EXISTENTE */}
      {showEditModal && juegoEditando && (
        <div className="modal-overlay">
          <div className="modal-content vendor-card">
            <div className="modal-header"><h3>Editar Juego #{juegoEditando.id_videojuego}</h3><button onClick={cerrarModalEdicion}>×</button></div>
            <form onSubmit={handleEditarJuego} className="vendor-form">
              <div className="input-group">
                <label>Título</label>
                <input type="text" value={juegoEditando.titulo} onChange={e => setJuegoEditando({...juegoEditando, titulo: e.target.value})} required />
              </div>
              <div className="input-group">
                <label>URL Imagen</label>
                <input type="url" value={juegoEditando.url_imagen || ''} onChange={e => setJuegoEditando({...juegoEditando, url_imagen: e.target.value})} />
              </div>
              <div className="input-group">
                <label>Categoría</label>
                <select value={juegoEditando.id_categoria} onChange={e => setJuegoEditando({...juegoEditando, id_categoria: e.target.value})} required>
                  <option value="">Seleccione...</option>
                  {categorias.map(c => (
                    <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="input-row">
                 <div className="input-group">
                   <label>Precio</label>
                   <input type="number" step="0.01" value={juegoEditando.precio} onChange={e => setJuegoEditando({...juegoEditando, precio: e.target.value})} required />
                 </div>
                 <div className="input-group">
                   <label>Stock</label>
                   <input type="number" value={juegoEditando.stock} onChange={e => setJuegoEditando({...juegoEditando, stock: e.target.value})} required />
                 </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-emerald-outline" onClick={cerrarModalEdicion}>Cancelar</button>
                <button type="submit" className="btn-emerald">Guardar Cambios</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE ÉXITO ANIMADO (ESTILO CHECKMARK) */}
      {showChecklist && (
        <div className="modal-overlay" style={{ zIndex: 9999 }}>
          <div className="modal-content vendor-card" style={{ maxWidth: '400px', textAlign: 'center', padding: '3rem 2rem' }}>
            <div className="sys-success-anim">
              <svg className="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
                <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
              </svg>
              <h3 style={{ color: '#00f3ff', margin: '1.5rem 0 0.5rem', fontSize: '1.6rem', fontWeight: 900 }}>
                ¡Actualización Exitosa!
              </h3>
              <p style={{ color: '#a3b1c6', margin: 0, fontSize: '0.95rem' }}>
                El catálogo y el inventario han sido sincronizados correctamente en la Base de Datos.
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Vendedor;
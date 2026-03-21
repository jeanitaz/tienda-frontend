import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import {
    CurrencyDollarIcon,
    UsersIcon,
    ShoppingBagIcon,
    TicketIcon,
    ArrowTrendingUpIcon,
    ArrowTrendingDownIcon,
    DocumentArrowDownIcon // Icono para el PDF
} from '@heroicons/react/24/outline';
import '../styles/Estadisticas.css';

const Estadisticas = () => {
    const navigate = useNavigate();
    const [dateRange, setDateRange] = useState('mes');
    const [loaded, setLoaded] = useState(false);
    
    // Referencia al contenedor que vamos a convertir en PDF
    const reporteRef = useRef<HTMLDivElement>(null);

    const [stats, setStats] = useState({
        ingresosTotales: 0,
        juegosVendidos: 0,
        totalUsuarios: 0,
        ventasPorCategoria: [] as any[],
        topProductos: [] as any[]
    });

    const URL_API = 'http://localhost:3001/api';

    useEffect(() => {
        const cargarEstadisticas = async () => {
            try {
                const response = await fetch(`${URL_API}/estadisticas`);
                if (response.ok) {
                    const data = await response.json();
                    setStats(data);
                }
            } catch (error) {
                console.error("Error al cargar las estadísticas:", error);
            } finally {
                setTimeout(() => setLoaded(true), 100);
            }
        };

        cargarEstadisticas();
    }, []);

    // ==========================================
    // FUNCIÓN PARA EXPORTAR A PDF (HORIZONTAL)
    // ==========================================
    const generarPDF = async () => {
        if (!reporteRef.current) return;
        
        try {
            // 1. Tomamos una "foto" (canvas) del contenedor con alta calidad
            const canvas = await html2canvas(reporteRef.current, { 
                scale: 2,
                backgroundColor: '#050505' // Fondo oscuro de la foto
            });
            
            const imgData = canvas.toDataURL('image/png');
            
            // 2. Creamos el PDF en formato HORIZONTAL ('l' de landscape, 'a4')
            const pdf = new jsPDF('l', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            
            // EXTRA: Pintamos todo el fondo del PDF de negro para que no quede un borde blanco
            pdf.setFillColor('#050505');
            pdf.rect(0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight(), 'F');
            
            // 3. Pegamos la imagen sobre el fondo negro y guardamos
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Reporte_GSTORE_${new Date().toLocaleDateString()}.pdf`);
            
        } catch (error) {
            console.error("Error al generar el PDF:", error);
            alert("Hubo un error al generar el documento.");
        }
    };

    const metricas = [
        {
            id: 1,
            titulo: 'Ingresos Totales',
            valor: `$${Number(stats.ingresosTotales).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
            tendencia: '+12.5%',
            positiva: true,
            color: 'purple',
            icono: <CurrencyDollarIcon width={24} />
        },
        {
            id: 2,
            titulo: 'Clientes Registrados',
            valor: stats.totalUsuarios.toString(),
            tendencia: '+5.2%',
            positiva: true,
            color: 'blue',
            icono: <UsersIcon width={24} />
        },
        {
            id: 3,
            titulo: 'Juegos Vendidos',
            valor: stats.juegosVendidos.toString(),
            tendencia: '+8.4%',
            positiva: true,
            color: 'orange',
            icono: <ShoppingBagIcon width={24} />
        },
        {
            id: 4,
            titulo: 'Tickets de Soporte',
            valor: '15', 
            tendencia: '-2.1%',
            positiva: false,
            color: 'green',
            icono: <TicketIcon width={24} />
        }
    ];

    const maxVentas = stats.ventasPorCategoria.length > 0 
        ? Math.max(...stats.ventasPorCategoria.map(v => v.ventas)) 
        : 1;

    const maxTopVentas = stats.topProductos.length > 0 
        ? Math.max(...stats.topProductos.map(p => p.ventas)) 
        : 1;

    const colores = ['est-color-1', 'est-color-2', 'est-color-3', 'est-color-4', 'est-color-5'];

    return (
        <div className="est-layout">
            <main className="est-main-content">
                <header className="est-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <button 
                            onClick={() => navigate('/admin')}
                            style={{
                                background: 'rgba(255, 255, 255, 0.1)',
                                border: 'none', color: 'white', padding: '0.5rem 1rem',
                                borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold',
                                display: 'flex', alignItems: 'center', gap: '0.5rem'
                            }}
                        >
                            ← Volver al Admin
                        </button>
                        <div>
                            <h1 className="est-header-title">Estadísticas de Tienda</h1>
                            <p className="est-header-subtitle">Analíticas reales generadas desde la Base de Datos.</p>
                        </div>
                    </div>
                    
                    {/* BOTÓN DESCARGAR PDF */}
                    <button 
                        onClick={generarPDF}
                        style={{
                            background: 'linear-gradient(135deg, #00f3ff 0%, #00c2cc 100%)',
                            border: 'none', color: '#000', padding: '0.75rem 1.5rem',
                            borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold',
                            display: 'flex', alignItems: 'center', gap: '0.5rem',
                            boxShadow: '0 4px 15px rgba(0, 243, 255, 0.3)',
                            transition: 'transform 0.2s ease'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    >
                        <DocumentArrowDownIcon width={20} />
                        Descargar Reporte PDF
                    </button>
                </header>

                {/* CONTENEDOR QUE SERÁ CAPTURADO PARA EL PDF */}
                <div ref={reporteRef} style={{ padding: '10px' }}>
                    
                    <div className="est-filters-container">
                        <div className="est-date-range">
                            <button className={`est-date-btn ${dateRange === 'semana' ? 'active' : ''}`} onClick={() => setDateRange('semana')}>Semana</button>
                            <button className={`est-date-btn ${dateRange === 'mes' ? 'active' : ''}`} onClick={() => setDateRange('mes')}>Mes</button>
                            <button className={`est-date-btn ${dateRange === 'año' ? 'active' : ''}`} onClick={() => setDateRange('año')}>Año</button>
                        </div>
                    </div>

                    <section className="est-metrics-grid">
                        {metricas.map((metrica) => (
                            <div key={metrica.id} className="est-metric-card">
                                <div className={`est-metric-icon-wrap ${metrica.color}`}>
                                    {metrica.icono}
                                </div>
                                <h3 className="est-metric-title">{metrica.titulo}</h3>
                                <p className="est-metric-value">{metrica.valor}</p>
                                <div className={`est-metric-trend ${metrica.positiva ? 'positive' : 'negative'}`}>
                                    {metrica.positiva ? <ArrowTrendingUpIcon width={16} /> : <ArrowTrendingDownIcon width={16} />}
                                    <span>{metrica.tendencia} vs mes anterior</span>
                                </div>
                            </div>
                        ))}
                    </section>

                    <section className="est-charts-grid">
                        <div className="est-chart-card">
                            <div className="est-chart-header">
                                <h3 className="est-chart-title">Ventas por Categoría</h3>
                            </div>
                            <div className="est-bar-chart">
                                {stats.ventasPorCategoria.length > 0 ? stats.ventasPorCategoria.map((item, index) => {
                                    const heightPercentage = loaded ? (item.ventas / maxVentas) * 100 : 0;
                                    return (
                                        <div key={index} className="est-bar-col">
                                            <div
                                                className={`est-bar ${colores[index % colores.length]}`}
                                                style={{ height: `${heightPercentage}%` }}
                                            >
                                                <div className="est-bar-tooltip">
                                                    {item.ventas} u.
                                                </div>
                                            </div>
                                            <span className="est-bar-label" style={{fontSize: '0.75rem', textAlign: 'center'}}>{item.categoria}</span>
                                        </div>
                                    );
                                }) : <p style={{color: '#8b949e', alignSelf:'center', width:'100%', textAlign:'center'}}>No hay ventas registradas aún.</p>}
                            </div>
                        </div>

                        <div className="est-chart-card">
                            <div className="est-chart-header">
                                <h3 className="est-chart-title">Top 5 Juegos Más Vendidos</h3>
                            </div>
                            <div className="est-progress-list">
                                {stats.topProductos.length > 0 ? stats.topProductos.map((prod, index) => {
                                    const widthPercentage = loaded ? (prod.ventas / maxTopVentas) * 100 : 0;
                                    return (
                                        <div key={index} className="est-progress-item">
                                            <div className="est-progress-info">
                                                <span className="est-progress-name">{prod.nombre}</span>
                                                <span className="est-progress-value">{prod.ventas} u. vendidos</span>
                                            </div>
                                            <div className="est-progress-track">
                                                <div
                                                    className={`est-progress-fill ${colores[index % colores.length]}`}
                                                    style={{ width: `${widthPercentage}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    );
                                }) : <p style={{color: '#8b949e', fontStyle: 'italic', marginTop: '20px'}}>Esperando las primeras ventas...</p>}
                            </div>
                        </div>
                    </section>
                </div>
                {/* FIN DEL CONTENEDOR DEL PDF */}

            </main>
        </div>
    );
};

export default Estadisticas;
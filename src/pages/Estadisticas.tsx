import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    CurrencyDollarIcon,
    UsersIcon,
    ShoppingBagIcon,
    ArrowTrendingUpIcon,
    ArrowTrendingDownIcon,
    TicketIcon,
} from '@heroicons/react/24/outline';
import '../styles/Estadisticas.css';

const Estadisticas = () => {
    const navigate = useNavigate();
    const [dateRange, setDateRange] = useState('mes');
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        // Trigger animations after mount
        setTimeout(() => setLoaded(true), 100);
    }, []);


    // MOCKUP DATA
    const metricas = [
        {
            id: 1,
            titulo: 'Ingresos Totales',
            valor: '$24,592.50',
            tendencia: '+14.5%',
            positiva: true,
            color: 'purple',
            icono: <CurrencyDollarIcon width={24} />
        },
        {
            id: 2,
            titulo: 'Nuevos Usuarios',
            valor: '1,284',
            tendencia: '+22.1%',
            positiva: true,
            color: 'blue',
            icono: <UsersIcon width={24} />
        },
        {
            id: 3,
            titulo: 'Juegos Vendidos',
            valor: '3,842',
            tendencia: '-2.4%',
            positiva: false,
            color: 'orange',
            icono: <ShoppingBagIcon width={24} />
        },
        {
            id: 4,
            titulo: 'Tickets Resueltos',
            valor: '156',
            tendencia: '+8.2%',
            positiva: true,
            color: 'green',
            icono: <TicketIcon width={24} />
        }
    ];

    const ventasPorCategoria = [
        { categoria: 'Acción', ventas: 4500, colorClass: 'est-color-1' },
        { categoria: 'RPG', ventas: 6200, colorClass: 'est-color-2' },
        { categoria: 'Deportes', ventas: 2100, colorClass: 'est-color-3' },
        { categoria: 'Estrategia', ventas: 3400, colorClass: 'est-color-4' },
        { categoria: 'Simulación', ventas: 1800, colorClass: 'est-color-5' }
    ];

    const maxVentas = Math.max(...ventasPorCategoria.map(v => v.ventas));

    const topProductos = [
        { nombre: 'Cyberpunk 2077', ventas: 1245, colorClass: 'est-color-2' },
        { nombre: 'Elden Ring', ventas: 980, colorClass: 'est-color-1' },
        { nombre: 'Red Dead Redemption 2', ventas: 854, colorClass: 'est-color-4' },
        { nombre: 'Stardew Valley', ventas: 712, colorClass: 'est-color-3' },
        { nombre: 'FIFA 24', ventas: 640, colorClass: 'est-color-5' }
    ];

    const maxTopVentas = Math.max(...topProductos.map(p => p.ventas));

    return (
        <div className="est-layout">

            {/* MAIN CONTENT */}
            <main className="est-main-content">
                <header className="est-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <button 
                            onClick={() => navigate('/admin')}
                            style={{
                                background: 'rgba(255, 255, 255, 0.1)',
                                border: 'none',
                                color: 'white',
                                padding: '0.5rem 1rem',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}
                        >
                            ← Volver al Admin
                        </button>
                        <div>
                            <h1 className="est-header-title">Estadísticas de Tienda</h1>
                            <p className="est-header-subtitle">Analíticas y rendimiento general de G-STORE.</p>
                        </div>
                    </div>
                </header>

                <div className="est-filters-container">
                    <div className="est-date-range">
                        <button
                            className={`est-date-btn ${dateRange === 'semana' ? 'active' : ''}`}
                            onClick={() => setDateRange('semana')}
                        >
                            Semana
                        </button>
                        <button
                            className={`est-date-btn ${dateRange === 'mes' ? 'active' : ''}`}
                            onClick={() => setDateRange('mes')}
                        >
                            Mes
                        </button>
                        <button
                            className={`est-date-btn ${dateRange === 'año' ? 'active' : ''}`}
                            onClick={() => setDateRange('año')}
                        >
                            Año
                        </button>
                    </div>
                </div>

                {/* METRICS GRID */}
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

                {/* CHARTS SECTION */}
                <section className="est-charts-grid">
                    {/* BAR CHART: Ventas por Categoria */}
                    <div className="est-chart-card">
                        <div className="est-chart-header">
                            <h3 className="est-chart-title">Ventas por Categoría</h3>
                        </div>
                        <div className="est-bar-chart">
                            {ventasPorCategoria.map((item, index) => {
                                const heightPercentage = loaded ? (item.ventas / maxVentas) * 100 : 0;
                                return (
                                    <div key={index} className="est-bar-col">
                                        <div
                                            className={`est-bar ${item.colorClass}`}
                                            style={{ height: `${heightPercentage}%` }}
                                        >
                                            <div className="est-bar-tooltip">
                                                ${item.ventas.toLocaleString()}
                                            </div>
                                        </div>
                                        <span className="est-bar-label">{item.categoria}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* PROGRESS BARS: Top Productos */}
                    <div className="est-chart-card">
                        <div className="est-chart-header">
                            <h3 className="est-chart-title">Juegos Más Vendidos</h3>
                        </div>
                        <div className="est-progress-list">
                            {topProductos.map((prod, index) => {
                                const widthPercentage = loaded ? (prod.ventas / maxTopVentas) * 100 : 0;
                                return (
                                    <div key={index} className="est-progress-item">
                                        <div className="est-progress-info">
                                            <span className="est-progress-name">{prod.nombre}</span>
                                            <span className="est-progress-value">{prod.ventas} u.</span>
                                        </div>
                                        <div className="est-progress-track">
                                            <div
                                                className={`est-progress-fill ${prod.colorClass}`}
                                                style={{ width: `${widthPercentage}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

            </main>
        </div>
    );
};

export default Estadisticas;

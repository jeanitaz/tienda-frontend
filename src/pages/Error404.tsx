import { Link } from 'react-router-dom';
import '../styles/Error404.css';

const Error404 = () => {
    return (
        <div className="error-container">
            <div className="error-overlay"></div>
            <div className="error-content">
                <h2 className="error-subtitle">Página no encontrada</h2>
                <p className="error-text">Parece que te has perdido en el ciberespacio. La página que buscas no existe o ha sido movida a otra dimensión.</p>
                <Link to="/" className="error-btn">
                    Volver al Inicio
                </Link>
            </div>
        </div>
    );
};

export default Error404;
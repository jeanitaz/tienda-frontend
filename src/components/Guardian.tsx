import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
    children: ReactNode;
    allowedRoles: string[];
}

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
    // Obtenemos el rol actual guardado en el navegador (el que guardamos en el Login)
    const currentRole = localStorage.getItem('userRole');

    // Si no hay rol (no ha iniciado sesión) o su rol NO está en la lista de permitidos
    if (!currentRole || !allowedRoles.includes(currentRole)) {
        // Lo mandamos directo a la dimensión del Error 404
        return <Navigate to="/404" replace />;
    }

    // Si tiene permiso, renderizamos la vista que pidió sin problemas
    return children;
};

export default ProtectedRoute;
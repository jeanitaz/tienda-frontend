import { Route, Routes } from "react-router-dom";
import Home from "../pages/Home";
import Admin from "../pages/Admin";
import Login from "../pages/Login";
import Soporte from "../pages/Soporte";
import Vendedor from "../pages/Vendedor";
import Cliente from "../pages/Cliente";
import Catalogo from "../pages/Catalogo";
import Usuarios from "../pages/Usuarios";
import CreacionUsuarios from "../pages/CreacionUsuarios";
import Estadisticas from "../pages/Estadisticas";
import HistorialUsu from "../pages/HistorialUsu";
import Error404 from "../pages/Error404";
import ProtectedRoute from "../components/Guardian";
import Descripcion from "../pages/Descripcion";
import PromocionesMas from "../pages/PromocionesMas";
import Carrito from "../pages/Carrito";

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/404" element={<Error404 />} />

            <Route path="/admin" element={
                <ProtectedRoute allowedRoles={['Administrador']}>
                    <Admin />
                </ProtectedRoute>
            } />
            <Route path="/usuarios" element={
                <ProtectedRoute allowedRoles={['Soporte', 'Administrador']}>
                    <Usuarios />
                </ProtectedRoute>
            } />
            <Route path="/creacion" element={
                <ProtectedRoute allowedRoles={['Administrador']}>
                    <CreacionUsuarios />
                </ProtectedRoute>
            } />
            <Route path="/estadisticas" element={
                <ProtectedRoute allowedRoles={['Administrador']}>
                    <Estadisticas />
                </ProtectedRoute>
            } />
            <Route path="/historial" element={
                <ProtectedRoute allowedRoles={['Soporte', 'Administrador']}>
                    <HistorialUsu />
                </ProtectedRoute>
            } />

            <Route path="/vendedor" element={
                <ProtectedRoute allowedRoles={['Vendedor', 'Administrador']}>
                    <Vendedor />
                </ProtectedRoute>
            } />
            <Route path="/catalogo" element={
                <Catalogo />
            } />
            <Route path="/promociones" element={
                <ProtectedRoute allowedRoles={['Vendedor', 'Administrador']}>
                    <PromocionesMas />
                </ProtectedRoute>
            } />

            <Route path="/soporte" element={
                <ProtectedRoute allowedRoles={['Soporte', 'Administrador']}>
                    <Soporte />
                </ProtectedRoute>
            } />

            <Route path="/cliente" element={
                <ProtectedRoute allowedRoles={['Cliente', 'Administrador']}>
                    <Cliente />
                </ProtectedRoute>
            } />
            <Route path="/carrito" element={
                <ProtectedRoute allowedRoles={['Cliente', 'Administrador']}>
                    <Carrito />
                </ProtectedRoute>
            } />
            
            {/* AQUÍ ESTÁ EL CAMBIO: Ruta dinámica para el ID del juego */}
            <Route path="/juego/:id" element={
                <ProtectedRoute allowedRoles={['Cliente', 'Administrador']}>
                    <Descripcion />
                </ProtectedRoute>
            } />

            <Route path="*" element={<Error404 />} />
        </Routes>
    );
};

export default AppRoutes;
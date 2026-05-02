import { Navigate, useLocation } from "react-router-dom";
import { useERPStore } from "../hooks/use-erp-store";
import { useAuthStore } from "../hooks/use-auth-store";

interface ProtectedRouteProps {
    children: React.ReactNode;
    requireAdmin?: boolean;
}

export const ProtectedRoute = ({ children, requireAdmin = false }: ProtectedRouteProps) => {
    const erp = useERPStore();
    const auth = useAuthStore();
    const location = useLocation();

    const isStaff = !!erp.currentUser;
    const isManagement = erp.currentUser?.department === 'management' || erp.currentUser?.role === 'admin';
    const isCustomerAdmin = auth.currentUser?.role === 'admin';

    if (requireAdmin) {
        if (!isManagement && !isCustomerAdmin) {
            // If neither staff management nor customer admin, redirect
            if (!isStaff && !auth.currentUser) {
                return <Navigate to="/auth" state={{ from: location }} replace />;
            }
            return <Navigate to="/" state={{ from: location }} replace />;
        }
    }

    return <>{children}</>;
};

import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, role } = useContext(AuthContext);

  if (!user) return <Navigate to='/login' />;

  if (requiredRole && role !== requiredRole) return <Navigate to='/' />;

  return children;
};

export default ProtectedRoute;

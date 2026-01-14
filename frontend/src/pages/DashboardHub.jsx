import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const DashboardHub = () => {
    const { user } = useAuth();

    if (!user) return <Navigate to="/login" />;

    if (user.role === 'admin') return <Navigate to="/admin" />;
    if (user.role === 'technician') return <Navigate to="/technician" />;
    if (user.role === 'user') return <Navigate to="/user" />;

    return <div>Unknown Role</div>;
};

export default DashboardHub;

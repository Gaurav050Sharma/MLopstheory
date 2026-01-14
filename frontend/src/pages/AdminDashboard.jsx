import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import '../styles/Dashboard.css';

const AdminDashboard = () => {
    const { logout, user } = useAuth();
    const [vehicles, setVehicles] = useState([]);
    const [users, setUsers] = useState([]);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Form states
    const [showUserForm, setShowUserForm] = useState(false);
    const [showVehicleForm, setShowVehicleForm] = useState(false);
    const [showServiceForm, setShowServiceForm] = useState(false);

    const [newUser, setNewUser] = useState({ email: '', password: '', role: 'user' });
    const [newVehicle, setNewVehicle] = useState({ make: '', model: '', year: 2024, license_plate: '', owner_id: '' });
    const [newService, setNewService] = useState({ service_type: '', scheduled_date: '', vehicle_id: '', technician_id: '' });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [v, u, s] = await Promise.all([
                api.get('/vehicles/'),
                api.get('/users/'),
                api.get('/services/')
            ]);
            setVehicles(v.data);
            setUsers(u.data);
            setServices(s.data);
        } catch (e) {
            setError('Failed to fetch data');
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleCreateUser = async (e) => {
        e.preventDefault();
        try {
            await api.post('/users/', newUser);
            setNewUser({ email: '', password: '', role: 'user' });
            setShowUserForm(false);
            fetchData();
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to create user');
        }
    };

    const handleCreateVehicle = async (e) => {
        e.preventDefault();
        try {
            await api.post('/vehicles/', { ...newVehicle, owner_id: parseInt(newVehicle.owner_id) });
            setNewVehicle({ make: '', model: '', year: 2024, license_plate: '', owner_id: '' });
            setShowVehicleForm(false);
            fetchData();
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to create vehicle');
        }
    };

    const handleCreateService = async (e) => {
        e.preventDefault();
        try {
            await api.post('/services/', {
                ...newService,
                vehicle_id: parseInt(newService.vehicle_id),
                technician_id: newService.technician_id ? parseInt(newService.technician_id) : null
            });
            setNewService({ service_type: '', scheduled_date: '', vehicle_id: '', technician_id: '' });
            setShowServiceForm(false);
            fetchData();
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to create service');
        }
    };

    // Chart data
    const statusCounts = services.reduce((acc, s) => {
        acc[s.status] = (acc[s.status] || 0) + 1;
        return acc;
    }, {});
    const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
    const COLORS = ['#FFBB28', '#0088FE', '#00C49F'];

    const serviceTypeData = services.reduce((acc, s) => {
        const existing = acc.find(item => item.name === s.service_type);
        if (existing) existing.count++;
        else acc.push({ name: s.service_type, count: 1 });
        return acc;
    }, []);

    if (loading) return <div className="loading">Loading...</div>;

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h1>Admin Dashboard</h1>
                <div className="header-right">
                    <span>Welcome, {user?.email}</span>
                    <button onClick={logout} className="btn btn-logout">Logout</button>
                </div>
            </header>

            {error && <div className="error-banner">{error} <button onClick={() => setError('')}>×</button></div>}

            {/* Charts Section */}
            <section className="charts-section">
                <div className="chart-card">
                    <h3>Service Status Distribution</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                {pieData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="chart-card">
                    <h3>Service Frequency by Type</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={serviceTypeData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="count" fill="#8884d8" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </section>

            {/* Management Sections */}
            <div className="management-grid">
                {/* Users Section */}
                <section className="card">
                    <div className="card-header">
                        <h2>Users ({users.length})</h2>
                        <button onClick={() => setShowUserForm(!showUserForm)} className="btn btn-primary">+ Add User</button>
                    </div>
                    {showUserForm && (
                        <form onSubmit={handleCreateUser} className="form">
                            <input type="email" placeholder="Email" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} required />
                            <input type="password" placeholder="Password" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} required />
                            <select value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })}>
                                <option value="user">User</option>
                                <option value="technician">Technician</option>
                                <option value="admin">Admin</option>
                            </select>
                            <button type="submit" className="btn btn-success">Create</button>
                        </form>
                    )}
                    <table className="data-table">
                        <thead><tr><th>Email</th><th>Role</th></tr></thead>
                        <tbody>
                            {users.map(u => <tr key={u.id}><td>{u.email}</td><td className={`role-${u.role}`}>{u.role}</td></tr>)}
                        </tbody>
                    </table>
                </section>

                {/* Vehicles Section */}
                <section className="card">
                    <div className="card-header">
                        <h2>Vehicles ({vehicles.length})</h2>
                        <button onClick={() => setShowVehicleForm(!showVehicleForm)} className="btn btn-primary">+ Add Vehicle</button>
                    </div>
                    {showVehicleForm && (
                        <form onSubmit={handleCreateVehicle} className="form">
                            <input placeholder="Make" value={newVehicle.make} onChange={e => setNewVehicle({ ...newVehicle, make: e.target.value })} required />
                            <input placeholder="Model" value={newVehicle.model} onChange={e => setNewVehicle({ ...newVehicle, model: e.target.value })} required />
                            <input type="number" placeholder="Year" value={newVehicle.year} onChange={e => setNewVehicle({ ...newVehicle, year: parseInt(e.target.value) })} required />
                            <input placeholder="License Plate" value={newVehicle.license_plate} onChange={e => setNewVehicle({ ...newVehicle, license_plate: e.target.value })} required />
                            <select value={newVehicle.owner_id} onChange={e => setNewVehicle({ ...newVehicle, owner_id: e.target.value })} required>
                                <option value="">Select Owner</option>
                                {users.filter(u => u.role === 'user').map(u => <option key={u.id} value={u.id}>{u.email}</option>)}
                            </select>
                            <button type="submit" className="btn btn-success">Create</button>
                        </form>
                    )}
                    <table className="data-table">
                        <thead><tr><th>Vehicle</th><th>License</th><th>Owner</th></tr></thead>
                        <tbody>
                            {vehicles.map(v => (
                                <tr key={v.id}>
                                    <td>{v.make} {v.model} ({v.year})</td>
                                    <td>{v.license_plate}</td>
                                    <td>{users.find(u => u.id === v.owner_id)?.email || 'N/A'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                {/* Services Section */}
                <section className="card card-full">
                    <div className="card-header">
                        <h2>Services ({services.length})</h2>
                        <button onClick={() => setShowServiceForm(!showServiceForm)} className="btn btn-primary">+ Schedule Service</button>
                    </div>
                    {showServiceForm && (
                        <form onSubmit={handleCreateService} className="form form-inline">
                            <input placeholder="Service Type (e.g., Oil Change)" value={newService.service_type} onChange={e => setNewService({ ...newService, service_type: e.target.value })} required />
                            <input type="datetime-local" value={newService.scheduled_date} onChange={e => setNewService({ ...newService, scheduled_date: e.target.value })} required />
                            <select value={newService.vehicle_id} onChange={e => setNewService({ ...newService, vehicle_id: e.target.value })} required>
                                <option value="">Select Vehicle</option>
                                {vehicles.map(v => <option key={v.id} value={v.id}>{v.make} {v.model} - {v.license_plate}</option>)}
                            </select>
                            <select value={newService.technician_id} onChange={e => setNewService({ ...newService, technician_id: e.target.value })}>
                                <option value="">Assign Technician (Optional)</option>
                                {users.filter(u => u.role === 'technician').map(u => <option key={u.id} value={u.id}>{u.email}</option>)}
                            </select>
                            <button type="submit" className="btn btn-success">Create</button>
                        </form>
                    )}
                    <table className="data-table">
                        <thead><tr><th>Service</th><th>Vehicle</th><th>Scheduled</th><th>Technician</th><th>Status</th></tr></thead>
                        <tbody>
                            {services.map(s => (
                                <tr key={s.id}>
                                    <td>{s.service_type}</td>
                                    <td>{vehicles.find(v => v.id === s.vehicle_id)?.license_plate || 'N/A'}</td>
                                    <td>{new Date(s.scheduled_date).toLocaleString()}</td>
                                    <td>{users.find(u => u.id === s.technician_id)?.email || 'Unassigned'}</td>
                                    <td><span className={`status-badge status-${s.status}`}>{s.status}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            </div>
        </div>
    );
};

export default AdminDashboard;

import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import '../styles/Dashboard.css';

const UserDashboard = () => {
    const { logout, user } = useAuth();
    const [vehicles, setVehicles] = useState([]);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedVehicle, setSelectedVehicle] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [v, s] = await Promise.all([
                    api.get('/vehicles/'),
                    api.get('/services/')
                ]);
                setVehicles(v.data);
                setServices(s.data);
            } catch (e) {
                setError('Failed to fetch data');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Filter services for selected vehicle or show all
    const filteredServices = selectedVehicle 
        ? services.filter(s => s.vehicle_id === selectedVehicle)
        : services;

    const upcomingServices = filteredServices.filter(s => s.status === 'pending' || s.status === 'in-progress');
    const completedServices = filteredServices.filter(s => s.status === 'completed');

    // Chart: Services per vehicle
    const vehicleServiceData = vehicles.map(v => ({
        name: `${v.make} ${v.model}`,
        total: services.filter(s => s.vehicle_id === v.id).length,
        completed: services.filter(s => s.vehicle_id === v.id && s.status === 'completed').length
    }));

    // Timeline data: Monthly service count
    const monthlyData = services.reduce((acc, s) => {
        const month = new Date(s.scheduled_date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        const existing = acc.find(item => item.month === month);
        if (existing) existing.count++;
        else acc.push({ month, count: 1 });
        return acc;
    }, []);

    if (loading) return <div className="loading">Loading...</div>;

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h1>My Fleet Dashboard</h1>
                <div className="header-right">
                    <span>Welcome, {user?.email}</span>
                    <button onClick={logout} className="btn btn-logout">Logout</button>
                </div>
            </header>

            {error && <div className="error-banner">{error} <button onClick={() => setError('')}>×</button></div>}

            {/* Vehicle Cards */}
            <section className="card card-full">
                <div className="card-header">
                    <h2>My Vehicles ({vehicles.length})</h2>
                    <select 
                        onChange={(e) => setSelectedVehicle(e.target.value ? parseInt(e.target.value) : null)}
                        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db' }}
                    >
                        <option value="">All Vehicles</option>
                        {vehicles.map(v => (
                            <option key={v.id} value={v.id}>{v.make} {v.model} - {v.license_plate}</option>
                        ))}
                    </select>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '15px' }}>
                    {vehicles.map(v => {
                        const vServices = services.filter(s => s.vehicle_id === v.id);
                        const pending = vServices.filter(s => s.status === 'pending').length;
                        const inProg = vServices.filter(s => s.status === 'in-progress').length;
                        const done = vServices.filter(s => s.status === 'completed').length;
                        
                        return (
                            <div 
                                key={v.id} 
                                className="service-card"
                                style={{ 
                                    borderLeftColor: selectedVehicle === v.id ? '#667eea' : '#e5e7eb',
                                    cursor: 'pointer',
                                    background: selectedVehicle === v.id ? '#f0f4ff' : 'white'
                                }}
                                onClick={() => setSelectedVehicle(selectedVehicle === v.id ? null : v.id)}
                            >
                                <h3>{v.make} {v.model}</h3>
                                <p><strong>Year:</strong> {v.year}</p>
                                <p><strong>License:</strong> {v.license_plate}</p>
                                <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
                                    <span className="status-badge status-pending">{pending} Pending</span>
                                    <span className="status-badge status-in-progress">{inProg} Active</span>
                                    <span className="status-badge status-completed">{done} Done</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Charts */}
            <section className="charts-section">
                <div className="chart-card">
                    <h3>Services per Vehicle</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={vehicleServiceData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="total" fill="#8884d8" name="Total" />
                            <Bar dataKey="completed" fill="#82ca9d" name="Completed" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="chart-card">
                    <h3>Maintenance Timeline</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={monthlyData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip />
                            <Line type="monotone" dataKey="count" stroke="#667eea" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </section>

            {/* Services Grid */}
            <div className="management-grid">
                {/* Upcoming Services */}
                <section className="card">
                    <div className="card-header">
                        <h2>Upcoming Services ({upcomingServices.length})</h2>
                    </div>
                    {upcomingServices.length === 0 ? (
                        <p style={{ textAlign: 'center', color: '#6b7280' }}>No upcoming services.</p>
                    ) : (
                        <div className="timeline">
                            {upcomingServices.map(s => {
                                const vehicle = vehicles.find(v => v.id === s.vehicle_id);
                                return (
                                    <div key={s.id} className="timeline-item">
                                        <strong>{s.service_type}</strong>
                                        <p>{vehicle ? `${vehicle.make} ${vehicle.model}` : 'Unknown Vehicle'}</p>
                                        <p style={{ fontSize: '14px', color: '#6b7280' }}>
                                            {new Date(s.scheduled_date).toLocaleDateString()}
                                        </p>
                                        <span className={`status-badge status-${s.status}`}>{s.status}</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Completed Services */}
                <section className="card">
                    <div className="card-header">
                        <h2>Service History ({completedServices.length})</h2>
                    </div>
                    {completedServices.length === 0 ? (
                        <p style={{ textAlign: 'center', color: '#6b7280' }}>No completed services yet.</p>
                    ) : (
                        <div className="timeline">
                            {completedServices.map(s => {
                                const vehicle = vehicles.find(v => v.id === s.vehicle_id);
                                return (
                                    <div key={s.id} className="timeline-item completed">
                                        <strong>{s.service_type}</strong>
                                        <p>{vehicle ? `${vehicle.make} ${vehicle.model}` : 'Unknown Vehicle'}</p>
                                        <p style={{ fontSize: '14px', color: '#6b7280' }}>
                                            {new Date(s.scheduled_date).toLocaleDateString()}
                                        </p>
                                        {s.notes && <p style={{ fontStyle: 'italic', marginTop: '5px' }}>"{s.notes}"</p>}
                                        <span className="status-badge status-completed">Completed</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};

export default UserDashboard;

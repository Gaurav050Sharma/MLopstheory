import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import '../styles/Dashboard.css';

const UserDashboard = () => {
    const { logout, user } = useAuth();
    const [vehicles, setVehicles] = useState([]);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [showRequestForm, setShowRequestForm] = useState(false);
    const [newRequest, setNewRequest] = useState({
        vehicle_id: '',
        service_type: '',
        scheduled_date: '',
        notes: ''
    });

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

    useEffect(() => {
        fetchData();
    }, []);

    const handleRequestService = async (e) => {
        e.preventDefault();
        try {
            await api.post('/services/request', {
                ...newRequest,
                vehicle_id: parseInt(newRequest.vehicle_id)
            });
            setNewRequest({ vehicle_id: '', service_type: '', scheduled_date: '', notes: '' });
            setShowRequestForm(false);
            fetchData();
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to submit request');
        }
    };

    // Filter services for selected vehicle or show all
    const filteredServices = selectedVehicle 
        ? services.filter(s => s.vehicle_id === selectedVehicle)
        : services;

    const requestedServices = filteredServices.filter(s => s.status === 'requested');
    const upcomingServices = filteredServices.filter(s => s.status === 'pending' || s.status === 'in-progress');
    const completedServices = filteredServices.filter(s => s.status === 'completed');
    const rejectedServices = filteredServices.filter(s => s.status === 'rejected');

    // Chart: Services per vehicle
    const vehicleServiceData = vehicles.map(v => ({
        name: `${v.make} ${v.model}`.substring(0, 12),
        total: services.filter(s => s.vehicle_id === v.id).length,
        completed: services.filter(s => s.vehicle_id === v.id && s.status === 'completed').length,
        pending: services.filter(s => s.vehicle_id === v.id && s.status !== 'completed').length
    }));

    // Timeline data: Monthly service count
    const monthlyData = services.reduce((acc, s) => {
        const month = new Date(s.scheduled_date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        const existing = acc.find(item => item.month === month);
        if (existing) existing.count++;
        else acc.push({ month, count: 1 });
        return acc;
    }, []);

    if (loading) return (
        <div className="loading">
            <div className="loading-spinner"></div>
        </div>
    );

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h1>🚗 My Fleet Dashboard</h1>
                <div className="header-right">
                    <span>👋 {user?.email}</span>
                    <button onClick={logout} className="btn btn-logout">
                        Logout →
                    </button>
                </div>
            </header>

            {error && (
                <div className="error-banner">
                    <span>⚠️ {error}</span>
                    <button onClick={() => setError('')}>×</button>
                </div>
            )}

            {/* Stats Overview */}
            <section className="stats-grid">
                <div className="stat-card">
                    <h3>{vehicles.length}</h3>
                    <p>🚗 My Vehicles</p>
                </div>
                <div className="stat-card">
                    <h3>{requestedServices.length}</h3>
                    <p>📝 Requested</p>
                </div>
                <div className="stat-card">
                    <h3>{upcomingServices.length}</h3>
                    <p>⏳ Approved</p>
                </div>
                <div className="stat-card">
                    <h3>{completedServices.length}</h3>
                    <p>✅ Completed</p>
                </div>
            </section>

            {/* Service Request Form */}
            <section className="card card-full">
                <div className="card-header">
                    <h2>📝 Request a Service</h2>
                    <button 
                        onClick={() => setShowRequestForm(!showRequestForm)} 
                        className="btn btn-primary"
                    >
                        {showRequestForm ? '✕ Cancel' : '+ New Request'}
                    </button>
                </div>
                {showRequestForm && (
                    <form onSubmit={handleRequestService} className="form">
                        <select 
                            value={newRequest.vehicle_id} 
                            onChange={e => setNewRequest({ ...newRequest, vehicle_id: e.target.value })}
                            required
                        >
                            <option value="">🚗 Select Vehicle</option>
                            {vehicles.map(v => (
                                <option key={v.id} value={v.id}>
                                    {v.make} {v.model} - {v.license_plate}
                                </option>
                            ))}
                        </select>
                        <select 
                            value={newRequest.service_type} 
                            onChange={e => setNewRequest({ ...newRequest, service_type: e.target.value })}
                            required
                        >
                            <option value="">🔧 Select Service Type</option>
                            <option value="Oil Change">Oil Change</option>
                            <option value="Tire Rotation">Tire Rotation</option>
                            <option value="Brake Inspection">Brake Inspection</option>
                            <option value="Engine Tune-up">Engine Tune-up</option>
                            <option value="Battery Replacement">Battery Replacement</option>
                            <option value="AC Service">AC Service</option>
                            <option value="Transmission Service">Transmission Service</option>
                            <option value="General Inspection">General Inspection</option>
                            <option value="Other">Other</option>
                        </select>
                        <input 
                            type="datetime-local" 
                            value={newRequest.scheduled_date} 
                            onChange={e => setNewRequest({ ...newRequest, scheduled_date: e.target.value })}
                            required
                        />
                        <textarea 
                            placeholder="📋 Notes (describe the issue or special requests)"
                            value={newRequest.notes}
                            onChange={e => setNewRequest({ ...newRequest, notes: e.target.value })}
                            rows={2}
                            style={{ minWidth: '100%', resize: 'vertical' }}
                        />
                        <button type="submit" className="btn btn-success">📤 Submit Request</button>
                    </form>
                )}
                
                {/* Pending Requests */}
                {requestedServices.length > 0 && (
                    <div style={{ marginTop: '16px' }}>
                        <h4 style={{ marginBottom: '12px', color: '#6366f1' }}>📝 Your Pending Requests ({requestedServices.length})</h4>
                        <div className="service-cards">
                            {requestedServices.map(s => {
                                const vehicle = vehicles.find(v => v.id === s.vehicle_id);
                                return (
                                    <div key={s.id} className="service-card" style={{ borderLeftColor: '#8b5cf6' }}>
                                        <h3>📝 {s.service_type}</h3>
                                        <p>🚗 {vehicle ? `${vehicle.make} ${vehicle.model}` : 'Unknown'}</p>
                                        <p>📅 {new Date(s.scheduled_date).toLocaleString()}</p>
                                        {s.notes && <p style={{ fontStyle: 'italic' }}>💬 "{s.notes}"</p>}
                                        <span className="status-badge" style={{ background: '#ede9fe', color: '#7c3aed' }}>
                                            ⏳ Awaiting Approval
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
                
                {/* Rejected Requests */}
                {rejectedServices.length > 0 && (
                    <div style={{ marginTop: '16px' }}>
                        <h4 style={{ marginBottom: '12px', color: '#dc2626' }}>❌ Rejected Requests ({rejectedServices.length})</h4>
                        <div className="service-cards">
                            {rejectedServices.map(s => {
                                const vehicle = vehicles.find(v => v.id === s.vehicle_id);
                                return (
                                    <div key={s.id} className="service-card" style={{ borderLeftColor: '#dc2626' }}>
                                        <h3>❌ {s.service_type}</h3>
                                        <p>🚗 {vehicle ? `${vehicle.make} ${vehicle.model}` : 'Unknown'}</p>
                                        {s.notes && <p style={{ fontStyle: 'italic', color: '#dc2626' }}>📋 {s.notes}</p>}
                                        <span className="status-badge" style={{ background: '#fee2e2', color: '#dc2626' }}>
                                            Rejected
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </section>

            {/* Vehicle Cards */}
            <section className="card card-full">
                <div className="card-header">
                    <h2>🚗 My Vehicles</h2>
                    <select 
                        onChange={(e) => setSelectedVehicle(e.target.value ? parseInt(e.target.value) : null)}
                        value={selectedVehicle || ''}
                        style={{ 
                            padding: '10px 16px', 
                            borderRadius: '10px', 
                            border: '2px solid #e5e7eb',
                            fontSize: '14px',
                            fontWeight: '500',
                            cursor: 'pointer',
                            background: 'white'
                        }}
                    >
                        <option value="">🔍 Filter: All Vehicles</option>
                        {vehicles.map(v => (
                            <option key={v.id} value={v.id}>
                                {v.make} {v.model} - {v.license_plate}
                            </option>
                        ))}
                    </select>
                </div>
                
                <div className="vehicle-cards">
                    {vehicles.map((v, idx) => {
                        const vServices = services.filter(s => s.vehicle_id === v.id);
                        const pending = vServices.filter(s => s.status === 'pending').length;
                        const inProg = vServices.filter(s => s.status === 'in-progress').length;
                        const done = vServices.filter(s => s.status === 'completed').length;
                        
                        return (
                            <div 
                                key={v.id} 
                                className={`vehicle-card ${selectedVehicle === v.id ? 'selected' : ''}`}
                                onClick={() => setSelectedVehicle(selectedVehicle === v.id ? null : v.id)}
                                style={{ animationDelay: `${idx * 0.1}s` }}
                            >
                                <h4>
                                    {selectedVehicle === v.id ? '✓ ' : ''}{v.make} {v.model}
                                </h4>
                                <p><strong>📅 Year:</strong> {v.year}</p>
                                <p><strong>🔖 License:</strong> <code style={{ background: '#f3f4f6', padding: '2px 8px', borderRadius: '4px' }}>{v.license_plate}</code></p>
                                
                                <div style={{ 
                                    display: 'flex', 
                                    gap: '8px', 
                                    marginTop: '15px',
                                    flexWrap: 'wrap'
                                }}>
                                    <span className="status-badge status-pending">
                                        {pending} Pending
                                    </span>
                                    <span className="status-badge status-in-progress">
                                        {inProg} Active
                                    </span>
                                    <span className="status-badge status-completed">
                                        {done} Done
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Charts */}
            <section className="charts-section">
                <div className="chart-card">
                    <h3>📊 Services per Vehicle</h3>
                    <ResponsiveContainer width="100%" height={180}>
                        <BarChart data={vehicleServiceData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} />
                            <YAxis tick={{ fill: '#6b7280' }} />
                            <Tooltip 
                                contentStyle={{ 
                                    borderRadius: '12px', 
                                    border: 'none', 
                                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)' 
                                }} 
                            />
                            <Legend />
                            <Bar dataKey="completed" fill="#10b981" name="Completed" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="pending" fill="#6366f1" name="Pending" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="chart-card">
                    <h3>📈 Maintenance Timeline</h3>
                    <ResponsiveContainer width="100%" height={180}>
                        <LineChart data={monthlyData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis dataKey="month" tick={{ fill: '#6b7280' }} />
                            <YAxis tick={{ fill: '#6b7280' }} />
                            <Tooltip 
                                contentStyle={{ 
                                    borderRadius: '12px', 
                                    border: 'none', 
                                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)' 
                                }} 
                            />
                            <Line 
                                type="monotone" 
                                dataKey="count" 
                                stroke="url(#lineGradient)" 
                                strokeWidth={3}
                                dot={{ fill: '#667eea', strokeWidth: 2, r: 5 }}
                                activeDot={{ r: 8, fill: '#764ba2' }}
                            />
                            <defs>
                                <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                                    <stop offset="0%" stopColor="#667eea" />
                                    <stop offset="100%" stopColor="#764ba2" />
                                </linearGradient>
                            </defs>
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </section>

            {/* Services Grid */}
            <div className="management-grid">
                {/* Upcoming Services */}
                <section className="card">
                    <div className="card-header">
                        <h2>⏳ Upcoming Services</h2>
                        <span style={{ 
                            background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                            color: '#92400e',
                            padding: '6px 14px',
                            borderRadius: '20px',
                            fontSize: '13px',
                            fontWeight: '600'
                        }}>
                            {upcomingServices.length}
                        </span>
                    </div>
                    {upcomingServices.length === 0 ? (
                        <div className="empty-state">
                            <p>🎉 No upcoming services!</p>
                        </div>
                    ) : (
                        <div className="timeline">
                            {upcomingServices.slice(0, 5).map((s, idx) => {
                                const vehicle = vehicles.find(v => v.id === s.vehicle_id);
                                return (
                                    <div 
                                        key={s.id} 
                                        className="timeline-item"
                                        style={{ animationDelay: `${idx * 0.1}s` }}
                                    >
                                        <strong>
                                            {s.status === 'pending' ? '⏳' : '🔄'} {s.service_type}
                                        </strong>
                                        <p>🚗 {vehicle ? `${vehicle.make} ${vehicle.model}` : 'Unknown'}</p>
                                        <p style={{ fontSize: '13px', color: '#6b7280' }}>
                                            📅 {new Date(s.scheduled_date).toLocaleDateString('en-US', {
                                                weekday: 'short',
                                                month: 'short',
                                                day: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </p>
                                        <span className={`status-badge status-${s.status}`}>
                                            {s.status}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Service History */}
                <section className="card">
                    <div className="card-header">
                        <h2>✅ Service History</h2>
                        <span style={{ 
                            background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
                            color: '#065f46',
                            padding: '6px 14px',
                            borderRadius: '20px',
                            fontSize: '13px',
                            fontWeight: '600'
                        }}>
                            {completedServices.length}
                        </span>
                    </div>
                    {completedServices.length === 0 ? (
                        <div className="empty-state">
                            <p>📭 No completed services yet.</p>
                        </div>
                    ) : (
                        <div className="timeline">
                            {completedServices.slice(0, 5).map((s, idx) => {
                                const vehicle = vehicles.find(v => v.id === s.vehicle_id);
                                return (
                                    <div 
                                        key={s.id} 
                                        className="timeline-item completed"
                                        style={{ animationDelay: `${idx * 0.1}s` }}
                                    >
                                        <strong>✅ {s.service_type}</strong>
                                        <p>🚗 {vehicle ? `${vehicle.make} ${vehicle.model}` : 'Unknown'}</p>
                                        <p style={{ fontSize: '13px', color: '#6b7280' }}>
                                            📅 {new Date(s.scheduled_date).toLocaleDateString()}
                                        </p>
                                        {s.notes && (
                                            <p style={{ 
                                                fontStyle: 'italic', 
                                                marginTop: '8px',
                                                padding: '10px',
                                                background: '#f9fafb',
                                                borderRadius: '8px',
                                                fontSize: '13px',
                                                borderLeft: '3px solid #10b981'
                                            }}>
                                                💬 "{s.notes}"
                                            </p>
                                        )}
                                        <span className="status-badge status-completed">
                                            Completed
                                        </span>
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

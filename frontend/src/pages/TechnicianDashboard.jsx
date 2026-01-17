import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import '../styles/Dashboard.css';

const TechnicianDashboard = () => {
    const { logout, user } = useAuth();
    const [services, setServices] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notes, setNotes] = useState({});
    const [filter, setFilter] = useState('all');
    const [saving, setSaving] = useState({});

    const fetchData = async () => {
        setLoading(true);
        try {
            const [servicesRes, vehiclesRes] = await Promise.all([
                api.get('/services/'),
                api.get('/vehicles/')
            ]);
            setServices(servicesRes.data);
            setVehicles(vehiclesRes.data);
            const notesObj = {};
            servicesRes.data.forEach(s => { notesObj[s.id] = s.notes || ''; });
            setNotes(notesObj);
        } catch (e) {
            setError('Failed to fetch data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const updateStatus = async (id, status) => {
        setSaving(prev => ({ ...prev, [id]: true }));
        try {
            await api.put(`/services/${id}`, { status, notes: notes[id] });
            fetchData();
        } catch (e) {
            setError('Error updating service');
        } finally {
            setSaving(prev => ({ ...prev, [id]: false }));
        }
    };

    const saveNotes = async (id) => {
        setSaving(prev => ({ ...prev, [`notes_${id}`]: true }));
        try {
            const service = services.find(s => s.id === id);
            await api.put(`/services/${id}`, { status: service.status, notes: notes[id] });
        } catch (e) {
            setError('Error saving notes');
        } finally {
            setSaving(prev => ({ ...prev, [`notes_${id}`]: false }));
        }
    };

    const getVehicleInfo = (vehicleId) => {
        const vehicle = vehicles.find(v => v.id === vehicleId);
        return vehicle ? `${vehicle.make} ${vehicle.model} (${vehicle.license_plate})` : 'Unknown Vehicle';
    };

    // Stats
    const pending = services.filter(s => s.status === 'pending').length;
    const inProgress = services.filter(s => s.status === 'in-progress').length;
    const completed = services.filter(s => s.status === 'completed').length;

    const pieData = [
        { name: 'Pending', value: pending },
        { name: 'In Progress', value: inProgress },
        { name: 'Completed', value: completed }
    ].filter(d => d.value > 0);

    const COLORS = ['#f59e0b', '#6366f1', '#10b981'];

    const filteredServices = filter === 'all' 
        ? services 
        : services.filter(s => s.status === filter);

    if (loading) return (
        <div className="loading">
            <div className="loading-spinner"></div>
        </div>
    );

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h1>🔧 Technician Dashboard</h1>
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

            {/* Stats Section */}
            <section className="charts-section">
                <div className="chart-card">
                    <h3>📊 Workload Overview</h3>
                    <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(3, 1fr)', 
                        gap: '10px',
                        marginBottom: '15px',
                        padding: '10px 0'
                    }}>
                        <div style={{ 
                            textAlign: 'center', 
                            padding: '12px 8px',
                            background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                            borderRadius: '10px'
                        }}>
                            <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#92400e' }}>{pending}</div>
                            <div style={{ color: '#92400e', fontWeight: '600', fontSize: '12px' }}>⏳ Pending</div>
                        </div>
                        <div style={{ 
                            textAlign: 'center', 
                            padding: '12px 8px',
                            background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                            borderRadius: '10px'
                        }}>
                            <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#1e40af' }}>{inProgress}</div>
                            <div style={{ color: '#1e40af', fontWeight: '600', fontSize: '12px' }}>🔄 Active</div>
                        </div>
                        <div style={{ 
                            textAlign: 'center', 
                            padding: '12px 8px',
                            background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
                            borderRadius: '10px'
                        }}>
                            <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#065f46' }}>{completed}</div>
                            <div style={{ color: '#065f46', fontWeight: '600', fontSize: '12px' }}>✅ Done</div>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={160}>
                        <PieChart>
                            <Pie 
                                data={pieData} 
                                dataKey="value" 
                                nameKey="name" 
                                cx="50%" 
                                cy="50%" 
                                outerRadius={80}
                                innerRadius={50}
                            >
                                {pieData.map((_, index) => (
                                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip 
                                contentStyle={{ 
                                    borderRadius: '12px', 
                                    border: 'none', 
                                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)' 
                                }} 
                            />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </section>

            {/* Filter Tabs */}
            <div className="tabs">
                <button 
                    className={`tab ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                >
                    📋 All ({services.length})
                </button>
                <button 
                    className={`tab ${filter === 'pending' ? 'active' : ''}`}
                    onClick={() => setFilter('pending')}
                >
                    ⏳ Pending ({pending})
                </button>
                <button 
                    className={`tab ${filter === 'in-progress' ? 'active' : ''}`}
                    onClick={() => setFilter('in-progress')}
                >
                    🔄 In Progress ({inProgress})
                </button>
                <button 
                    className={`tab ${filter === 'completed' ? 'active' : ''}`}
                    onClick={() => setFilter('completed')}
                >
                    ✅ Completed ({completed})
                </button>
            </div>

            {/* Service Cards */}
            <section className="card card-full">
                <div className="card-header">
                    <h2>📝 Assigned Services</h2>
                    <span style={{ 
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '20px',
                        fontSize: '14px',
                        fontWeight: '600'
                    }}>
                        {filteredServices.length} {filter === 'all' ? 'Total' : filter}
                    </span>
                </div>
                
                {filteredServices.length === 0 ? (
                    <div className="empty-state">
                        <p style={{ fontSize: '1.2rem' }}>No {filter === 'all' ? '' : filter} services found.</p>
                    </div>
                ) : (
                    <div className="service-cards">
                        {filteredServices.map((s, idx) => (
                            <div 
                                key={s.id} 
                                className={`service-card ${s.status}`}
                                style={{ animationDelay: `${idx * 0.1}s` }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                                    <div style={{ flex: 1, minWidth: '200px' }}>
                                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <span style={{ fontSize: '1.5rem' }}>
                                                {s.status === 'pending' ? '⏳' : s.status === 'in-progress' ? '🔄' : '✅'}
                                            </span>
                                            {s.service_type}
                                        </h3>
                                        <p><strong>🚗 Vehicle:</strong> {getVehicleInfo(s.vehicle_id)}</p>
                                        <p><strong>📅 Scheduled:</strong> {new Date(s.scheduled_date).toLocaleString()}</p>
                                        <p>
                                            <strong>Status:</strong>{' '}
                                            <span className={`status-badge status-${s.status}`}>{s.status}</span>
                                        </p>
                                    </div>
                                </div>
                                
                                <textarea 
                                    className="notes-input"
                                    placeholder="📝 Add service notes, observations, or recommendations..."
                                    value={notes[s.id] || ''}
                                    onChange={(e) => setNotes({ ...notes, [s.id]: e.target.value })}
                                    rows={3}
                                    disabled={s.status === 'completed'}
                                    style={{ 
                                        opacity: s.status === 'completed' ? 0.7 : 1,
                                        cursor: s.status === 'completed' ? 'not-allowed' : 'text'
                                    }}
                                />
                                
                                <div className="service-actions">
                                    {s.status === 'pending' && (
                                        <button 
                                            onClick={() => updateStatus(s.id, 'in-progress')} 
                                            className="btn btn-primary"
                                            disabled={saving[s.id]}
                                        >
                                            {saving[s.id] ? '...' : '▶️ Start Work'}
                                        </button>
                                    )}
                                    {s.status === 'in-progress' && (
                                        <button 
                                            onClick={() => updateStatus(s.id, 'completed')} 
                                            className="btn btn-success"
                                            disabled={saving[s.id]}
                                        >
                                            {saving[s.id] ? '...' : '✓ Mark Complete'}
                                        </button>
                                    )}
                                    {s.status !== 'completed' && (
                                        <button 
                                            onClick={() => saveNotes(s.id)} 
                                            className="btn btn-warning"
                                            disabled={saving[`notes_${s.id}`]}
                                        >
                                            {saving[`notes_${s.id}`] ? '💾 Saving...' : '💾 Save Notes'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default TechnicianDashboard;

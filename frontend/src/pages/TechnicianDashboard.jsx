import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import '../styles/Dashboard.css';

const TechnicianDashboard = () => {
    const { logout, user } = useAuth();
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notes, setNotes] = useState({});

    const fetchServices = async () => {
        setLoading(true);
        try {
            const res = await api.get('/services/');
            setServices(res.data);
            // Initialize notes state
            const notesObj = {};
            res.data.forEach(s => { notesObj[s.id] = s.notes || ''; });
            setNotes(notesObj);
        } catch (e) {
            setError('Failed to fetch services');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchServices(); }, []);

    const updateStatus = async (id, status) => {
        try {
            await api.put(`/services/${id}`, { status, notes: notes[id] });
            fetchServices();
        } catch (e) {
            setError('Error updating service');
        }
    };

    const saveNotes = async (id) => {
        try {
            const service = services.find(s => s.id === id);
            await api.put(`/services/${id}`, { status: service.status, notes: notes[id] });
            alert('Notes saved!');
        } catch (e) {
            setError('Error saving notes');
        }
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

    const COLORS = ['#FFBB28', '#0088FE', '#00C49F'];

    if (loading) return <div className="loading">Loading...</div>;

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h1>Technician Dashboard</h1>
                <div className="header-right">
                    <span>Welcome, {user?.email}</span>
                    <button onClick={logout} className="btn btn-logout">Logout</button>
                </div>
            </header>

            {error && <div className="error-banner">{error} <button onClick={() => setError('')}>×</button></div>}

            {/* Stats */}
            <section className="charts-section">
                <div className="chart-card">
                    <h3>My Workload Overview</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '20px' }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>{pending}</div>
                            <div>Pending</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>{inProgress}</div>
                            <div>In Progress</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>{completed}</div>
                            <div>Completed</div>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                                {pieData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </section>

            {/* Assigned Services */}
            <section className="card card-full">
                <div className="card-header">
                    <h2>Assigned Services ({services.length})</h2>
                </div>
                
                {services.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#6b7280' }}>No services assigned to you.</p>
                ) : (
                    <div className="service-cards">
                        {services.map(s => (
                            <div key={s.id} className={`service-card ${s.status}`}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                    <div>
                                        <h3>{s.service_type}</h3>
                                        <p><strong>Vehicle ID:</strong> {s.vehicle_id}</p>
                                        <p><strong>Scheduled:</strong> {new Date(s.scheduled_date).toLocaleString()}</p>
                                        <p><strong>Status:</strong> <span className={`status-badge status-${s.status}`}>{s.status}</span></p>
                                    </div>
                                </div>
                                
                                <textarea 
                                    className="notes-input"
                                    placeholder="Add service notes here..."
                                    value={notes[s.id] || ''}
                                    onChange={(e) => setNotes({ ...notes, [s.id]: e.target.value })}
                                    rows={3}
                                />
                                
                                <div className="service-actions">
                                    {s.status === 'pending' && (
                                        <button onClick={() => updateStatus(s.id, 'in-progress')} className="btn btn-primary">
                                            Start Work
                                        </button>
                                    )}
                                    {s.status === 'in-progress' && (
                                        <button onClick={() => updateStatus(s.id, 'completed')} className="btn btn-success">
                                            Mark Complete
                                        </button>
                                    )}
                                    {s.status !== 'completed' && (
                                        <button onClick={() => saveNotes(s.id)} className="btn btn-warning">
                                            Save Notes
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

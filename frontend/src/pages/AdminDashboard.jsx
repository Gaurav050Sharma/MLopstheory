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
    const [activeTab, setActiveTab] = useState('overview');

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

    const handleApproveService = async (serviceId, approved, technicianId = null, rejectionReason = '') => {
        try {
            await api.put(`/services/${serviceId}/approve`, {
                approved,
                technician_id: technicianId ? parseInt(technicianId) : null,
                rejection_reason: rejectionReason
            });
            fetchData();
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to process request');
        }
    };

    // Chart data
    const statusCounts = services.reduce((acc, s) => {
        acc[s.status] = (acc[s.status] || 0) + 1;
        return acc;
    }, {});
    const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
    const COLORS = ['#f59e0b', '#6366f1', '#10b981'];

    const serviceTypeData = services.reduce((acc, s) => {
        const existing = acc.find(item => item.name === s.service_type);
        if (existing) existing.count++;
        else acc.push({ name: s.service_type, count: 1 });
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
                <h1>🛠️ Admin Dashboard</h1>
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
                    <h3>{services.filter(s => s.status === 'requested').length}</h3>
                    <p>📝 Requests</p>
                </div>
                <div className="stat-card">
                    <h3>{users.filter(u => u.role === 'user').length}</h3>
                    <p>👤 Users</p>
                </div>
                <div className="stat-card">
                    <h3>{users.filter(u => u.role === 'technician').length}</h3>
                    <p>🔧 Technicians</p>
                </div>
                <div className="stat-card">
                    <h3>{vehicles.length}</h3>
                    <p>🚗 Vehicles</p>
                </div>
                <div className="stat-card">
                    <h3>{services.filter(s => s.status === 'pending' || s.status === 'in-progress').length}</h3>
                    <p>⏳ Active</p>
                </div>
                <div className="stat-card">
                    <h3>{services.filter(s => s.status === 'completed').length}</h3>
                    <p>✅ Completed</p>
                </div>
            </section>

            {/* Tabs */}
            <div className="tabs">
                <button 
                    className={`tab ${activeTab === 'requests' ? 'active' : ''}`}
                    onClick={() => setActiveTab('requests')}
                    style={{ position: 'relative' }}
                >
                    📝 Requests
                    {services.filter(s => s.status === 'requested').length > 0 && (
                        <span style={{
                            position: 'absolute',
                            top: '-5px',
                            right: '-5px',
                            background: '#ef4444',
                            color: 'white',
                            borderRadius: '50%',
                            width: '18px',
                            height: '18px',
                            fontSize: '10px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            {services.filter(s => s.status === 'requested').length}
                        </span>
                    )}
                </button>
                <button 
                    className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('overview')}
                >
                    📊 Overview
                </button>
                <button 
                    className={`tab ${activeTab === 'users' ? 'active' : ''}`}
                    onClick={() => setActiveTab('users')}
                >
                    👥 Users
                </button>
                <button 
                    className={`tab ${activeTab === 'vehicles' ? 'active' : ''}`}
                    onClick={() => setActiveTab('vehicles')}
                >
                    🚗 Vehicles
                </button>
                <button 
                    className={`tab ${activeTab === 'services' ? 'active' : ''}`}
                    onClick={() => setActiveTab('services')}
                >
                    🔧 Services
                </button>
            </div>

            {/* Service Requests Tab (for Approval) */}
            {activeTab === 'requests' && (
                <section className="card card-full">
                    <div className="card-header">
                        <h2>📝 Service Requests Awaiting Approval</h2>
                        <span style={{ 
                            background: services.filter(s => s.status === 'requested').length > 0 ? '#fef3c7' : '#d1fae5',
                            color: services.filter(s => s.status === 'requested').length > 0 ? '#92400e' : '#065f46',
                            padding: '6px 14px',
                            borderRadius: '20px',
                            fontWeight: '600'
                        }}>
                            {services.filter(s => s.status === 'requested').length} pending
                        </span>
                    </div>
                    
                    {services.filter(s => s.status === 'requested').length === 0 ? (
                        <div className="empty-state">
                            <p>✅ No pending service requests</p>
                        </div>
                    ) : (
                        <div className="service-cards">
                            {services.filter(s => s.status === 'requested').map(s => {
                                const vehicle = vehicles.find(v => v.id === s.vehicle_id);
                                const owner = vehicle ? users.find(u => u.id === vehicle.owner_id) : null;
                                return (
                                    <div key={s.id} className="service-card" style={{ borderLeftColor: '#8b5cf6' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '8px' }}>
                                            <div>
                                                <h3>📝 {s.service_type}</h3>
                                                <p>🚗 <strong>{vehicle ? `${vehicle.make} ${vehicle.model}` : 'Unknown'}</strong> ({vehicle?.license_plate})</p>
                                                <p>👤 Requested by: <strong>{owner?.email || 'Unknown'}</strong></p>
                                                <p>📅 Preferred Date: {new Date(s.scheduled_date).toLocaleString()}</p>
                                                {s.notes && <p style={{ fontStyle: 'italic', marginTop: '8px', padding: '8px', background: '#f3f4f6', borderRadius: '6px' }}>💬 "{s.notes}"</p>}
                                            </div>
                                            <span className="status-badge" style={{ background: '#ede9fe', color: '#7c3aed' }}>
                                                Awaiting Approval
                                            </span>
                                        </div>
                                        
                                        <div style={{ marginTop: '16px', padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '13px' }}>
                                                🔧 Assign Technician:
                                            </label>
                                            <select 
                                                id={`tech-${s.id}`}
                                                defaultValue=""
                                                style={{ 
                                                    width: '100%', 
                                                    padding: '8px 12px', 
                                                    borderRadius: '6px', 
                                                    border: '1px solid #d1d5db',
                                                    marginBottom: '12px'
                                                }}
                                            >
                                                <option value="">Select Technician (Optional)</option>
                                                {users.filter(u => u.role === 'technician').map(u => (
                                                    <option key={u.id} value={u.id}>{u.email}</option>
                                                ))}
                                            </select>
                                            
                                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                <button 
                                                    onClick={() => {
                                                        const techId = document.getElementById(`tech-${s.id}`).value;
                                                        handleApproveService(s.id, true, techId || null);
                                                    }}
                                                    className="btn btn-success"
                                                    style={{ flex: 1 }}
                                                >
                                                    ✅ Approve
                                                </button>
                                                <button 
                                                    onClick={() => {
                                                        const reason = prompt('Enter rejection reason (optional):');
                                                        handleApproveService(s.id, false, null, reason || '');
                                                    }}
                                                    className="btn"
                                                    style={{ flex: 1, background: '#fee2e2', color: '#dc2626' }}
                                                >
                                                    ❌ Reject
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            )}

            {/* Overview Tab */}
            {activeTab === 'overview' && (
                <section className="charts-section">
                    <div className="chart-card">
                        <h3>Service Status Distribution</h3>
                        <ResponsiveContainer width="100%" height={180}>
                            <PieChart>
                                <Pie 
                                    data={pieData} 
                                    dataKey="value" 
                                    nameKey="name" 
                                    cx="50%" 
                                    cy="50%" 
                                    outerRadius={70}
                                    innerRadius={45}
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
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
                    <div className="chart-card">
                        <h3>Service Frequency by Type</h3>
                        <ResponsiveContainer width="100%" height={180}>
                            <BarChart data={serviceTypeData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 11 }} />
                                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} />
                                <Tooltip 
                                    contentStyle={{ 
                                        borderRadius: '12px', 
                                        border: 'none', 
                                        boxShadow: '0 10px 25px rgba(0,0,0,0.1)' 
                                    }} 
                                />
                                <Bar 
                                    dataKey="count" 
                                    fill="url(#colorGradient)" 
                                    radius={[8, 8, 0, 0]}
                                />
                                <defs>
                                    <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#667eea" />
                                        <stop offset="100%" stopColor="#764ba2" />
                                    </linearGradient>
                                </defs>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </section>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
                <section className="card card-full">
                    <div className="card-header">
                        <h2>👥 User Management</h2>
                        <button onClick={() => setShowUserForm(!showUserForm)} className="btn btn-primary">
                            {showUserForm ? '✕ Cancel' : '+ Add User'}
                        </button>
                    </div>
                    {showUserForm && (
                        <form onSubmit={handleCreateUser} className="form">
                            <input 
                                type="email" 
                                placeholder="📧 Email address" 
                                value={newUser.email} 
                                onChange={e => setNewUser({ ...newUser, email: e.target.value })} 
                                required 
                            />
                            <input 
                                type="password" 
                                placeholder="🔒 Password" 
                                value={newUser.password} 
                                onChange={e => setNewUser({ ...newUser, password: e.target.value })} 
                                required 
                            />
                            <select value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })}>
                                <option value="user">👤 User</option>
                                <option value="technician">🔧 Technician</option>
                                <option value="admin">👑 Admin</option>
                            </select>
                            <button type="submit" className="btn btn-success">✓ Create User</button>
                        </form>
                    )}
                    <div style={{ overflowX: 'auto' }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(u => (
                                    <tr key={u.id}>
                                        <td>#{u.id}</td>
                                        <td style={{ fontWeight: 500 }}>{u.email}</td>
                                        <td><span className={`role-${u.role}`}>{u.role}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {/* Vehicles Tab */}
            {activeTab === 'vehicles' && (
                <section className="card card-full">
                    <div className="card-header">
                        <h2>🚗 Vehicle Management</h2>
                        <button onClick={() => setShowVehicleForm(!showVehicleForm)} className="btn btn-primary">
                            {showVehicleForm ? '✕ Cancel' : '+ Add Vehicle'}
                        </button>
                    </div>
                    {showVehicleForm && (
                        <form onSubmit={handleCreateVehicle} className="form form-inline">
                            <input placeholder="Make (e.g., Toyota)" value={newVehicle.make} onChange={e => setNewVehicle({ ...newVehicle, make: e.target.value })} required />
                            <input placeholder="Model (e.g., Camry)" value={newVehicle.model} onChange={e => setNewVehicle({ ...newVehicle, model: e.target.value })} required />
                            <input type="number" placeholder="Year" value={newVehicle.year} onChange={e => setNewVehicle({ ...newVehicle, year: parseInt(e.target.value) })} required style={{ maxWidth: '120px' }} />
                            <input placeholder="License Plate" value={newVehicle.license_plate} onChange={e => setNewVehicle({ ...newVehicle, license_plate: e.target.value })} required />
                            <select value={newVehicle.owner_id} onChange={e => setNewVehicle({ ...newVehicle, owner_id: e.target.value })} required>
                                <option value="">Select Owner</option>
                                {users.filter(u => u.role === 'user').map(u => <option key={u.id} value={u.id}>{u.email}</option>)}
                            </select>
                            <button type="submit" className="btn btn-success">✓ Create</button>
                        </form>
                    )}
                    <div style={{ overflowX: 'auto' }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Vehicle</th>
                                    <th>Year</th>
                                    <th>License Plate</th>
                                    <th>Owner</th>
                                </tr>
                            </thead>
                            <tbody>
                                {vehicles.map(v => (
                                    <tr key={v.id}>
                                        <td>#{v.id}</td>
                                        <td style={{ fontWeight: 600 }}>{v.make} {v.model}</td>
                                        <td>{v.year}</td>
                                        <td><code style={{ background: '#f3f4f6', padding: '4px 8px', borderRadius: '6px' }}>{v.license_plate}</code></td>
                                        <td>{users.find(u => u.id === v.owner_id)?.email || 'N/A'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {/* Services Tab */}
            {activeTab === 'services' && (
                <section className="card card-full">
                    <div className="card-header">
                        <h2>🔧 Service Management</h2>
                        <button onClick={() => setShowServiceForm(!showServiceForm)} className="btn btn-primary">
                            {showServiceForm ? '✕ Cancel' : '+ Schedule Service'}
                        </button>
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
                                <option value="">Assign Technician</option>
                                {users.filter(u => u.role === 'technician').map(u => <option key={u.id} value={u.id}>{u.email}</option>)}
                            </select>
                            <button type="submit" className="btn btn-success">✓ Create</button>
                        </form>
                    )}
                    <div style={{ overflowX: 'auto' }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Service</th>
                                    <th>Vehicle</th>
                                    <th>Scheduled</th>
                                    <th>Technician</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {services.map(s => (
                                    <tr key={s.id}>
                                        <td>#{s.id}</td>
                                        <td style={{ fontWeight: 500 }}>{s.service_type}</td>
                                        <td>{vehicles.find(v => v.id === s.vehicle_id)?.license_plate || 'N/A'}</td>
                                        <td>{new Date(s.scheduled_date).toLocaleString()}</td>
                                        <td>{users.find(u => u.id === s.technician_id)?.email || <span style={{ color: '#9ca3af' }}>Unassigned</span>}</td>
                                        <td><span className={`status-badge status-${s.status}`}>{s.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}
        </div>
    );
};

export default AdminDashboard;

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/Dashboard.css';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        const success = await login(email, password);
        setLoading(false);
        if (success) {
             navigate('/dashboard');
        } else {
            setError('Invalid credentials');
        }
    };

    return (
        <div style={{ 
            minHeight: '100vh', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}>
            <div style={{ 
                background: 'white', 
                padding: '40px', 
                borderRadius: '12px', 
                boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                width: '100%',
                maxWidth: '400px'
            }}>
                <h1 style={{ textAlign: 'center', marginBottom: '10px', color: '#1f2937' }}>Fleet Maintenance</h1>
                <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: '30px' }}>Sign in to your account</p>
                
                {error && <div className="error-banner" style={{ marginBottom: '20px' }}>{error}</div>}
                
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#374151' }}>Email</label>
                        <input 
                            type="email" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                            required 
                            style={{ 
                                width: '100%', 
                                padding: '12px', 
                                border: '1px solid #d1d5db', 
                                borderRadius: '8px',
                                fontSize: '16px'
                            }}
                            placeholder="admin@fleet.com"
                        />
                    </div>
                    <div style={{ marginBottom: '25px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#374151' }}>Password</label>
                        <input 
                            type="password" 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} 
                            required 
                            style={{ 
                                width: '100%', 
                                padding: '12px', 
                                border: '1px solid #d1d5db', 
                                borderRadius: '8px',
                                fontSize: '16px'
                            }}
                            placeholder="••••••••"
                        />
                    </div>
                    <button 
                        type="submit" 
                        disabled={loading}
                        style={{ 
                            width: '100%', 
                            padding: '14px', 
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '16px',
                            fontWeight: '600',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            opacity: loading ? 0.7 : 1
                        }}
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>
                
                <div style={{ marginTop: '30px', padding: '15px', background: '#f9fafb', borderRadius: '8px' }}>
                    <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '10px' }}><strong>Demo Credentials:</strong></p>
                    <p style={{ fontSize: '13px', color: '#6b7280', margin: '5px 0' }}>Admin: admin@fleet.com / admin123</p>
                    <p style={{ fontSize: '13px', color: '#6b7280', margin: '5px 0' }}>Tech: tech@fleet.com / tech123</p>
                    <p style={{ fontSize: '13px', color: '#6b7280', margin: '5px 0' }}>User: user@fleet.com / user123</p>
                </div>
            </div>
        </div>
    );
};

export default Login;

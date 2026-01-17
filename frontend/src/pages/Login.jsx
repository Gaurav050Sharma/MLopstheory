import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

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
            setError('Invalid credentials. Please try again.');
        }
    };

    const styles = {
        container: {
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
            backgroundSize: '400% 400%',
            animation: 'gradientBG 15s ease infinite',
            padding: '20px',
            position: 'relative',
            overflow: 'hidden',
        },
        floatingShapes: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            overflow: 'hidden',
            pointerEvents: 'none',
        },
        card: {
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            padding: '50px 40px',
            borderRadius: '24px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1)',
            width: '100%',
            maxWidth: '420px',
            position: 'relative',
            zIndex: 1,
            animation: 'slideUp 0.6s ease-out',
        },
        logoContainer: {
            textAlign: 'center',
            marginBottom: '35px',
        },
        logoIcon: {
            fontSize: '3.5rem',
            marginBottom: '15px',
            display: 'block',
            animation: 'float 3s ease-in-out infinite',
        },
        title: {
            fontSize: '2rem',
            fontWeight: '700',
            color: '#1f2937',
            marginBottom: '8px',
            letterSpacing: '-0.5px',
        },
        subtitle: {
            color: '#6b7280',
            fontSize: '1rem',
        },
        errorBox: {
            background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
            color: '#991b1b',
            padding: '14px 18px',
            borderRadius: '12px',
            marginBottom: '24px',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            animation: 'shake 0.5s ease-in-out',
            border: '1px solid #fca5a5',
        },
        formGroup: {
            marginBottom: '24px',
        },
        label: {
            display: 'block',
            marginBottom: '10px',
            fontWeight: '600',
            color: '#374151',
            fontSize: '14px',
        },
        inputWrapper: {
            position: 'relative',
        },
        input: {
            width: '100%',
            padding: '16px 20px',
            paddingLeft: '50px',
            border: '2px solid #e5e7eb',
            borderRadius: '12px',
            fontSize: '16px',
            transition: 'all 0.3s ease',
            outline: 'none',
            background: '#f9fafb',
        },
        inputIcon: {
            position: 'absolute',
            left: '18px',
            top: '50%',
            transform: 'translateY(-50%)',
            fontSize: '18px',
            opacity: '0.5',
        },
        button: {
            width: '100%',
            padding: '16px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '700',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 10px 25px -5px rgba(102, 126, 234, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            marginTop: '10px',
        },
        credentialsBox: {
            marginTop: '30px',
            padding: '20px',
            background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
            borderRadius: '16px',
            border: '1px solid #e5e7eb',
        },
        credentialsTitle: {
            fontSize: '13px',
            fontWeight: '700',
            color: '#374151',
            marginBottom: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
        },
        credentialItem: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 14px',
            background: 'white',
            borderRadius: '10px',
            marginBottom: '8px',
            fontSize: '13px',
            color: '#4b5563',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            border: '1px solid transparent',
        },
        roleBadge: {
            padding: '4px 10px',
            borderRadius: '20px',
            fontSize: '11px',
            fontWeight: '600',
        },
    };

    const credentials = [
        { role: 'Admin', email: 'admin@fleet.com', pass: 'admin123', color: '#fee2e2', textColor: '#dc2626' },
        { role: 'Tech', email: 'tech@fleet.com', pass: 'tech123', color: '#dbeafe', textColor: '#2563eb' },
        { role: 'User', email: 'user@fleet.com', pass: 'user123', color: '#d1fae5', textColor: '#059669' },
    ];

    const fillCredentials = (email, pass) => {
        setEmail(email);
        setPassword(pass);
    };

    return (
        <>
            <style>{`
                @keyframes gradientBG {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(30px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-10px); }
                }
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px); }
                    75% { transform: translateX(5px); }
                }
                @keyframes floatBubble {
                    0% { transform: translateY(100vh) rotate(0deg); opacity: 1; }
                    100% { transform: translateY(-100vh) rotate(720deg); opacity: 0; }
                }
                .login-input:focus {
                    border-color: #667eea !important;
                    background: white !important;
                    box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1) !important;
                }
                .login-btn:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 15px 30px -5px rgba(102, 126, 234, 0.6) !important;
                }
                .login-btn:active:not(:disabled) {
                    transform: translateY(0);
                }
                .credential-item:hover {
                    border-color: #667eea !important;
                    transform: scale(1.02);
                }
                .bubble {
                    position: absolute;
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 50%;
                    animation: floatBubble linear infinite;
                }
            `}</style>
            
            <div style={styles.container}>
                {/* Floating background shapes */}
                <div style={styles.floatingShapes}>
                    {[...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            className="bubble"
                            style={{
                                left: `${Math.random() * 100}%`,
                                width: `${Math.random() * 80 + 40}px`,
                                height: `${Math.random() * 80 + 40}px`,
                                animationDuration: `${Math.random() * 10 + 10}s`,
                                animationDelay: `${Math.random() * 5}s`,
                            }}
                        />
                    ))}
                </div>

                <div style={styles.card}>
                    <div style={styles.logoContainer}>
                        <span style={styles.logoIcon}>🚛</span>
                        <h1 style={styles.title}>Fleet Maintenance</h1>
                        <p style={styles.subtitle}>Sign in to manage your fleet</p>
                    </div>

                    {error && (
                        <div style={styles.errorBox}>
                            <span>⚠️</span>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Email Address</label>
                            <div style={styles.inputWrapper}>
                                <span style={styles.inputIcon}>📧</span>
                                <input
                                    type="email"
                                    className="login-input"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    style={styles.input}
                                    placeholder="Enter your email"
                                />
                            </div>
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Password</label>
                            <div style={styles.inputWrapper}>
                                <span style={styles.inputIcon}>🔒</span>
                                <input
                                    type="password"
                                    className="login-input"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    style={styles.input}
                                    placeholder="Enter your password"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="login-btn"
                            disabled={loading}
                            style={{
                                ...styles.button,
                                opacity: loading ? 0.7 : 1,
                                cursor: loading ? 'not-allowed' : 'pointer',
                            }}
                        >
                            {loading ? (
                                <>
                                    <span style={{ 
                                        width: '20px', 
                                        height: '20px', 
                                        border: '2px solid rgba(255,255,255,0.3)',
                                        borderTopColor: 'white',
                                        borderRadius: '50%',
                                        animation: 'spin 1s linear infinite'
                                    }}></span>
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <span>→</span>
                                </>
                            )}
                        </button>
                    </form>

                    <div style={styles.credentialsBox}>
                        <p style={styles.credentialsTitle}>
                            <span>🔑</span>
                            Quick Login (Demo)
                        </p>
                        {credentials.map((cred, idx) => (
                            <div
                                key={idx}
                                className="credential-item"
                                style={styles.credentialItem}
                                onClick={() => fillCredentials(cred.email, cred.pass)}
                            >
                                <span>{cred.email}</span>
                                <span style={{ 
                                    ...styles.roleBadge, 
                                    background: cred.color,
                                    color: cred.textColor 
                                }}>
                                    {cred.role}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
};

export default Login;

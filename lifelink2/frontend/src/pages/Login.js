import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm]       = useState({ phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setError('');
    if (!form.phone.trim()) return setError('Phone number is required.');
    if (!form.password)     return setError('Password is required.');
    setLoading(true);
    try {
      const user = await login({ phone: form.phone.trim(), password: form.password });
      toast.success(`Welcome back, ${user.name}! 🎉`);
      if (user.role === 'hospital') navigate('/hospital');
      else navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page" style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 20px' }}>
      <div className="card" style={{ width:'100%', maxWidth:420 }}>
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ fontSize:48, marginBottom:8 }}>🩸</div>
          <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:30 }}>Welcome Back</h2>
          <p style={{ color:'#6b7280', marginTop:4 }}>Sign in to your LifeLink account</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={submit} noValidate>
          <div className="form-group">
            <label htmlFor="phone">Phone Number</label>
            <input
              id="phone" name="phone" type="tel"
              value={form.phone} onChange={handle}
              placeholder="+91 9876543210"
              autoComplete="tel"
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password" name="password" type="password"
              value={form.password} onChange={handle}
              placeholder="Your password"
              autoComplete="current-password"
            />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary btn-full" style={{ marginTop:8 }}>
            {loading ? 'Signing In…' : 'Sign In →'}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:22, color:'#6b7280', fontSize:14 }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color:'#C0392B', fontWeight:700 }}>Register free</Link>
        </p>
      </div>
    </div>
  );
}

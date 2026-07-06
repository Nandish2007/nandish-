import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name:'', email:'', phone:'', password:'', confirmPassword:'',
    role:'donor', age:'', gender:'', bloodGroup:'',
  });

  const handle = e => {
    setError('');
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async e => {
    e.preventDefault();
    setError('');

    // Client-side validation
    if (!form.name.trim())            return setError('Full name is required.');
    if (!form.phone.trim())           return setError('Phone number is required.');
    if (form.phone.trim().length < 10) return setError('Enter a valid phone number.');
    if (!form.password)               return setError('Password is required.');
    if (form.password.length < 6)     return setError('Password must be at least 6 characters.');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');

    // Build payload — send null for empty optional fields
    const payload = {
      name:       form.name.trim(),
      phone:      form.phone.trim(),
      password:   form.password,
      role:       form.role,
      email:      form.email.trim() || null,
      bloodGroup: form.bloodGroup   || null,
      gender:     form.gender       || null,
      age:        form.age          ? Number(form.age) : null,
    };

    setLoading(true);
    try {
      const user = await register(payload);
      toast.success(`Welcome to LifeLink, ${user.name}! 🎉`);
      if (user.role === 'hospital') navigate('/hospital');
      else navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page" style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'36px 20px' }}>
      <div className="card" style={{ width:'100%', maxWidth:520 }}>
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ fontSize:48, marginBottom:8 }}>🩸</div>
          <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:30 }}>Create Account</h2>
          <p style={{ color:'#6b7280', marginTop:4 }}>Join the LifeLink community today</p>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <form onSubmit={submit} noValidate>

          {/* Role selector */}
          <div className="form-group">
            <label>I am registering as *</label>
            <div style={{ display:'flex', gap:10 }}>
              {[['donor','🩸 Donor'],['recipient','🏥 Recipient'],['hospital','🏨 Hospital']].map(([val,label]) => (
                <button type="button" key={val}
                  onClick={() => setForm({ ...form, role:val })}
                  style={{
                    flex:1, padding:'11px 6px', borderRadius:8, fontSize:13, fontWeight:600,
                    cursor:'pointer', border:'2px solid',
                    borderColor: form.role === val ? '#C0392B' : '#e5e7eb',
                    background:  form.role === val ? '#fdecea' : '#fff',
                    color:       form.role === val ? '#C0392B' : '#374151',
                    transition:'all 0.15s',
                  }}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <input id="name" name="name" value={form.name} onChange={handle}
              placeholder="Arjun Sharma" autoComplete="name" />
          </div>

          {/* Phone + Email */}
          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="phone">Phone Number *</label>
              <input id="phone" name="phone" type="tel" value={form.phone} onChange={handle}
                placeholder="+91 9876543210" autoComplete="tel" />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email <span style={{ color:'#9ca3af', fontWeight:400 }}>(optional)</span></label>
              <input id="email" name="email" type="email" value={form.email} onChange={handle}
                placeholder="you@example.com" autoComplete="email" />
            </div>
          </div>

          {/* Password */}
          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="password">Password *</label>
              <input id="password" name="password" type="password" value={form.password} onChange={handle}
                placeholder="Min 6 characters" autoComplete="new-password" />
            </div>
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password *</label>
              <input id="confirmPassword" name="confirmPassword" type="password"
                value={form.confirmPassword} onChange={handle}
                placeholder="Repeat password" autoComplete="new-password" />
            </div>
          </div>

          {/* Donor-specific */}
          {(form.role === 'donor' || form.role === 'recipient') && (
            <div className="grid-2">
              <div className="form-group">
                <label htmlFor="bloodGroup">Blood Group</label>
                <select id="bloodGroup" name="bloodGroup" value={form.bloodGroup} onChange={handle}>
                  <option value="">Select…</option>
                  {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="age">Age</label>
                <input id="age" name="age" type="number" min="18" max="65"
                  value={form.age} onChange={handle} placeholder="25" />
              </div>
            </div>
          )}

          {/* Gender */}
          <div className="form-group">
            <label htmlFor="gender">Gender</label>
            <select id="gender" name="gender" value={form.gender} onChange={handle}>
              <option value="">Select…</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary btn-full" style={{ marginTop:8 }}>
            {loading ? 'Creating Account…' : 'Create Account →'}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:22, color:'#6b7280', fontSize:14 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color:'#C0392B', fontWeight:700 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}

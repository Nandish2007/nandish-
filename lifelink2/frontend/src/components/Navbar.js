import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); setOpen(false); };

  const links = user
    ? [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/donors',    label: 'Find Donors' },
        { to: '/request',   label: '🚨 Emergency' },
        ...(user.role === 'donor'    ? [{ to: '/history',  label: 'My History' }] : []),
        ...(user.role === 'hospital' ? [{ to: '/hospital', label: 'Hospital' }] : []),
        { to: '/awareness', label: 'Awareness' },
        { to: '/profile',   label: '👤 Profile' },
      ]
    : [
        { to: '/',          label: 'Home' },
        { to: '/awareness', label: 'Awareness' },
      ];

  const isActive = (to) => pathname === to;

  return (
    <nav style={{
      background: '#fff', borderBottom: '1.5px solid #e5e7eb',
      position: 'sticky', top: 0, zIndex: 200,
    }}>
      <div style={{
        maxWidth: 1100, margin: '0 auto', padding: '0 20px',
        height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        {/* Logo */}
        <Link to="/" style={{
          fontFamily: "'DM Serif Display', serif", fontSize: 24,
          color: '#C0392B', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8,
        }}>
          🩸 LifeLink
        </Link>

        {/* Desktop links */}
        <ul style={{ display: 'flex', alignItems: 'center', gap: 20, listStyle: 'none',
          '@media(max-width:768px)': { display: 'none' } }}>
          {links.map(l => (
            <li key={l.to}>
              <Link to={l.to} style={{
                color: isActive(l.to) ? '#C0392B' : '#374151',
                fontWeight: isActive(l.to) ? 700 : 400,
                fontSize: 14, textDecoration: 'none',
              }}>
                {l.label}
              </Link>
            </li>
          ))}
          {user ? (
            <li>
              <button onClick={handleLogout} className="btn btn-outline"
                style={{ padding: '7px 16px', fontSize: 13 }}>
                Logout
              </button>
            </li>
          ) : (
            <>
              <li><Link to="/login" style={{ color:'#374151', fontSize:14, fontWeight:500 }}>Login</Link></li>
              <li>
                <button className="btn btn-primary" style={{ padding:'8px 18px', fontSize:13 }}
                  onClick={() => navigate('/register')}>
                  Register
                </button>
              </li>
            </>
          )}
        </ul>

        {/* Mobile hamburger */}
        <button onClick={() => setOpen(!open)}
          style={{ display: 'none', background: 'none', border: 'none', fontSize: 24,
            '@media(max-width:768px)': { display: 'block' } }}>
          {open ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div style={{
          background: '#fff', borderTop: '1px solid #e5e7eb',
          padding: '12px 20px 20px',
        }}>
          {links.map(l => (
            <div key={l.to} style={{ padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
              <Link to={l.to} onClick={() => setOpen(false)}
                style={{ color: isActive(l.to) ? '#C0392B' : '#374151', fontWeight: isActive(l.to) ? 700 : 400 }}>
                {l.label}
              </Link>
            </div>
          ))}
          {user
            ? <button onClick={handleLogout} className="btn btn-outline btn-full" style={{ marginTop: 12 }}>Logout</button>
            : <div style={{ display:'flex', gap:10, marginTop:12 }}>
                <button className="btn btn-outline btn-full" onClick={() => { navigate('/login'); setOpen(false); }}>Login</button>
                <button className="btn btn-primary btn-full" onClick={() => { navigate('/register'); setOpen(false); }}>Register</button>
              </div>
          }
        </div>
      )}
    </nav>
  );
}

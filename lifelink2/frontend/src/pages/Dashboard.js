import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import RequestCard from '../components/RequestCard';
import { toast } from 'react-toastify';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests,  setRequests]  = useState([]);
  const [donor,     setDonor]     = useState(null);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const reqRes = await api.get('/requests?status=open');
        setRequests(reqRes.data.requests || []);
        if (user.role === 'donor') {
          try {
            const dRes = await api.get(`/donors/${user._id}`);
            setDonor(dRes.data.donor);
          } catch { /* donor profile may not exist yet */ }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const toggleAvailability = async () => {
    try {
      const res = await api.put('/donors/availability');
      setDonor(prev => ({ ...prev, isAvailable: res.data.isAvailable }));
      toast.success(res.data.message);
    } catch (e) {
      toast.error('Failed to update availability.');
    }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="page container">

      {/* Welcome banner */}
      <div style={{
        background:'linear-gradient(135deg,#C0392B,#7B241C)',
        borderRadius:16, padding:'32px 28px', color:'#fff',
        display:'flex', alignItems:'center', justifyContent:'space-between',
        flexWrap:'wrap', gap:16, marginBottom:32,
      }}>
        <div>
          <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:28, marginBottom:4 }}>
            Welcome back, {user.name} 👋
          </h2>
          <p style={{ opacity:0.85, fontSize:15 }}>
            Role: <strong style={{ textTransform:'capitalize' }}>{user.role}</strong>
            {user.bloodGroup && <span> · Blood: <strong>{user.bloodGroup}</strong></span>}
          </p>
        </div>
        <button onClick={() => navigate('/request')}
          style={{ background:'#fff', color:'#C0392B', border:'none', padding:'12px 22px', borderRadius:10, fontWeight:700, cursor:'pointer', fontSize:14 }}>
          🚨 Emergency Request
        </button>
      </div>

      {/* Donor status card */}
      {user.role === 'donor' && donor && (
        <div className="card" style={{ marginBottom:28 }}>
          <h3 style={{ fontFamily:"'DM Serif Display',serif", fontSize:22, marginBottom:18 }}>Your Donor Profile</h3>
          <div style={{ display:'flex', flexWrap:'wrap', gap:20, alignItems:'center' }}>
            <div style={{ textAlign:'center' }}>
              <div style={{ width:70, height:70, borderRadius:'50%', background:'#C0392B', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:22, margin:'0 auto 6px' }}>
                {donor.bloodGroup || '?'}
              </div>
              <div style={{ fontSize:12, color:'#6b7280' }}>Blood Group</div>
            </div>
            <div style={{ display:'flex', gap:28, flexWrap:'wrap', flex:1 }}>
              <Stat icon="💉" label="Total Donations" value={donor.totalDonations || 0} />
              <Stat icon={donor.isAvailable ? '🟢' : '🔴'} label="Status" value={donor.isAvailable ? 'Available' : 'Unavailable'} />
              <Stat icon="✅" label="Eligibility" value={donor.isEligibleForBlood ? 'Eligible now' : 'Wait 90 days'} />
            </div>
            <button onClick={toggleAvailability} style={{
              padding:'10px 20px', borderRadius:8, fontWeight:600, cursor:'pointer',
              background: donor.isAvailable ? '#fee2e2' : '#e6f4ea',
              color:      donor.isAvailable ? '#C0392B' : '#27AE60',
              border:'2px solid currentColor', fontSize:14,
            }}>
              {donor.isAvailable ? 'Go Unavailable' : 'Go Available'}
            </button>
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid-3" style={{ marginBottom:32 }}>
        {[
          { icon:'🔍', label:'Find Donors',      to:'/donors',    bg:'#EBF5FB' },
          { icon:'🚨', label:'Emergency Request', to:'/request',   bg:'#FDEDEC' },
          { icon:'📰', label:'Awareness Hub',     to:'/awareness', bg:'#E9F7EF' },
        ].map(a => (
          <Link key={a.to} to={a.to} style={{ textDecoration:'none' }}>
            <div style={{
              background:a.bg, borderRadius:14, padding:'28px 18px',
              textAlign:'center', cursor:'pointer',
              boxShadow:'0 2px 8px rgba(0,0,0,0.06)',
              transition:'transform 0.2s, box-shadow 0.2s',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 8px 20px rgba(0,0,0,0.1)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 2px 8px rgba(0,0,0,0.06)'; }}
            >
              <div style={{ fontSize:38, marginBottom:10 }}>{a.icon}</div>
              <div style={{ fontWeight:700, fontSize:15 }}>{a.label}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Live requests */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
        <h3 style={{ fontFamily:"'DM Serif Display',serif", fontSize:26 }}>Open Requests</h3>
        <Link to="/donors" style={{ color:'#C0392B', fontWeight:600, fontSize:14 }}>View all donors →</Link>
      </div>

      {requests.length === 0
        ? <div className="empty-state"><div className="icon">🎉</div><p>No open requests right now.</p></div>
        : <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {requests.slice(0,5).map(r => (
              <RequestCard key={r._id} request={r}
                showRespond={user.role === 'donor'}
                onRespond={id => setRequests(p => p.filter(r => r._id !== id))}
              />
            ))}
          </div>
      }
    </div>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div>
      <div style={{ fontSize:12, color:'#6b7280', marginBottom:2 }}>{icon} {label}</div>
      <div style={{ fontWeight:700, fontSize:16 }}>{value}</div>
    </div>
  );
}

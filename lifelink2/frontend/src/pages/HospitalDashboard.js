import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import RequestCard from '../components/RequestCard';
import { toast } from 'react-toastify';

const BG_LIST = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const DEFAULT_INV = BG_LIST.map(bg => ({ bloodGroup:bg, units:0 }));

export default function HospitalDashboard() {
  const [stats,     setStats]     = useState({ openRequests:0, inProgressRequests:0, fulfilledRequests:0 });
  const [inventory, setInventory] = useState(DEFAULT_INV);
  const [requests,  setRequests]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [tab,       setTab]       = useState('overview');
  const [saving,    setSaving]    = useState(false);

  useEffect(() => {
    api.get('/hospitals/dashboard')
      .then(res => {
        setStats(res.data.stats || {});
        const inv = res.data.inventory;
        setInventory(inv?.length ? inv : DEFAULT_INV);
        setRequests(res.data.recentRequests || []);
      })
      .catch(() => toast.error('Could not load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  const saveInventory = async () => {
    setSaving(true);
    try {
      await api.put('/hospitals/inventory', { inventory });
      toast.success('Blood inventory updated!');
    } catch { toast.error('Update failed.'); }
    finally { setSaving(false); }
  };

  const updateUnits = (bg, val) =>
    setInventory(p => p.map(i => i.bloodGroup === bg ? { ...i, units: Math.max(0, parseInt(val)||0) } : i));

  if (loading) return <div className="spinner" />;

  return (
    <div className="page container">
      <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:32, marginBottom:28 }}>🏥 Hospital Dashboard</h2>

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom:32 }}>
        {[
          { label:'Open Requests',      value:stats.openRequests      ||0, color:'#E74C3C', icon:'🔓' },
          { label:'In Progress',        value:stats.inProgressRequests||0, color:'#F39C12', icon:'⏳' },
          { label:'Fulfilled',          value:stats.fulfilledRequests  ||0, color:'#27AE60', icon:'✅' },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign:'center' }}>
            <div style={{ fontSize:34, marginBottom:4 }}>{s.icon}</div>
            <div style={{ fontFamily:"'DM Serif Display',serif", fontSize:40, color:s.color }}>{s.value}</div>
            <div style={{ color:'#6b7280', fontSize:14, marginTop:2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:0, marginBottom:24, borderBottom:'2px solid #e5e7eb' }}>
        {['overview','inventory','requests'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:'11px 22px', border:'none', cursor:'pointer', background:'none',
            fontWeight: tab===t ? 700 : 500, fontSize:14,
            color: tab===t ? '#C0392B' : '#6b7280',
            borderBottom: tab===t ? '2px solid #C0392B' : '2px solid transparent',
            marginBottom:'-2px', textTransform:'capitalize',
          }}>
            {t === 'overview' ? '📊 Overview' : t === 'inventory' ? '🩸 Inventory' : '📋 Requests'}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="card">
          <h3 style={{ fontFamily:"'DM Serif Display',serif", fontSize:22, marginBottom:20 }}>Blood Availability</h3>
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {inventory.map(item => {
              const pct   = Math.min((item.units / 20) * 100, 100);
              const color = item.units === 0 ? '#E74C3C' : item.units < 5 ? '#F39C12' : '#27AE60';
              return (
                <div key={item.bloodGroup} style={{ display:'flex', alignItems:'center', gap:14 }}>
                  <div style={{ width:38, fontWeight:700, fontSize:13, color }}>{item.bloodGroup}</div>
                  <div style={{ flex:1, height:16, background:'#f3f4f6', borderRadius:99, overflow:'hidden' }}>
                    <div style={{ width:`${pct}%`, height:'100%', background:color, borderRadius:99, transition:'width 0.6s' }} />
                  </div>
                  <div style={{ width:52, textAlign:'right', fontWeight:700, fontSize:14, color }}>
                    {item.units} u
                  </div>
                  <div style={{ width:60, fontSize:12, color:'#9ca3af' }}>
                    {item.units === 0 ? 'Empty' : item.units < 5 ? 'Low' : 'OK'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Inventory editor */}
      {tab === 'inventory' && (
        <div className="card">
          <h3 style={{ fontFamily:"'DM Serif Display',serif", fontSize:22, marginBottom:20 }}>Update Blood Inventory</h3>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:16 }}>
            {inventory.map(item => (
              <div key={item.bloodGroup} style={{ border:'1.5px solid #e5e7eb', borderRadius:12, padding:16, textAlign:'center' }}>
                <div style={{ width:52, height:52, borderRadius:'50%', background:'#C0392B', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:17, margin:'0 auto 12px' }}>
                  {item.bloodGroup}
                </div>
                <input type="number" min="0" max="999" value={item.units}
                  onChange={e => updateUnits(item.bloodGroup, e.target.value)}
                  style={{ textAlign:'center', fontWeight:700, fontSize:20, border:'1.5px solid #e5e7eb' }} />
                <div style={{ fontSize:12, color:'#6b7280', marginTop:4 }}>units available</div>
              </div>
            ))}
          </div>
          <button className="btn btn-primary" style={{ marginTop:24 }} onClick={saveInventory} disabled={saving}>
            {saving ? 'Saving…' : '💾 Save Inventory'}
          </button>
        </div>
      )}

      {/* Requests */}
      {tab === 'requests' && (
        <div>
          <h3 style={{ fontFamily:"'DM Serif Display',serif", fontSize:22, marginBottom:20 }}>Recent Requests</h3>
          {requests.length === 0
            ? <div className="empty-state"><div className="icon">📋</div><p>No requests yet.</p></div>
            : <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                {requests.map(r => <RequestCard key={r._id} request={r} />)}
              </div>
          }
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import api from '../utils/api';

export default function DonationHistory() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/donors/history')
      .then(res => setData(res.data))
      .catch(() => setData({ history:[], totalDonations:0, isEligibleForBlood:true }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" />;

  const history = data?.history || [];

  return (
    <div className="page container">
      <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:32, marginBottom:6 }}>Donation History</h2>
      <p style={{ color:'#6b7280', marginBottom:28 }}>Your complete record and donation eligibility status.</p>

      {/* Summary */}
      <div className="grid-3" style={{ marginBottom:32 }}>
        <div className="card" style={{ textAlign:'center' }}>
          <div style={{ fontSize:34 }}>💉</div>
          <div style={{ fontFamily:"'DM Serif Display',serif", fontSize:42, color:'#C0392B', margin:'6px 0' }}>{data?.totalDonations || 0}</div>
          <div style={{ color:'#6b7280', fontSize:14 }}>Total Donations</div>
        </div>
        <div className="card" style={{ textAlign:'center' }}>
          <div style={{ fontSize:34 }}>{data?.isEligibleForBlood ? '✅' : '⏳'}</div>
          <div style={{ fontFamily:"'DM Serif Display',serif", fontSize:24, margin:'6px 0',
            color: data?.isEligibleForBlood ? '#27AE60' : '#F39C12' }}>
            {data?.isEligibleForBlood ? 'Eligible' : 'Wait Period'}
          </div>
          <div style={{ color:'#6b7280', fontSize:14 }}>Blood Donation Status</div>
        </div>
        <div className="card" style={{ textAlign:'center' }}>
          <div style={{ fontSize:34 }}>🌟</div>
          <div style={{ fontFamily:"'DM Serif Display',serif", fontSize:42, color:'#8E44AD', margin:'6px 0' }}>
            {history.filter(h => h.type === 'blood').length}
          </div>
          <div style={{ color:'#6b7280', fontSize:14 }}>Blood Donations</div>
        </div>
      </div>

      {/* Timeline */}
      <div className="card">
        <h3 style={{ fontFamily:"'DM Serif Display',serif", fontSize:22, marginBottom:20 }}>Timeline</h3>
        {history.length === 0
          ? (
            <div className="empty-state">
              <div className="icon">💉</div>
              <p>No donations recorded yet.</p>
              <p style={{ fontSize:13, marginTop:6 }}>Your history appears here after your first donation is confirmed.</p>
            </div>
          )
          : (
            <div style={{ position:'relative', paddingLeft:4 }}>
              <div style={{ position:'absolute', left:20, top:8, bottom:8, width:2, background:'#e5e7eb' }} />
              {history.map((h, i) => (
                <div key={i} style={{ display:'flex', gap:18, marginBottom:22 }}>
                  <div style={{ width:40, height:40, borderRadius:'50%', background:'#C0392B', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0, zIndex:1 }}>
                    {h.type === 'blood' ? '🩸' : '🫀'}
                  </div>
                  <div style={{ flex:1, background:'#fafafa', borderRadius:10, padding:'14px 18px', border:'1px solid #e5e7eb' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                      <div>
                        <div style={{ fontWeight:700, fontSize:15, textTransform:'capitalize' }}>{h.type} Donation</div>
                        {h.hospital?.hospitalName && (
                          <div style={{ color:'#6b7280', fontSize:13, marginTop:2 }}>🏥 {h.hospital.hospitalName}</div>
                        )}
                        <div style={{ color:'#6b7280', fontSize:13 }}>Units: {h.units || 1}</div>
                      </div>
                      <div style={{ fontSize:13, color:'#9ca3af', whiteSpace:'nowrap' }}>
                        {h.donationDate ? new Date(h.donationDate).toLocaleDateString('en-IN',{ day:'numeric', month:'short', year:'numeric' }) : '—'}
                      </div>
                    </div>
                    {h.notes && <div style={{ marginTop:6, fontSize:13, color:'#374151' }}>{h.notes}</div>}
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </div>

      {/* Guidelines */}
      <div style={{ background:'#EBF5FB', borderRadius:12, padding:'18px 22px', marginTop:24, borderLeft:'4px solid #2980B9' }}>
        <div style={{ fontWeight:700, marginBottom:8 }}>ℹ️ Donation Guidelines</div>
        <div style={{ color:'#374151', fontSize:14, lineHeight:1.9 }}>
          • Whole blood: minimum <strong>90 days</strong> between donations<br />
          • Platelets: minimum <strong>14 days</strong> between donations<br />
          • Plasma: minimum <strong>28 days</strong> between donations<br />
          • Hemoglobin must be ≥ 12.5 g/dL (women) / 13.0 g/dL (men)<br />
          • Must weigh at least <strong>50 kg</strong> and be aged <strong>18–65</strong>
        </div>
      </div>
    </div>
  );
}

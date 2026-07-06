import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{ background: '#111827', color: '#9ca3af', padding: '44px 20px 24px', marginTop: 60 }}>
      <div style={{
        maxWidth: 1100, margin: '0 auto',
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 32,
      }}>
        <div>
          <div style={{ fontFamily:"'DM Serif Display',serif", color:'#C0392B', fontSize:22, marginBottom:8 }}>
            🩸 LifeLink
          </div>
          <p style={{ fontSize:14, lineHeight:1.75 }}>
            Connecting blood and organ donors with those in need. Every second counts.
          </p>
        </div>
        <div>
          <div style={{ color:'#fff', fontWeight:700, fontSize:13, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:12 }}>
            Quick Links
          </div>
          {[['/', 'Home'], ['/donors','Find Donors'], ['/request','Emergency Request'], ['/awareness','Awareness']].map(([to, label]) => (
            <div key={to} style={{ marginBottom:7 }}>
              <Link to={to} style={{ color:'#9ca3af', fontSize:14 }}>{label}</Link>
            </div>
          ))}
        </div>
        <div>
          <div style={{ color:'#fff', fontWeight:700, fontSize:13, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:12 }}>
            Emergency Helplines
          </div>
          <div style={{ fontSize:14, marginBottom:6 }}>National Blood Helpline</div>
          <div style={{ color:'#C0392B', fontSize:22, fontWeight:700, marginBottom:12 }}>1800-180-1104</div>
          <div style={{ fontSize:14 }}>Organ Donation Helpline</div>
          <div style={{ color:'#C0392B', fontSize:20, fontWeight:700 }}>1800-103-7100</div>
        </div>
      </div>
      <div style={{ textAlign:'center', marginTop:32, paddingTop:20, borderTop:'1px solid #1f2937', fontSize:13 }}>
        © {new Date().getFullYear()} LifeLink. Made with ❤️ to save lives.
      </div>
    </footer>
  );
}

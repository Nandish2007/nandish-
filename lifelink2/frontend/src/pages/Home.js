import React from 'react';
import { useNavigate } from 'react-router-dom';

const STATS  = [
  { icon:'🩸', value:'4.5M+', label:'Units Donated' },
  { icon:'👥', value:'1.2M+', label:'Registered Donors' },
  { icon:'🏥', value:'800+',  label:'Partner Hospitals' },
  { icon:'💚', value:'98%',   label:'Success Rate' },
];
const STEPS  = [
  { icon:'📝', title:'Register', desc:'Create your free account as donor, recipient, or hospital in under 2 minutes.' },
  { icon:'📍', title:'Share Location', desc:'Enable GPS so we instantly find compatible donors near you.' },
  { icon:'🔔', title:'Get Matched', desc:'Our smart system alerts nearby donors within seconds.' },
  { icon:'💉', title:'Save a Life', desc:'Connect, donate, and track your life-saving impact.' },
];
const GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

export default function Home() {
  const navigate = useNavigate();
  return (
    <div>
      {/* ── Hero ── */}
      <section style={{
        background:'linear-gradient(135deg,#C0392B 0%,#7B241C 100%)',
        color:'#fff', padding:'90px 20px 80px', textAlign:'center',
      }}>
        <div style={{ maxWidth:720, margin:'0 auto' }}>
          <div style={{ fontSize:60, marginBottom:18 }}>🩸</div>
          <h1 style={{ fontFamily:"'DM Serif Display',serif", fontSize:'clamp(34px,6vw,56px)', marginBottom:20, lineHeight:1.15 }}>
            Every Drop Counts.<br />Every Life Matters.
          </h1>
          <p style={{ fontSize:18, opacity:0.9, marginBottom:38, lineHeight:1.75 }}>
            LifeLink connects blood and organ donors with patients in need.
            Join thousands of heroes saving lives every day across India.
          </p>
          <div style={{ display:'flex', gap:16, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={() => navigate('/register')}
              style={{ background:'#fff', color:'#C0392B', padding:'14px 34px', borderRadius:10, border:'none', fontWeight:700, fontSize:16, cursor:'pointer', boxShadow:'0 4px 20px rgba(0,0,0,0.2)' }}>
              Become a Donor →
            </button>
            <button onClick={() => navigate('/request')}
              style={{ background:'rgba(255,255,255,0.12)', color:'#fff', padding:'14px 34px', borderRadius:10, border:'2px solid rgba(255,255,255,0.5)', fontWeight:700, fontSize:16, cursor:'pointer', backdropFilter:'blur(4px)' }}>
              🚨 Emergency Request
            </button>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section style={{ background:'#fff', padding:'52px 20px' }}>
        <div style={{ maxWidth:1100, margin:'0 auto', display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:24 }}>
          {STATS.map(s => (
            <div key={s.label} style={{ textAlign:'center' }}>
              <div style={{ fontSize:38, marginBottom:8 }}>{s.icon}</div>
              <div style={{ fontFamily:"'DM Serif Display',serif", fontSize:38, color:'#C0392B' }}>{s.value}</div>
              <div style={{ color:'#6b7280', fontWeight:500, marginTop:2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Blood Groups ── */}
      <section style={{ background:'#f8f9fa', padding:'64px 20px' }}>
        <div style={{ maxWidth:1100, margin:'0 auto', textAlign:'center' }}>
          <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:36, marginBottom:8 }}>Find by Blood Group</h2>
          <p style={{ color:'#6b7280', marginBottom:38 }}>Tap any blood group to instantly search nearby available donors</p>
          <div style={{ display:'flex', flexWrap:'wrap', gap:18, justifyContent:'center' }}>
            {GROUPS.map(bg => (
              <button key={bg} onClick={() => navigate(`/donors?bloodGroup=${bg}`)}
                style={{ width:84, height:84, borderRadius:'50%', background:'#C0392B', color:'#fff', border:'none', fontWeight:700, fontSize:19, cursor:'pointer', boxShadow:'0 4px 16px rgba(192,57,43,0.3)', transition:'transform 0.2s' }}
                onMouseEnter={e => e.target.style.transform='scale(1.12)'}
                onMouseLeave={e => e.target.style.transform='scale(1)'}>
                {bg}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section style={{ background:'#fff', padding:'64px 20px' }}>
        <div style={{ maxWidth:1100, margin:'0 auto', textAlign:'center' }}>
          <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:36, marginBottom:8 }}>How It Works</h2>
          <p style={{ color:'#6b7280', marginBottom:50 }}>Simple. Fast. Life-saving.</p>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))', gap:28 }}>
            {STEPS.map((s, i) => (
              <div key={i} style={{ background:'#f8f9fa', borderRadius:14, padding:'28px 20px', textAlign:'center' }}>
                <div style={{ fontSize:42, marginBottom:12 }}>{s.icon}</div>
                <div style={{ fontSize:12, fontWeight:700, color:'#C0392B', letterSpacing:'0.06em', marginBottom:4 }}>STEP {i + 1}</div>
                <h3 style={{ fontFamily:"'DM Serif Display',serif", fontSize:22, marginBottom:8 }}>{s.title}</h3>
                <p style={{ color:'#6b7280', fontSize:14, lineHeight:1.65 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ background:'#111827', color:'#fff', padding:'64px 20px', textAlign:'center' }}>
        <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:36, marginBottom:12 }}>
          Ready to Save a Life?
        </h2>
        <p style={{ color:'#9ca3af', marginBottom:32, fontSize:17 }}>
          It takes 10 minutes to register. It takes a second to save a life.
        </p>
        <div style={{ display:'flex', gap:14, justifyContent:'center', flexWrap:'wrap' }}>
          <button onClick={() => navigate('/register')}
            style={{ background:'#C0392B', color:'#fff', padding:'14px 36px', borderRadius:10, border:'none', fontWeight:700, fontSize:16, cursor:'pointer' }}>
            Join LifeLink Today →
          </button>
          <button onClick={() => navigate('/awareness')}
            style={{ background:'transparent', color:'#9ca3af', padding:'14px 36px', borderRadius:10, border:'1.5px solid #374151', fontWeight:600, fontSize:16, cursor:'pointer' }}>
            Learn More
          </button>
        </div>
      </section>
    </div>
  );
}

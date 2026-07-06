import React, { useState } from 'react';

const ARTICLES = [
  {
    id:1, cat:'Blood Donation', icon:'🩸', color:'#fdecea', border:'#C0392B',
    title:'Why Blood Donation Saves Lives',
    summary:'One unit of donated blood can save up to 3 lives. Blood cannot be manufactured — it can only come from generous donors like you.',
    points:[
      'Red blood cells last only 42 days; platelets last just 5–7 days — supply must be continuous',
      'Every 2 seconds someone in India needs blood',
      'Regular donation reduces your risk of heart disease and certain cancers',
      'You receive a free health screening (BP, hemoglobin, weight) each time you donate',
      'India needs ~15 million units per year but collects only ~11 million',
    ],
    facts:['O- is the universal donor type','AB+ is the universal plasma donor','Donation takes under 10 minutes for the actual blood draw'],
  },
  {
    id:2, cat:'Organ Donation', icon:'🫀', color:'#e8f5e9', border:'#27AE60',
    title:'Organ Donation: Myths vs Facts',
    summary:'One organ donor can save up to 8 lives and improve up to 75 more through tissue donation. Myths prevent millions from registering.',
    points:[
      'MYTH: Doctors won\'t save you if you\'re a donor. FACT: Medical teams focus entirely on saving your life.',
      'MYTH: Donation disfigures the body. FACT: It\'s a surgical procedure; the body is treated with full respect.',
      'MYTH: Old people cannot donate. FACT: There is no strict age limit — health matters more than age.',
      'MYTH: Rich patients get organs first. FACT: Matching is based on medical criteria only, not wealth.',
    ],
    facts:['2 lakh+ people need kidneys in India each year','Only ~5,000 transplants happen annually','Register online at notto.mohfw.gov.in'],
  },
  {
    id:3, cat:'Eligibility', icon:'✅', color:'#EBF5FB', border:'#2980B9',
    title:'Are You Eligible to Donate Blood?',
    summary:'Most healthy adults aged 18–65 can donate. Here are the key eligibility criteria you should know before visiting a blood bank.',
    points:[
      'Age 18–65 years (some states allow 17 with parental consent)',
      'Minimum weight of 50 kg',
      'Hemoglobin ≥ 12.5 g/dL (women) or ≥ 13.0 g/dL (men)',
      'No tattoos, piercings, or surgeries in the past 6 months',
      'No active infections, fever, or chronic illness that disqualifies you',
      'Well hydrated and had a meal within the last 4 hours',
    ],
    facts:['Whole blood donation takes 45–60 mins total','Actual blood draw is only 8–10 minutes','Your body replenishes plasma within 24 hours'],
  },
  {
    id:4, cat:'Process', icon:'🔬', color:'#fef9e7', border:'#F39C12',
    title:'What Happens to Your Blood After Donation?',
    summary:'Your donated blood goes through a rigorous safety journey before reaching a patient in need.',
    points:[
      'Step 1: Blood is tested for HIV, Hepatitis B & C, Malaria, Syphilis, and other infections',
      'Step 2: Separated into red cells, platelets, and plasma — each helps different patients',
      'Step 3: Each component is labelled, typed, and stored at precise temperatures',
      'Step 4: Blood bank matches it to a compatible patient using blood group and antibody testing',
      'Step 5: Transfused under close medical supervision',
    ],
    facts:['Your body makes ~2 million new red cells every second','Frozen plasma can be stored for 1 year','1 donation can help up to 3 different patients'],
  },
];

export default function Awareness() {
  const [expanded, setExpanded] = useState(null);
  const [filter,   setFilter]   = useState('All');
  const cats = ['All', ...Array.from(new Set(ARTICLES.map(a => a.cat)))];
  const filtered = filter === 'All' ? ARTICLES : ARTICLES.filter(a => a.cat === filter);

  return (
    <div className="page container">
      <div style={{ textAlign:'center', marginBottom:42 }}>
        <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:38, marginBottom:8 }}>Awareness Centre</h2>
        <p style={{ color:'#6b7280', fontSize:17, maxWidth:560, margin:'0 auto' }}>
          Learn about blood donation, organ donation, and how you can make a real difference.
        </p>
      </div>

      {/* Filter chips */}
      <div style={{ display:'flex', gap:10, marginBottom:34, flexWrap:'wrap', justifyContent:'center' }}>
        {cats.map(c => (
          <button key={c} onClick={() => setFilter(c)} style={{
            padding:'8px 20px', borderRadius:99, border:'2px solid',
            borderColor: filter===c ? '#C0392B' : '#e5e7eb',
            background:  filter===c ? '#fdecea' : '#fff',
            color:       filter===c ? '#C0392B' : '#374151',
            fontWeight:  filter===c ? 700 : 400,
            fontSize:14, cursor:'pointer', transition:'all 0.15s',
          }}>
            {c}
          </button>
        ))}
      </div>

      {/* Articles */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:24, alignItems:'start' }}>
        {filtered.map(a => {
          const open = expanded === a.id;
          return (
            <div key={a.id}
              onClick={() => setExpanded(open ? null : a.id)}
              style={{
                background:a.color, borderRadius:14, padding:24,
                borderLeft:`4px solid ${a.border}`, cursor:'pointer',
                boxShadow: open ? '0 6px 24px rgba(0,0,0,0.12)' : '0 2px 8px rgba(0,0,0,0.06)',
                transform: open ? 'translateY(-2px)' : 'none',
                transition:'all 0.2s',
              }}>
              <div style={{ fontSize:11, fontWeight:800, color:a.border, textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:4 }}>
                {a.cat}
              </div>
              <h3 style={{ fontFamily:"'DM Serif Display',serif", fontSize:21, marginBottom:10 }}>
                {a.icon} {a.title}
              </h3>
              <p style={{ color:'#374151', fontSize:14, lineHeight:1.7 }}>{a.summary}</p>

              {open && (
                <div style={{ marginTop:18, borderTop:`1px solid ${a.border}30`, paddingTop:16 }}>
                  <div style={{ fontWeight:700, fontSize:12, color:a.border, letterSpacing:'0.05em', marginBottom:10 }}>KEY POINTS</div>
                  {a.points.map((p,i) => (
                    <div key={i} style={{ display:'flex', gap:8, marginBottom:9, fontSize:14, lineHeight:1.6 }}>
                      <span style={{ color:a.border, flexShrink:0, marginTop:2 }}>→</span>
                      <span>{p}</span>
                    </div>
                  ))}
                  <div style={{ marginTop:16, background:'rgba(255,255,255,0.65)', borderRadius:10, padding:'12px 16px' }}>
                    <div style={{ fontWeight:700, fontSize:12, marginBottom:8 }}>📊 DID YOU KNOW?</div>
                    {a.facts.map((f,i) => <div key={i} style={{ fontSize:13, color:'#374151', marginBottom:4 }}>• {f}</div>)}
                  </div>
                </div>
              )}
              <div style={{ marginTop:12, fontSize:13, color:a.border, fontWeight:700 }}>
                {open ? '▲ Show Less' : '▼ Read More'}
              </div>
            </div>
          );
        })}
      </div>

      {/* CTA */}
      <div style={{ marginTop:52, background:'linear-gradient(135deg,#C0392B,#7B241C)', color:'#fff', borderRadius:16, padding:'36px 32px', textAlign:'center' }}>
        <div style={{ fontFamily:"'DM Serif Display',serif", fontSize:30, marginBottom:10 }}>
          Ready to Make a Difference? 🩸
        </div>
        <p style={{ opacity:0.9, marginBottom:26, fontSize:16 }}>
          Register today and be notified when someone in your area urgently needs help.
        </p>
        <a href="/register" style={{ background:'#fff', color:'#C0392B', padding:'13px 32px', borderRadius:10, fontWeight:700, fontSize:15 }}>
          Become a Donor →
        </a>
      </div>
    </div>
  );
}

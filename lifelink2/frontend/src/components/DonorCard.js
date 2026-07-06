import React from 'react';

const BG = {
  'O-':'#922B21','O+':'#C0392B','A+':'#7D3C98','A-':'#9B59B6',
  'B+':'#1A5276','B-':'#2980B9','AB+':'#1E8449','AB-':'#27AE60',
};

export default function DonorCard({ donor, onContact }) {
  const user   = donor.user   || {};
  const blood  = donor.bloodGroup || user.bloodGroup || '?';
  const organs = donor.organDonation?.organs || [];
  const city   = user.location?.city || user.city || 'Unknown';

  return (
    <div style={{
      background:'#fff', borderRadius:14, boxShadow:'0 2px 12px rgba(0,0,0,0.08)',
      padding:20, display:'flex', flexDirection:'column', gap:12,
      border:'1px solid #f3f4f6', transition:'transform 0.2s, box-shadow 0.2s',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 6px 20px rgba(0,0,0,0.12)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 2px 12px rgba(0,0,0,0.08)'; }}
    >
      <div style={{ display:'flex', alignItems:'center', gap:14 }}>
        {/* Blood group circle */}
        <div style={{
          width:54, height:54, borderRadius:'50%',
          background: BG[blood] || '#C0392B', color:'#fff',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontWeight:700, fontSize:15, flexShrink:0,
        }}>{blood}</div>

        <div style={{ flex:1 }}>
          <div style={{ fontWeight:700, fontSize:16 }}>{user.name || 'Donor'}</div>
          <div style={{ color:'#6b7280', fontSize:13 }}>📍 {city}</div>
        </div>

        <span style={{
          background: donor.isAvailable ? '#e6f4ea' : '#fee2e2',
          color:      donor.isAvailable ? '#27AE60' : '#C0392B',
          padding:'3px 10px', borderRadius:99, fontSize:12, fontWeight:700,
        }}>
          {donor.isAvailable ? '✓ Available' : '✗ Busy'}
        </span>
      </div>

      {organs.length > 0 && (
        <div style={{ fontSize:13, color:'#6b7280' }}>
          🫀 Organ donor: {organs.join(', ')}
        </div>
      )}

      <div style={{ display:'flex', gap:16, fontSize:13, color:'#6b7280' }}>
        <span>💉 {donor.totalDonations || 0} donations</span>
        {donor.isEligibleForBlood && <span style={{ color:'#27AE60', fontWeight:600 }}>✅ Eligible now</span>}
      </div>

      {donor.isAvailable && (
        <button onClick={() => onContact && onContact(donor)}
          className="btn btn-primary btn-full" style={{ marginTop:4 }}>
          📞 Contact Donor
        </button>
      )}
    </div>
  );
}

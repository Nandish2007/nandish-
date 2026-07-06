import React from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

const URG = {
  critical: { bg:'#fdecea', color:'#C0392B', label:'🔴 CRITICAL' },
  urgent:   { bg:'#fef3cd', color:'#b45309', label:'🟡 URGENT' },
  normal:   { bg:'#e6f4ea', color:'#27AE60', label:'🟢 Normal' },
};

export default function RequestCard({ request, showRespond = false, onRespond }) {
  const urg = URG[request.urgency] || URG.normal;

  const handleRespond = async () => {
    try {
      await api.put(`/requests/${request._id}/respond`);
      toast.success('Response sent! The requester has been notified.');
      onRespond && onRespond(request._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to respond.');
    }
  };

  return (
    <div style={{
      background:'#fff', borderRadius:12, padding:20,
      boxShadow:'0 2px 12px rgba(0,0,0,0.07)',
      borderLeft:`4px solid ${urg.color}`,
    }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
        <div>
          <span style={{ background:urg.bg, color:urg.color, padding:'3px 10px', borderRadius:99, fontSize:12, fontWeight:700 }}>
            {urg.label}
          </span>
          <div style={{ marginTop:8, fontWeight:700, fontSize:17 }}>
            {request.bloodGroup || request.organType || request.type} — {request.type}
          </div>
        </div>
        <div style={{ textAlign:'right', fontSize:13, color:'#6b7280' }}>
          <div>📍 {request.location?.city || 'Unknown'}</div>
          <div style={{ marginTop:2 }}>{new Date(request.createdAt).toLocaleDateString('en-IN')}</div>
        </div>
      </div>

      <div style={{ fontSize:14, color:'#374151', lineHeight:1.6, marginBottom:10 }}>
        {request.patientName && <div>👤 {request.patientName}{request.patientAge ? `, ${request.patientAge} yrs` : ''}</div>}
        {request.unitsRequired > 1 && <div>🩸 Units: {request.unitsRequired}</div>}
        {request.patientCondition && <div style={{ color:'#6b7280', marginTop:2 }}>{request.patientCondition}</div>}
      </div>

      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10 }}>
        <a href={`tel:${request.contactPhone}`} style={{ color:'#C0392B', fontWeight:700, fontSize:14 }}>
          📞 {request.contactPhone}
        </a>
        {showRespond && request.status === 'open' && (
          <button onClick={handleRespond} className="btn btn-primary" style={{ padding:'8px 18px' }}>
            I Can Help
          </button>
        )}
        {request.status !== 'open' && (
          <span style={{ fontSize:13, color:'#27AE60', fontWeight:700 }}>✅ {request.status}</span>
        )}
      </div>
    </div>
  );
}

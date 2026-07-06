import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import useGeolocation from '../hooks/useGeolocation';
import { toast } from 'react-toastify';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const ORGANS = ['kidney','liver','heart','lungs','pancreas','cornea','bone_marrow'];

export default function EmergencyRequest() {
  const navigate  = useNavigate();
  const { location, error: geoErr } = useGeolocation();
  const [loading,  setLoading]  = useState(false);
  const [success,  setSuccess]  = useState(null);
  const [formErr,  setFormErr]  = useState('');
  const [form, setForm] = useState({
    type:'blood', bloodGroup:'', organType:'', unitsRequired:'1',
    urgency:'urgent', patientName:'', patientAge:'',
    patientCondition:'', contactPhone:'', city:'', notes:'',
    manualLat:'', manualLng:'',
  });

  const handle = e => { setFormErr(''); setForm({ ...form, [e.target.name]: e.target.value }); };

  const getCoords = () => {
    if (location) return [location.lng, location.lat];
    if (form.manualLat && form.manualLng)
      return [parseFloat(form.manualLng), parseFloat(form.manualLat)];
    return null;
  };

  const submit = async e => {
    e.preventDefault();
    setFormErr('');

    if (form.type === 'blood' && !form.bloodGroup)  return setFormErr('Please select a blood group.');
    if (form.type === 'organ' && !form.organType)   return setFormErr('Please select an organ type.');
    if (!form.contactPhone.trim())                  return setFormErr('Contact phone is required.');
    if (!form.city.trim())                          return setFormErr('City is required.');

    const coords = getCoords();
    if (!coords) return setFormErr('Location is required. Please allow location access or enter coordinates manually.');

    setLoading(true);
    try {
      const payload = {
        type:             form.type,
        bloodGroup:       form.bloodGroup  || null,
        organType:        form.organType   || null,
        unitsRequired:    parseInt(form.unitsRequired) || 1,
        urgency:          form.urgency,
        patientName:      form.patientName.trim()      || '',
        patientAge:       form.patientAge ? parseInt(form.patientAge) : null,
        patientCondition: form.patientCondition.trim() || '',
        contactPhone:     form.contactPhone.trim(),
        notes:            form.notes.trim() || '',
        location: {
          type: 'Point',
          coordinates: coords,
          city: form.city.trim(),
        },
      };
      const res = await api.post('/requests', payload);
      setSuccess(res.data);
    } catch (err) {
      setFormErr(err.response?.data?.message || 'Request failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="page container" style={{ maxWidth:480 }}>
        <div className="card" style={{ textAlign:'center', padding:40 }}>
          <div style={{ fontSize:72, marginBottom:16 }}>✅</div>
          <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:30, color:'#27AE60', marginBottom:8 }}>
            Request Sent!
          </h2>
          <p style={{ color:'#6b7280', marginBottom:12 }}>Your emergency request has been created successfully.</p>
          <div style={{ background:'#e6f4ea', borderRadius:10, padding:'20px', margin:'20px 0' }}>
            <div style={{ fontSize:13, color:'#27AE60', fontWeight:700, marginBottom:4 }}>DONORS ALERTED</div>
            <div style={{ fontSize:38, fontWeight:800, color:'#27AE60' }}>
              {success.notifiedCount || '—'}
            </div>
            <div style={{ fontSize:13, color:'#6b7280', marginTop:4 }}>via real-time notifications</div>
          </div>
          <p style={{ fontSize:14, color:'#6b7280', marginBottom:28 }}>
            Nearby compatible donors have been alerted. Expect calls on {form.contactPhone}.
          </p>
          <div style={{ display:'flex', gap:12 }}>
            <button className="btn btn-outline" style={{ flex:1 }} onClick={() => navigate('/dashboard')}>Dashboard</button>
            <button className="btn btn-primary" style={{ flex:1 }} onClick={() => { setSuccess(null); setForm({ ...form, patientName:'', patientCondition:'', notes:'' }); }}>New Request</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page container" style={{ maxWidth:600 }}>
      {/* Header */}
      <div style={{
        background:'linear-gradient(135deg,#C0392B,#7B241C)', color:'#fff',
        borderRadius:14, padding:'24px 28px', marginBottom:28,
        display:'flex', alignItems:'center', gap:18,
      }}>
        <div style={{ fontSize:44 }}>🚨</div>
        <div>
          <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:26, marginBottom:2 }}>Emergency Request</h2>
          <p style={{ opacity:0.85, fontSize:14 }}>Nearby donors will be alerted immediately via app</p>
        </div>
      </div>

      <div className="card">
        {formErr && <div className="alert alert-error">⚠️ {formErr}</div>}

        <form onSubmit={submit} noValidate>

          {/* Request type */}
          <div className="form-group">
            <label>Request Type *</label>
            <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
              {[['blood','🩸 Blood'],['organ','🫀 Organ'],['plasma','🧪 Plasma'],['platelets','🔬 Platelets']].map(([val,label]) => (
                <button type="button" key={val}
                  onClick={() => setForm({ ...form, type:val, bloodGroup:'', organType:'' })}
                  style={{
                    flex:'1 1 100px', padding:'10px 8px', borderRadius:8, fontSize:13, fontWeight:600,
                    cursor:'pointer', border:'2px solid',
                    borderColor: form.type === val ? '#C0392B' : '#e5e7eb',
                    background:  form.type === val ? '#fdecea' : '#fff',
                    color:       form.type === val ? '#C0392B' : '#374151',
                  }}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2">
            {/* Blood group or organ */}
            {form.type !== 'organ' ? (
              <div className="form-group">
                <label>Blood Group *</label>
                <select name="bloodGroup" value={form.bloodGroup} onChange={handle}>
                  <option value="">Select…</option>
                  {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
            ) : (
              <div className="form-group">
                <label>Organ Type *</label>
                <select name="organType" value={form.organType} onChange={handle}>
                  <option value="">Select…</option>
                  {ORGANS.map(o => <option key={o} value={o}>{o.replace('_',' ')}</option>)}
                </select>
              </div>
            )}

            {/* Urgency */}
            <div className="form-group">
              <label>Urgency Level *</label>
              <select name="urgency" value={form.urgency} onChange={handle}>
                <option value="critical">🔴 Critical — Life threatening</option>
                <option value="urgent">🟡 Urgent — Within hours</option>
                <option value="normal">🟢 Normal — Scheduled</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Patient Name</label>
              <input name="patientName" value={form.patientName} onChange={handle} placeholder="Full name" />
            </div>
            <div className="form-group">
              <label>Patient Age</label>
              <input name="patientAge" value={form.patientAge} onChange={handle} placeholder="e.g. 45" type="number" min="1" max="120" />
            </div>
          </div>

          <div className="form-group">
            <label>Patient Condition</label>
            <textarea name="patientCondition" value={form.patientCondition} onChange={handle}
              rows={2} placeholder="Brief description (surgery, accident, etc.)" />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Units Required</label>
              <input name="unitsRequired" value={form.unitsRequired} onChange={handle} type="number" min="1" max="20" />
            </div>
            <div className="form-group">
              <label>City *</label>
              <input name="city" value={form.city} onChange={handle} placeholder="Bengaluru" />
            </div>
          </div>

          <div className="form-group">
            <label>Contact Phone *</label>
            <input name="contactPhone" value={form.contactPhone} onChange={handle}
              placeholder="+91 9876543210" type="tel" />
          </div>

          <div className="form-group">
            <label>Notes <span style={{ color:'#9ca3af', fontWeight:400 }}>(optional)</span></label>
            <textarea name="notes" value={form.notes} onChange={handle}
              rows={2} placeholder="Hospital name, ward number, landmark…" />
          </div>

          {/* Location status */}
          <div className={`alert ${location ? 'alert-success' : 'alert-info'}`} style={{ marginBottom:16 }}>
            {location
              ? `📍 Location detected — donors within range will be alerted.`
              : geoErr
                ? `⚠️ Location blocked. Enter coordinates manually below.`
                : `📍 Detecting your location…`
            }
          </div>

          {/* Manual coordinates fallback */}
          {!location && (
            <div className="grid-2">
              <div className="form-group">
                <label>Latitude (manual)</label>
                <input name="manualLat" value={form.manualLat} onChange={handle} placeholder="e.g. 12.9716" type="number" step="any" />
              </div>
              <div className="form-group">
                <label>Longitude (manual)</label>
                <input name="manualLng" value={form.manualLng} onChange={handle} placeholder="e.g. 77.5946" type="number" step="any" />
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary btn-full"
            style={{ padding:'14px', fontSize:16, marginTop:4 }}>
            {loading ? 'Sending Alert…' : '🚨 Send Emergency Alert'}
          </button>
        </form>
      </div>
    </div>
  );
}

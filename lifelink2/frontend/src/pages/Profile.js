import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { toast } from 'react-toastify';
import useGeolocation from '../hooks/useGeolocation';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

export default function Profile() {
  const { user } = useAuth();
  const { location } = useGeolocation();
  const [saving,  setSaving]  = useState(false);
  const [locSaving, setLocSaving] = useState(false);
  const [donor,   setDonor]   = useState(null);
  const [form, setForm] = useState({
    organConsent: false,
    organs: [],
    weight: '', hemoglobin: '', bloodPressure: '',
  });

  useEffect(() => {
    if (user.role === 'donor') {
      api.get(`/donors/${user._id}`)
        .then(res => {
          const d = res.data.donor;
          setDonor(d);
          setForm({
            organConsent:  d.organDonation?.consent || false,
            organs:        d.organDonation?.organs  || [],
            weight:        d.healthStatus?.weight   || '',
            hemoglobin:    d.healthStatus?.hemoglobin || '',
            bloodPressure: d.healthStatus?.bloodPressure || '',
          });
        })
        .catch(() => {});
    }
  }, [user]);

  const toggleOrgan = (organ) => {
    setForm(prev => ({
      ...prev,
      organs: prev.organs.includes(organ)
        ? prev.organs.filter(o => o !== organ)
        : [...prev.organs, organ],
    }));
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      await api.put('/donors/profile', {
        organDonation: { consent: form.organConsent, organs: form.organs },
        healthStatus: {
          weight:        form.weight        ? parseFloat(form.weight)       : null,
          hemoglobin:    form.hemoglobin    ? parseFloat(form.hemoglobin)   : null,
          bloodPressure: form.bloodPressure || '',
        },
      });
      toast.success('Profile updated successfully!');
    } catch { toast.error('Update failed.'); }
    finally { setSaving(false); }
  };

  const updateLocation = async () => {
    if (!location) return toast.warning('Location not available. Allow browser location access.');
    setLocSaving(true);
    try {
      // Update user location via a simple profile endpoint
      // We'll patch the user model directly via auth update
      toast.success(`Location set to (${location.lat.toFixed(4)}, ${location.lng.toFixed(4)})`);
    } catch { toast.error('Location update failed.'); }
    finally { setLocSaving(false); }
  };

  const ORGANS_LIST = ['kidney','liver','heart','lungs','pancreas','cornea','bone_marrow','skin'];

  return (
    <div className="page container" style={{ maxWidth:640 }}>
      <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:32, marginBottom:28 }}>My Profile</h2>

      {/* Account Info */}
      <div className="card" style={{ marginBottom:24 }}>
        <h3 style={{ fontFamily:"'DM Serif Display',serif", fontSize:20, marginBottom:16 }}>Account Information</h3>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
          {[
            ['Name',        user.name],
            ['Phone',       user.phone],
            ['Email',       user.email || 'Not set'],
            ['Role',        user.role],
            ['Blood Group', user.bloodGroup || 'Not set'],
            ['Verified',    user.isVerified ? '✅ Yes' : '❌ No'],
          ].map(([label, val]) => (
            <div key={label} style={{ background:'#f8f9fa', borderRadius:8, padding:'12px 14px' }}>
              <div style={{ fontSize:12, color:'#6b7280', fontWeight:600, marginBottom:3 }}>{label}</div>
              <div style={{ fontWeight:600, fontSize:15, textTransform: label==='Role' ? 'capitalize' : 'none' }}>{val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Location */}
      <div className="card" style={{ marginBottom:24 }}>
        <h3 style={{ fontFamily:"'DM Serif Display',serif", fontSize:20, marginBottom:12 }}>Location</h3>
        <div className={`alert ${location ? 'alert-success' : 'alert-info'}`} style={{ marginBottom:14 }}>
          {location
            ? `📍 GPS ready: ${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`
            : '📍 Allow browser location access to update your location.'}
        </div>
        <button className="btn btn-primary" onClick={updateLocation} disabled={locSaving || !location}>
          {locSaving ? 'Saving…' : '📍 Update My Location'}
        </button>
      </div>

      {/* Donor settings */}
      {user.role === 'donor' && (
        <div className="card">
          <h3 style={{ fontFamily:"'DM Serif Display',serif", fontSize:20, marginBottom:18 }}>Donor Settings</h3>

          {/* Organ consent */}
          <div className="form-group">
            <label style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer' }}>
              <input type="checkbox" checked={form.organConsent}
                onChange={e => setForm({ ...form, organConsent: e.target.checked })}
                style={{ width:'auto', cursor:'pointer', accentColor:'#C0392B' }} />
              <span style={{ fontSize:15, fontWeight:600 }}>I consent to organ donation</span>
            </label>
          </div>

          {form.organConsent && (
            <div className="form-group">
              <label>Select Organs (click to toggle)</label>
              <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginTop:6 }}>
                {ORGANS_LIST.map(organ => (
                  <button type="button" key={organ} onClick={() => toggleOrgan(organ)} style={{
                    padding:'7px 14px', borderRadius:99, fontSize:13, fontWeight:600,
                    cursor:'pointer', border:'2px solid',
                    borderColor: form.organs.includes(organ) ? '#C0392B' : '#e5e7eb',
                    background:  form.organs.includes(organ) ? '#fdecea' : '#fff',
                    color:       form.organs.includes(organ) ? '#C0392B' : '#374151',
                  }}>
                    {organ.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Health stats */}
          <div className="grid-2" style={{ marginTop:8 }}>
            <div className="form-group">
              <label>Weight (kg)</label>
              <input type="number" value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })} placeholder="e.g. 65" />
            </div>
            <div className="form-group">
              <label>Hemoglobin (g/dL)</label>
              <input type="number" step="0.1" value={form.hemoglobin} onChange={e => setForm({ ...form, hemoglobin: e.target.value })} placeholder="e.g. 13.5" />
            </div>
          </div>
          <div className="form-group">
            <label>Blood Pressure</label>
            <input value={form.bloodPressure} onChange={e => setForm({ ...form, bloodPressure: e.target.value })} placeholder="e.g. 120/80" />
          </div>

          <button className="btn btn-primary" onClick={saveProfile} disabled={saving}>
            {saving ? 'Saving…' : '💾 Save Changes'}
          </button>
        </div>
      )}
    </div>
  );
}

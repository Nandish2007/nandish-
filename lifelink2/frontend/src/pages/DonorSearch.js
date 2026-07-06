import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import DonorCard from '../components/DonorCard';
import MapView from '../components/MapView';
import useGeolocation from '../hooks/useGeolocation';
import { toast } from 'react-toastify';

const BLOOD_GROUPS = ['','A+','A-','B+','B-','AB+','AB-','O+','O-'];

export default function DonorSearch() {
  const [searchParams] = useSearchParams();
  const { location, error: geoErr } = useGeolocation();
  const [donors,   setDonors]   = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [searched, setSearched] = useState(false);
  const [view,     setView]     = useState('list');
  const [filters,  setFilters]  = useState({
    bloodGroup: searchParams.get('bloodGroup') || '',
    radius: '20000',
  });

  // Auto search when location loads
  useEffect(() => {
    if (location) search(location);
    // eslint-disable-next-line
  }, [location]);

  const search = async (loc = location) => {
    setLoading(true);
    try {
      let url = '/donors';
      const params = new URLSearchParams();
      if (loc) {
        url = '/donors/nearby';
        params.set('lat', loc.lat);
        params.set('lng', loc.lng);
        params.set('radius', filters.radius);
      }
      if (filters.bloodGroup) params.set('bloodGroup', filters.bloodGroup);

      const res = await api.get(`${url}?${params}`);
      setDonors(res.data.donors || []);
      setSearched(true);
      if ((res.data.donors || []).length === 0)
        toast.info('No donors found. Try a larger radius.');
    } catch (e) {
      toast.error('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleContact = donor => {
    const phone = donor.user?.phone;
    if (phone) window.open(`tel:${phone}`);
    else toast.info('Contact info not available.');
  };

  return (
    <div className="page container">
      <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:32, marginBottom:6 }}>Find Donors</h2>
      <p style={{ color:'#6b7280', marginBottom:28 }}>Search available blood and organ donors near you.</p>

      {/* Filters */}
      <div className="card" style={{ marginBottom:28 }}>
        <div style={{ display:'flex', gap:14, flexWrap:'wrap', alignItems:'flex-end' }}>
          <div style={{ flex:1, minWidth:150 }}>
            <label style={{ display:'block', fontWeight:600, marginBottom:7, fontSize:14 }}>Blood Group</label>
            <select value={filters.bloodGroup}
              onChange={e => setFilters({ ...filters, bloodGroup:e.target.value })}>
              {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg || 'All Blood Groups'}</option>)}
            </select>
          </div>
          <div style={{ flex:1, minWidth:150 }}>
            <label style={{ display:'block', fontWeight:600, marginBottom:7, fontSize:14 }}>Search Radius</label>
            <select value={filters.radius}
              onChange={e => setFilters({ ...filters, radius:e.target.value })}>
              <option value="5000">5 km</option>
              <option value="10000">10 km</option>
              <option value="20000">20 km</option>
              <option value="50000">50 km</option>
              <option value="100000">100 km</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={() => search()} disabled={loading}>
            {loading ? 'Searching…' : '🔍 Search'}
          </button>
        </div>
        {geoErr && (
          <div className="alert alert-error" style={{ marginTop:12, marginBottom:0 }}>
            📍 {geoErr} — Location needed for nearby search.
          </div>
        )}
      </div>

      {/* Results header */}
      {searched && (
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18 }}>
          <span style={{ color:'#6b7280', fontSize:14 }}>
            Found <strong>{donors.length}</strong> donor{donors.length !== 1 ? 's' : ''}
          </span>
          <div style={{ display:'flex', gap:8 }}>
            {['list','map'].map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`btn ${view === v ? 'btn-primary' : 'btn-outline'}`}
                style={{ padding:'6px 16px', fontSize:13 }}>
                {v === 'list' ? '☰ List' : '🗺 Map'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Map */}
      {view === 'map' && location && (
        <div style={{ marginBottom:28 }}>
          <MapView center={[location.lat, location.lng]} donors={donors} />
        </div>
      )}

      {/* List */}
      {loading
        ? <div className="spinner" />
        : view === 'list' && (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:20 }}>
            {donors.map(d => <DonorCard key={d._id} donor={d} onContact={handleContact} />)}
            {searched && donors.length === 0 && (
              <div className="empty-state" style={{ gridColumn:'1/-1' }}>
                <div className="icon">🔍</div>
                <p>No donors found. Try expanding the radius or removing blood group filter.</p>
              </div>
            )}
          </div>
        )
      }
    </div>
  );
}

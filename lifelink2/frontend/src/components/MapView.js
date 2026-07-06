import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const redIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize:[25,41], iconAnchor:[12,41], popupAnchor:[1,-34],
});

export default function MapView({ center = [12.9716, 77.5946], donors = [], requests = [], zoom = 12 }) {
  return (
    <MapContainer center={center} zoom={zoom}
      style={{ height:420, width:'100%', borderRadius:12, zIndex:0 }}>
      <TileLayer
        attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Circle center={center} radius={300} color="#C0392B" fillColor="#C0392B" fillOpacity={0.15} />

      {donors.map(d => {
        const coords = d.user?.location?.coordinates;
        if (!coords || (coords[0] === 0 && coords[1] === 0)) return null;
        return (
          <Marker key={d._id} position={[coords[1], coords[0]]}>
            <Popup>
              <strong>{d.user?.name}</strong><br />
              Blood: {d.bloodGroup}<br />
              {d.isAvailable ? '✅ Available' : '❌ Unavailable'}
            </Popup>
          </Marker>
        );
      })}

      {requests.map(r => {
        const coords = r.location?.coordinates;
        if (!coords || (coords[0] === 0 && coords[1] === 0)) return null;
        return (
          <Marker key={r._id} position={[coords[1], coords[0]]} icon={redIcon}>
            <Popup>
              <strong>🚨 {r.urgency?.toUpperCase()}</strong><br />
              {r.bloodGroup || r.organType}<br />
              📞 {r.contactPhone}
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

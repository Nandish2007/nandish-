const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema(
  {
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    hospital:    { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', default: null },
    type: { type: String, enum: ['blood','plasma','platelets','organ'], required: true },
    bloodGroup: {
      type: String,
      enum: ['A+','A-','B+','B-','AB+','AB-','O+','O-', null, ''],
      default: null,
    },
    organType: {
      type: String,
      enum: ['kidney','liver','heart','lungs','pancreas','cornea','bone_marrow', null, ''],
      default: null,
    },
    unitsRequired: { type: Number, default: 1, min: 1 },
    urgency: { type: String, enum: ['critical','urgent','normal'], default: 'normal' },
    patientName:      { type: String, default: '' },
    patientAge:       { type: Number, default: null },
    patientCondition: { type: String, default: '' },
    location: {
      type:        { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
      address:     { type: String, default: '' },
      city:        { type: String, default: '' },
    },
    status: {
      type: String,
      enum: ['open','in_progress','fulfilled','cancelled','expired'],
      default: 'open',
    },
    respondedDonors: [{
      donor:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      respondedAt: { type: Date, default: Date.now },
      status: { type: String, enum: ['interested','confirmed','donated','cancelled'], default: 'interested' },
    }],
    fulfilledBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    fulfilledAt:  { type: Date, default: null },
    expiresAt:    { type: Date, default: () => new Date(Date.now() + 86400000) },
    notifiedDonors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    contactPhone: { type: String, required: true },
    notes:        { type: String, default: '' },
  },
  { timestamps: true }
);
requestSchema.index({ location: '2dsphere' });
requestSchema.index({ status: 1, bloodGroup: 1 });

module.exports = mongoose.model('Request', requestSchema);

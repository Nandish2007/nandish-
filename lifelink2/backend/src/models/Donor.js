const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', null, ''],
      default: null,
    },
    organDonation: {
      consent: { type: Boolean, default: false },
      organs: [{
        type: String,
        enum: ['kidney','liver','heart','lungs','pancreas','cornea','bone_marrow','skin'],
      }],
      consentDate: { type: Date, default: null },
    },
    lastDonationDate: { type: Date, default: null },
    totalDonations:   { type: Number, default: 0 },
    isAvailable:      { type: Boolean, default: true },
    healthStatus: {
      weight:          { type: Number, default: null },
      hemoglobin:      { type: Number, default: null },
      bloodPressure:   { type: String, default: '' },
      hasChronicDisease: { type: Boolean, default: false },
      chronicDiseaseDetails: { type: String, default: '' },
      lastHealthCheckDate: { type: Date, default: null },
    },
    donationHistory: [
      {
        donationDate: Date,
        type: { type: String, enum: ['blood','plasma','platelets','organ'] },
        hospital:    { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
        requestId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Request' },
        units:  { type: Number, default: 1 },
        notes:  { type: String, default: '' },
      },
    ],
    badges: [{ type: String }],
    verifiedByHospital: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Virtual: eligible for blood donation (90-day gap)
donorSchema.virtual('isEligibleForBlood').get(function () {
  if (!this.lastDonationDate) return true;
  const days = (Date.now() - new Date(this.lastDonationDate)) / 86400000;
  return days >= 90;
});
donorSchema.set('toJSON',   { virtuals: true });
donorSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Donor', donorSchema);

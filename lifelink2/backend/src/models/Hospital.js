const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    hospitalName:       { type: String, required: true, trim: true },
    registrationNumber: { type: String, required: true, unique: true, trim: true },
    type: { type: String, enum: ['government','private','ngo','blood_bank'], required: true },
    address: {
      street:  { type: String, default: '' },
      city:    { type: String, required: true },
      state:   { type: String, required: true },
      pincode: { type: String, default: '' },
      country: { type: String, default: 'India' },
    },
    location: {
      type:        { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
    },
    contactInfo: {
      phone:          { type: String, default: '' },
      emergencyPhone: { type: String, default: '' },
      email:          { type: String, default: '' },
      website:        { type: String, default: '' },
    },
    bloodBank: {
      hasBloodBank: { type: Boolean, default: false },
      inventory: [{
        bloodGroup: { type: String, enum: ['A+','A-','B+','B-','AB+','AB-','O+','O-'] },
        units:       { type: Number, default: 0 },
        lastUpdated: { type: Date, default: Date.now },
      }],
    },
    operatingHours: {
      isOpen24x7: { type: Boolean, default: false },
      hours:      { type: String, default: '9:00 AM - 6:00 PM' },
    },
    isVerified:  { type: Boolean, default: false },
    verifiedAt:  { type: Date, default: null },
  },
  { timestamps: true }
);
hospitalSchema.index({ location: '2dsphere' });
module.exports = mongoose.model('Hospital', hospitalSchema);

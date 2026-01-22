const mongoose = require('mongoose');

const contactPersonSchema = new mongoose.Schema({
    name: { type: String, trim: true, default: '' },
    designation: { type: String, trim: true, default: '' },
    mobile: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '' }
});

const auditLogSchema = new mongoose.Schema({
    action: {
        type: String,
        enum: ['create', 'update', 'delete'],
        required: true
    },
    userId: { 
        type: String,
        required: true
    },
    timestamp: { type: Date, default: Date.now },
    details: { type: String }
});

const customerSchema = new mongoose.Schema({
    companyName: { type: String, required: true, trim: true, index: true },
    location: { type: String, required: true, trim: true },
    industry: {
        type: String,
        required: true,
        enum: ['Automobile', 'Healthcare', 'Manufacturing', 'Logistics', 'Education']
    },
    website: { type: String,trim: true, default: '' },
    customerPotential: { type: String, trim: true, default: '' },

    stage: {
        type: String,
        enum: ['In Progress', 'Demo Scheduled', 'Negotiation', 'Closed Won', 'Closed Lost', 'Deferred'],
        default: 'In Progress',
        index: true
    },

    additionalNotes: { type: String, trim: true, default: '' },

    contactPerson1: { type: contactPersonSchema, default: () => ({}) },
    contactPerson2: { type: contactPersonSchema, default: () => ({}) },
    contactPerson3: { type: contactPersonSchema, default: () => ({}) },

    auditLog: [auditLogSchema],

    comments: [{
        userId: {
            type: String,
            ref: 'User',
            required: true
        },
        timestamp: { type: Date, default: Date.now },
        text: { type: String, required: true }
    }],

    createdBy: {
        type: String,
        required: true
    },

    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// update timestamp
customerSchema.pre('save', function () {
    this.updatedAt = Date.now();
});

module.exports = mongoose.model('Customer', customerSchema);

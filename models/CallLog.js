const mongoose = require('mongoose');

const callLogSchema = new mongoose.Schema({
   
    customerId: {
        type: mongoose.Schema.Types.ObjectId,   
        ref: 'Customer',
        required: true,
        index: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,   
        ref: 'User',
        required: true,
        index: true
    },
    date: {
        type: Date,
        default: Date.now,
        required: true
    },
    attemptNumber: {
        type: mongoose.Schema.Types.Mixed, 
        required: true
    },
    status: {
        type: String,
        required: true,
        enum: [
            'Demo Scheduled',
            'Post Demo Followup',
            'Info Sent',
            'Follow up Needed',
            'Not Right Person',
            'Firm No',
            'Lost'
        ]
    },
    comments: {
        type: String,
        trim: true,
        default: ''
    },
    isDemo: {
        type: Boolean,
        default: false
    },
    createdBy: {
        type: String,
        required:true
    }
});

callLogSchema.index({ customerId: 1, date: -1 });

module.exports = mongoose.models.CallLog || mongoose.model('CallLog', callLogSchema);


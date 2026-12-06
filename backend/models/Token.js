
const mongoose = require("mongoose");

const tokenSchema = new mongoose.Schema(
    {
        tokenNumber: {
            type: String,
            required: true,
            trim: true
        },

        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        organization: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true
        },

        service: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true
        },

        counter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Counter",
            default: null
        },

        status: {
            type: String,
            enum: [
                "waiting",
                "called",
                "serving",
                "completed",
                "cancelled",
                "skipped"
            ],
            default: "waiting"
        },

        queuePosition: {
            type: Number,
            min: 1,
            default: null
        },

        estimatedWaitTime: {
            type: Number,
            min: 0,
            default: 0
        },

        issuedAt: {
            type: Date,
            default: Date.now
        },

        calledAt: {
            type: Date,
            default: null
        },

        startedAt: {
            type: Date,
            default: null
        },

        completedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

tokenSchema.index({
    organization: 1,
    service: 1,
    status: 1,
    issuedAt: 1
});

module.exports = mongoose.model("Token", tokenSchema);

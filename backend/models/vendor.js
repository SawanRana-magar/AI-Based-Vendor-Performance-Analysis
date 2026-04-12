const mongoose = require("mongoose");

const vendorSchema = new mongoose.Schema({
    name:            { type: String, required: true },
    email:           { type: String, required: true },
    category:        { type: String, default: "General" },
    reliability:     { type: Number, min: 0, max: 100, required: true },
    quality:         { type: Number, min: 0, max: 100, required: true },
    leadTime:        { type: Number, min: 0, max: 100, required: true },  // lower is better
    costEfficiency:  { type: Number, min: 0, max: 100, required: true },
    pastPerformance: { type: Number, min: 0, max: 100, default: 0 },
    scalability:     { type: Number, min: 0, max: 100, default: 0 },
    customerSatisfaction: { type: Number, min: 0, max: 100, default: 0 },
    defectRate:      { type: Number, min: 0, max: 100, default: 0 },  // lower is better
    onTimeDelivery:  { type: Number, min: 0, max: 100, default: 0 },
    performanceScore:{ type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model("Vendor", vendorSchema);

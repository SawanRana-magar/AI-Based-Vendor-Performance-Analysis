const mongoose = require("mongoose");

const vendorSchema = new mongoose.Schema({
    sourceId:         { type: String, unique: true, sparse: true },
    name:            { type: String, required: true },
    email:           { type: String, default: "" },
    category:        { type: String, default: "General" },
    location:        { type: String, default: "Unknown" },
    price:           { type: Number, min: 0 },
    reliability:     { type: Number, min: 0, max: 100, required: true },
    quality:         { type: Number, min: 0, max: 100, required: true },
    leadTime:        { type: Number, min: 2, max: 12, required: true },  // delivery time in days; lower is better
    costEfficiency:  { type: Number, min: 0, max: 100, required: true },
    pastPerformance: { type: Number, min: 0, max: 100, default: 0 },
    scalability:     { type: Number, min: 0, max: 100, default: 0 },
    customerSatisfaction: { type: Number, min: 0, max: 100, default: 0 },
    defectRate:      { type: Number, min: 0, max: 100, default: 0 },  // lower is better
    onTimeDelivery:  { type: Number, min: 0, max: 100, default: 0 },
    performanceScore:{ type: Number, min: 0, max: 100, default: 0 },
    modelPredictions: { type: mongoose.Schema.Types.Mixed, default: undefined },
}, { timestamps: true });

module.exports = mongoose.model("Vendor", vendorSchema);

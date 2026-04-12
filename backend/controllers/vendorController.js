const Vendor = require("../models/vendor");
const { spawnSync } = require("child_process");
const path = require("path");

// Helper: run Python prediction
const runPrediction = (vendorData) => {
    const scriptPath = path.join(__dirname, "../../ml_model/predict.py");
    const result = spawnSync("python", [scriptPath, JSON.stringify(vendorData)], { encoding: "utf-8" });
    if (result.error || result.stderr) {
        // Fallback: compute score in JS if python unavailable
        const leadScore = 100 - vendorData.leadTime;
        const defectScore = 100 - (vendorData.defectRate || 0);
        // new weights totaling 1.0 (approx): 
        // reliability: 0.15, quality: 0.15, costEfficiency: 0.15, leadTime: 0.10
        // pastPerformance: 0.10, scalability: 0.10, customerSatisfaction: 0.10
        // defectRate: 0.05, onTimeDelivery: 0.10
        const score = (
            (vendorData.reliability || 0) * 0.15 + 
            (vendorData.quality || 0) * 0.15 + 
            (vendorData.costEfficiency || 0) * 0.15 + 
            leadScore * 0.10 +
            (vendorData.pastPerformance || 0) * 0.10 +
            (vendorData.scalability || 0) * 0.10 +
            (vendorData.customerSatisfaction || 0) * 0.10 +
            defectScore * 0.05 +
            (vendorData.onTimeDelivery || 0) * 0.10
        );
        const rating = score >= 80 ? "Excellent" : score >= 60 ? "Good" : score >= 40 ? "Average" : "Poor";
        return { score: Math.round(score * 100) / 100, rating };
    }
    try {
        return JSON.parse(result.stdout.trim());
    } catch {
        return { score: 0, rating: "Unknown" };
    }
};

// Add Vendor
const addVendor = async (req, res) => {
    try {
        const { name, email, category, reliability, quality, leadTime, costEfficiency, pastPerformance, scalability, customerSatisfaction, defectRate, onTimeDelivery } = req.body;
        const prediction = runPrediction({ reliability, quality, leadTime, costEfficiency, pastPerformance, scalability, customerSatisfaction, defectRate, onTimeDelivery });
        const vendor = new Vendor({
            name, email, category,
            reliability, quality, leadTime, costEfficiency,
            pastPerformance, scalability, customerSatisfaction, defectRate, onTimeDelivery,
            performanceScore: prediction.score
        });
        await vendor.save();
        res.status(201).json({ vendor, prediction });
    } catch (err) {
        console.error("Add vendor error:", err);
        res.status(500).json({ message: "Failed to add vendor" });
    }
};

// Get All Vendors
const getAllVendors = async (req, res) => {
    try {
        const vendors = await Vendor.find().sort({ performanceScore: -1 });
        res.status(200).json(vendors);
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch vendors" });
    }
};

// Get Single Vendor
const getVendor = async (req, res) => {
    try {
        const vendor = await Vendor.findById(req.params.id);
        if (!vendor) return res.status(404).json({ message: "Vendor not found" });
        res.status(200).json(vendor);
    } catch (err) {
        res.status(500).json({ message: "Error fetching vendor" });
    }
};

// Update Vendor
const updateVendor = async (req, res) => {
    try {
        const { reliability, quality, leadTime, costEfficiency, pastPerformance, scalability, customerSatisfaction, defectRate, onTimeDelivery } = req.body;
        if (reliability !== undefined) {
            const prediction = runPrediction({ reliability, quality, leadTime, costEfficiency, pastPerformance, scalability, customerSatisfaction, defectRate, onTimeDelivery });
            req.body.performanceScore = prediction.score;
        }
        const vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!vendor) return res.status(404).json({ message: "Vendor not found" });
        res.status(200).json(vendor);
    } catch (err) {
        res.status(500).json({ message: "Error updating vendor" });
    }
};

// Delete Vendor
const deleteVendor = async (req, res) => {
    try {
        const vendor = await Vendor.findByIdAndDelete(req.params.id);
        if (!vendor) return res.status(404).json({ message: "Vendor not found" });
        res.status(200).json({ message: "Vendor deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: "Error deleting vendor" });
    }
};

// Dashboard stats
const getDashboardStats = async (req, res) => {
    try {
        const vendors = await Vendor.find();
        const total = vendors.length;
        if (total === 0) return res.status(200).json({ total: 0, avgScore: 0, topVendor: null, categories: [] });

        const avgScore = vendors.reduce((sum, v) => sum + v.performanceScore, 0) / total;
        const topVendor = vendors.reduce((top, v) => v.performanceScore > top.performanceScore ? v : top, vendors[0]);

        const categoryMap = {};
        vendors.forEach(v => {
            if (!categoryMap[v.category]) categoryMap[v.category] = { scores: [], count: 0 };
            categoryMap[v.category].scores.push(v.performanceScore);
            categoryMap[v.category].count++;
        });
        const categories = Object.entries(categoryMap).map(([name, data]) => ({
            name,
            count: data.count,
            avgScore: Math.round(data.scores.reduce((a, b) => a + b, 0) / data.count * 100) / 100
        }));

        res.status(200).json({ total, avgScore: Math.round(avgScore * 100) / 100, topVendor, categories });
    } catch (err) {
        res.status(500).json({ message: "Error fetching stats" });
    }
};

module.exports = { addVendor, getAllVendors, getVendor, updateVendor, deleteVendor, getDashboardStats };

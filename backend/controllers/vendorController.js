const mongoose = require("mongoose");
const Vendor = require("../models/vendor");
const mlService = require("../services/mlService");

const metricFields = [
    "reliability", "quality", "leadTime", "costEfficiency", "pastPerformance",
    "scalability", "customerSatisfaction", "defectRate", "onTimeDelivery",
];
const editableFields = ["name", "email", "category", "location", "price", ...metricFields];
const toFeatures = (vendor) => Object.fromEntries([...metricFields, "location"].map((field) => [field, vendor[field]]));
const invalidId = (id) => !mongoose.isValidObjectId(id);

const addVendor = async (req, res) => {
    try {
        const body = req.body || {};
        if (!body.name || metricFields.some((field) => body[field] === undefined || body[field] === "")) {
            return res.status(400).json({ message: "Vendor name and all performance metrics are required." });
        }
        const prediction = mlService.predict(toFeatures(body));
        const vendor = await Vendor.create({
            ...Object.fromEntries(editableFields.filter((field) => body[field] !== undefined).map((field) => [field, body[field]])),
            performanceScore: prediction.predictions.random_forest.score,
            modelPredictions: prediction.predictions,
        });
        res.status(201).json({ vendor, prediction });
    } catch (error) {
        res.status(error.name === "ValidationError" ? 400 : 503).json({ message: error.message || "Failed to add vendor." });
    }
};

const getAllVendors = async (req, res) => {
    try {
        // Show the most recently added vendors first, regardless of their AI score.
        res.status(200).json(await Vendor.find().sort({ createdAt: -1, _id: -1 }));
    } catch {
        res.status(500).json({ message: "Failed to fetch vendors." });
    }
};

const getVendor = async (req, res) => {
    if (invalidId(req.params.id)) return res.status(400).json({ message: "Invalid vendor ID." });
    try {
        const vendor = await Vendor.findById(req.params.id);
        if (!vendor) return res.status(404).json({ message: "Vendor not found." });
        res.status(200).json(vendor);
    } catch {
        res.status(500).json({ message: "Error fetching vendor." });
    }
};

const updateVendor = async (req, res) => {
    if (invalidId(req.params.id)) return res.status(400).json({ message: "Invalid vendor ID." });
    try {
        const vendor = await Vendor.findById(req.params.id);
        if (!vendor) return res.status(404).json({ message: "Vendor not found." });
        for (const field of editableFields) {
            if (req.body?.[field] !== undefined) vendor[field] = req.body[field];
        }
        if ([...metricFields, "location"].some((field) => req.body?.[field] !== undefined)) {
            const prediction = mlService.predict(toFeatures(vendor));
            vendor.performanceScore = prediction.predictions.random_forest.score;
            vendor.modelPredictions = prediction.predictions;
        }
        await vendor.save();
        res.status(200).json(vendor);
    } catch (error) {
        res.status(error.name === "ValidationError" ? 400 : 503).json({ message: error.message || "Error updating vendor." });
    }
};

const deleteVendor = async (req, res) => {
    if (invalidId(req.params.id)) return res.status(400).json({ message: "Invalid vendor ID." });
    try {
        const vendor = await Vendor.findByIdAndDelete(req.params.id);
        if (!vendor) return res.status(404).json({ message: "Vendor not found." });
        res.status(200).json({ message: "Vendor deleted successfully." });
    } catch {
        res.status(500).json({ message: "Error deleting vendor." });
    }
};

const getDashboardStats = async (req, res) => {
    try {
        const vendors = await Vendor.find().select("name category performanceScore");
        if (!vendors.length) return res.status(200).json({ total: 0, avgScore: 0, topVendor: null, categories: [] });
        const avgScore = vendors.reduce((sum, vendor) => sum + (vendor.performanceScore || 0), 0) / vendors.length;
        const topVendor = vendors.reduce((top, vendor) => vendor.performanceScore > top.performanceScore ? vendor : top, vendors[0]);
        const grouped = new Map();
        vendors.forEach((vendor) => {
            const key = vendor.category || "General";
            const group = grouped.get(key) || { name: key, count: 0, score: 0 };
            group.count += 1;
            group.score += vendor.performanceScore || 0;
            grouped.set(key, group);
        });
        const categories = [...grouped.values()].map((group) => ({
            name: group.name,
            count: group.count,
            avgScore: Math.round(group.score / group.count * 100) / 100,
        }));
        res.status(200).json({ total: vendors.length, avgScore: Math.round(avgScore * 100) / 100, topVendor, categories });
    } catch {
        res.status(500).json({ message: "Error fetching stats." });
    }
};

module.exports = { addVendor, getAllVendors, getVendor, updateVendor, deleteVendor, getDashboardStats };

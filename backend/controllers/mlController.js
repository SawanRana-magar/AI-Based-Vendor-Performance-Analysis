const Vendor = require("../models/vendor");
const mlService = require("../services/mlService");

const predict = (req, res) => {
    try {
        res.status(200).json(mlService.predict(req.body || {}));
    } catch (error) {
        res.status(error.message.startsWith("Could not run Python") ? 503 : 400).json({ message: error.message });
    }
};

const getStatus = (req, res) => {
    try {
        res.status(200).json(mlService.getStatus());
    } catch (error) {
        res.status(503).json({ message: error.message, modelsReady: false });
    }
};

const retrain = (req, res) => {
    try {
        res.status(200).json(mlService.retrain());
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const importDataset = async (req, res) => {
    try {
        const { dataset, records } = mlService.getDatasetRecords();
        if (!records.length) return res.status(400).json({ message: "The dataset contains no valid vendor rows.", dataset });
        const operations = records.map((record) => ({
            updateOne: { filter: { sourceId: record.sourceId }, update: { $set: record }, upsert: true },
        }));
        const result = await Vendor.bulkWrite(operations, { ordered: false });
        res.status(200).json({
            message: "Dataset vendor records imported into MongoDB.",
            rowsLoaded: dataset.rowsLoaded,
            rowsValidated: records.length,
            rowsDropped: dataset.rowsDropped,
            inserted: result.upsertedCount,
            updated: result.modifiedCount,
            unchanged: records.length - result.upsertedCount - result.modifiedCount,
        });
    } catch (error) {
        console.error("Dataset import failed:", error.message);
        res.status(500).json({ message: `Dataset import failed: ${error.message}` });
    }
};

const getRecommendations = async (req, res) => {
    try {
        const vendors = await Vendor.find().sort({ performanceScore: -1 });
        const byCategory = new Map();
        vendors.forEach((vendor) => {
            const key = vendor.category || "General";
            if (!byCategory.has(key)) byCategory.set(key, vendor);
        });
        res.status(200).json([...byCategory.values()]);
    } catch {
        res.status(500).json({ message: "Failed to load vendor recommendations." });
    }
};

module.exports = { predict, getStatus, retrain, importDataset, getRecommendations };

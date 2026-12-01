const express = require("express");
const router = express.Router();
const { predict, getStatus, retrain, importDataset, getRecommendations } = require("../controllers/mlController");
const authMiddleware = require("../middleware/authMiddleware");
const { requireDatabase } = require("../config/db");

router.post("/predict", predict);
router.get("/status", getStatus);
router.get("/recommend", requireDatabase, getRecommendations);
router.post("/retrain", authMiddleware, retrain);
router.post("/dataset/import", authMiddleware, requireDatabase, importDataset);

module.exports = router;

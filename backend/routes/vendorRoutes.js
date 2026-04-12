const express = require("express");
const router = express.Router();
const {
    addVendor,
    getAllVendors,
    getVendor,
    updateVendor,
    deleteVendor,
    getDashboardStats
} = require("../controllers/vendorController");

router.post("/add", addVendor);
router.get("/all", getAllVendors);
router.get("/stats", getDashboardStats);
router.get("/:id", getVendor);
router.put("/:id", updateVendor);
router.delete("/:id", deleteVendor);

module.exports = router;
const { spawnSync } = require("child_process");
const path = require("path");

const predict = (req, res) => {
    try {
        const data = req.body;
        const scriptPath = path.join(__dirname, "../../ml_model/predict.py");
        const result = spawnSync("python", [scriptPath, JSON.stringify(data)], { encoding: "utf-8" });

        if (result.error) {
            return res.status(500).json({ message: "Python execution failed", error: result.error.message });
        }

        const output = JSON.parse(result.stdout.trim());
        res.status(200).json(output);
    } catch (err) {
        res.status(500).json({ message: "Prediction failed", error: err.message });
    }
};

module.exports = { predict };

const { spawnSync } = require("child_process");
const path = require("path");

const projectRoot = path.resolve(__dirname, "../..");
const python = process.env.PYTHON_PATH || "python";

function runPython(script, args = [], input) {
    const scriptPath = path.join(projectRoot, "ml_model", script);
    const result = spawnSync(python, [scriptPath, ...args], {
        cwd: path.join(projectRoot, "ml_model"),
        input: input === undefined ? undefined : JSON.stringify(input),
        encoding: "utf8",
        timeout: 120000,
        maxBuffer: 16 * 1024 * 1024,
        windowsHide: true,
    });
    if (result.error) throw new Error(`Could not run Python (${result.error.code || result.error.message}).`);
    let output;
    try {
        output = JSON.parse((result.stdout || "").trim());
    } catch {
        throw new Error("The ML process returned invalid output. Check Python dependencies and logs.");
    }
    if (result.status !== 0 || output.error) throw new Error(output.error || "The ML operation failed.");
    return output;
}

const getStatus = () => runPython("predict.py", ["--status"]);
const predict = (values) => runPython("predict.py", ["--predict"], values);
const getDatasetRecords = () => runPython("predict.py", ["--records"]);
const retrain = () => runPython("train.py");

module.exports = { getStatus, predict, getDatasetRecords, retrain };

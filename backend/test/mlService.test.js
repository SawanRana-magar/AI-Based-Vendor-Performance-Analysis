const test = require("node:test");
const assert = require("node:assert/strict");
const mlService = require("../services/mlService");

const sample = {
    reliability: 80,
    quality: 90,
    leadTime: 5,
    costEfficiency: 75,
    pastPerformance: 80,
    scalability: 70,
    customerSatisfaction: 85,
    defectRate: 7,
    onTimeDelivery: 92,
    location: "India",
};

test("reports the current dataset and trained artifact", () => {
    const status = mlService.getStatus();
    assert.equal(status.modelsReady, true);
    assert.equal(status.dataset.rowsLoaded, 1100);
    assert.equal(status.training.matchesCurrentDataset, true);
});

test("loads saved pipelines and returns predictions from both models", () => {
    const result = mlService.predict(sample);
    assert.deepEqual(Object.keys(result.predictions).sort(), ["hist_gradient_boosting", "random_forest"]);
    assert.ok(result.predictions.random_forest.score >= 0 && result.predictions.random_forest.score <= 100);
    assert.ok(result.predictions.hist_gradient_boosting.score >= 0 && result.predictions.hist_gradient_boosting.score <= 100);
});

test("rejects values outside the dataset's delivery-time unit range", () => {
    assert.throws(() => mlService.predict({ ...sample, leadTime: 50 }), /between 2 and 12/);
});

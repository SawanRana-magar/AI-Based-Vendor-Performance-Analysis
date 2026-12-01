"""Generate the documented, deterministic synthetic training dataset."""
import csv
import random
from pathlib import Path

random.seed(2026)
features = ["reliability", "quality", "leadTime", "costEfficiency", "pastPerformance",
            "scalability", "customerSatisfaction", "defectRate", "onTimeDelivery"]
categories = ["Technology", "Manufacturing", "Logistics", "Healthcare", "Retail", "Finance"]
output = Path(__file__).resolve().parent.parent / "data" / "vendors.csv"
output.parent.mkdir(parents=True, exist_ok=True)

with output.open("w", newline="", encoding="utf-8") as file:
    writer = csv.writer(file)
    writer.writerow(["vendorId", "category", *features, "performanceScore"])
    for index in range(1, 301):
        quality_band = random.uniform(25, 98)
        row = {
            "reliability": random.uniform(max(0, quality_band - 20), min(100, quality_band + 15)),
            "quality": quality_band,
            "leadTime": random.uniform(5, 90),
            "costEfficiency": random.uniform(20, 100),
            "pastPerformance": random.uniform(15, 100),
            "scalability": random.uniform(20, 100),
            "customerSatisfaction": random.uniform(20, 100),
            "defectRate": random.uniform(0, 35),
            "onTimeDelivery": random.uniform(35, 100),
        }
        target = (row["reliability"] * .15 + row["quality"] * .15 +
                  row["costEfficiency"] * .15 + (100 - row["leadTime"]) * .10 +
                  row["pastPerformance"] * .10 + row["scalability"] * .10 +
                  row["customerSatisfaction"] * .10 + (100 - row["defectRate"]) * .05 +
                  row["onTimeDelivery"] * .10 + random.gauss(0, 3.5))
        writer.writerow([f"V{index:04d}", categories[(index - 1) % len(categories)],
                         *[round(row[column], 2) for column in features], round(max(0, min(100, target)), 2)])

print(f"Wrote 300 synthetic vendor rows to {output}")

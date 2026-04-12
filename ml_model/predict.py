import sys
import json

def predict_performance(data):
    """
    Calculates a weighted AI performance score for a vendor using 9 dimensions.
    """
    reliability          = float(data.get("reliability", 0))
    quality              = float(data.get("quality", 0))
    lead_time            = float(data.get("leadTime", 0))
    cost_efficiency      = float(data.get("costEfficiency", 0))
    past_performance     = float(data.get("pastPerformance", 0))
    scalability          = float(data.get("scalability", 0))
    customer_satisfaction= float(data.get("customerSatisfaction", 0))
    defect_rate          = float(data.get("defectRate", 0))
    on_time_delivery     = float(data.get("onTimeDelivery", 0))

    # Invert metrics where lower is better
    lead_time_score = 100 - lead_time
    defect_rate_score = 100 - defect_rate

    score = (
        reliability           * 0.15 +
        quality               * 0.15 +
        cost_efficiency       * 0.15 +
        lead_time_score       * 0.10 +
        past_performance      * 0.10 +
        scalability           * 0.10 +
        customer_satisfaction * 0.10 +
        defect_rate_score     * 0.05 +
        on_time_delivery      * 0.10
    )

    score = round(score, 2)

    if score >= 80:
        rating = "Excellent"
    elif score >= 60:
        rating = "Good"
    elif score >= 40:
        rating = "Average"
    else:
        rating = "Poor"

    return {
        "score": score,
        "rating": rating,
        "breakdown": {
            "reliability": reliability,
            "quality": quality,
            "cost_efficiency": cost_efficiency,
            "delivery_time": lead_time,
            "past_performance": past_performance,
            "scalability": scalability,
            "customer_satisfaction": customer_satisfaction,
            "defect_rate": defect_rate,
            "on_time_delivery": on_time_delivery
        }
    }

if __name__ == "__main__":
    try:
        input_data = json.loads(sys.argv[1])
        result = predict_performance(input_data)
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({"error": str(e)}))

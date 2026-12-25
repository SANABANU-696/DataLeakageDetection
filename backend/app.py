
from flask import Flask, request, jsonify
import joblib

from detector import detect_sensitive_data, calculate_risk
from database import get_connection, create_table


# Create Flask application
app = Flask(
    __name__,
    static_folder="../frontend",
    static_url_path=""
)


# Load the trained machine learning model
model = joblib.load("../model/data_leakage_model.pkl")


# Initialize the scan history database
create_table()


# Home page
@app.route("/")
def home():
    return app.send_static_file("index.html")


# Scan text for sensitive information
@app.route("/scan", methods=["POST"])
def scan_text():

    data = request.get_json(silent=True)

    if not isinstance(data, dict) or "text" not in data:
        return jsonify({
            "error": "Please provide valid JSON with a text field"
        }), 400

    text = data["text"]

    if not isinstance(text, str):
        return jsonify({
            "error": "Text must be a string"
        }), 400

    if not text.strip():
        return jsonify({
            "error": "Text cannot be empty"
        }), 400

    if len(text) > 10000:
        return jsonify({
            "error": "Text exceeds the maximum limit of 10000 characters"
        }), 400

    # Continue with your existing ML prediction,
    # detection, risk calculation and database code.

    # Predict whether the text is sensitive using ML
    ml_prediction = model.predict([text])[0]

    # Detect sensitive information
    findings = detect_sensitive_data(text)

    # Calculate risk level and score
    risk = calculate_risk(findings)

    # Save scan summary in SQLite database
    connection = get_connection()

    connection.execute("""
        INSERT INTO scan_history (
            total_findings,
            risk_level,
            risk_score,
            ml_prediction
        )
        VALUES (?, ?, ?, ?)
    """, (
        len(findings),
        risk["risk_level"],
        risk["risk_score"],
        ml_prediction
    ))

    connection.commit()
    connection.close()

    # Send scan results to frontend
    return jsonify({
        "findings": findings,
        "total_findings": len(findings),
        "ml_prediction": ml_prediction,
        "risk": risk
    })


# Get scan history
@app.route("/history", methods=["GET"])
def get_scan_history():

    connection = get_connection()

    rows = connection.execute("""
        SELECT
            id,
            total_findings,
            risk_level,
            risk_score,
            ml_prediction,
            datetime(scan_date, '+5 hours', '+30 minutes') AS scan_date
        FROM scan_history
        ORDER BY id DESC
    """).fetchall()

    history = [dict(row) for row in rows]

    connection.close()

    return jsonify({
        "history": history,
        "total_scans": len(history)
    })

# Get live dashboard statistics
@app.route("/stats", methods=["GET"])
def get_dashboard_stats():

    connection = get_connection()

    stats = connection.execute("""
        SELECT
            COUNT(*) AS total_scans,
            COALESCE(SUM(total_findings), 0) AS total_findings,
            COALESCE(
                SUM(
                    CASE
                        WHEN risk_level IN ('High', 'Critical')
                        THEN 1
                        ELSE 0
                    END
                ), 0
            ) AS high_risk_scans
        FROM scan_history
    """).fetchone()

    connection.close()

    return jsonify({
        "total_scans": stats["total_scans"],
        "total_findings": stats["total_findings"],
        "high_risk_scans": stats["high_risk_scans"]
    })

# Get analytics data for charts
@app.route("/analytics", methods=["GET"])
def get_analytics():

    connection = get_connection()

    # Count scans in each risk category
    risk_data = connection.execute("""
        SELECT
            risk_level,
            COUNT(*) AS scan_count
        FROM scan_history
        GROUP BY risk_level
    """).fetchall()

    # Count findings by risk category
    findings_data = connection.execute("""
        SELECT
            risk_level,
            COALESCE(SUM(total_findings), 0) AS findings_count
        FROM scan_history
        GROUP BY risk_level
    """).fetchall()

    connection.close()

    return jsonify({
        "risk_distribution": {
            row["risk_level"]: row["scan_count"]
            for row in risk_data
        },
        "findings_distribution": {
            row["risk_level"]: row["findings_count"]
            for row in findings_data
        }
    })




# Start the application
if __name__ == "__main__":
    app.run(debug=True)

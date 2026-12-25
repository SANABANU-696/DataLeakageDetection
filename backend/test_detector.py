

from detector import detect_sensitive_data, calculate_risk

sample_text = """
Contact: sana@example.com
Mobile: 9876543210
"""

# Detect sensitive information
results = detect_sensitive_data(sample_text)

# Calculate risk
risk = calculate_risk(results)

print("Detection Results:")
print(results)

print("\nRisk Assessment:")
print(risk)


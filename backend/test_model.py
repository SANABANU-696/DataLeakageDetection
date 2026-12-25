import joblib

# Load the trained model
model = joblib.load("model/data_leakage_model.pkl")

# New sentences for testing
samples = [
    "Please share the confidential customer details",
    "We are going to college tomorrow"
]

# Predict the results
predictions = model.predict(samples)

# Display predictions
for text, prediction in zip(samples, predictions):
    print("Text:", text)
    print("Prediction:", prediction)
    print()
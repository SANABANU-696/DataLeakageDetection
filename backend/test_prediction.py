
import joblib

# Load our saved ML model
model = joblib.load("model/data_leakage_model.pkl")

# New sample sentences
test_texts = [
    "The customer email is alex@gmail.com",
    "We have a team meeting tomorrow"
]

# Predict the category
predictions = model.predict(test_texts)

# Display results
print("ML MODEL PREDICTIONS")
print("--------------------")

for text, prediction in zip(test_texts, predictions):
    print("\nText:", text)
    print("Prediction:", prediction)

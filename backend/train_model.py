
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import classification_report
from sklearn.pipeline import Pipeline


# Load the dataset
data = pd.read_csv("dataset/data.csv")

# Separate text and labels
X = data["text"]
y = data["label"]

# Split data into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Create the machine learning pipeline
model = Pipeline([
    ("tfidf", TfidfVectorizer()),
    ("classifier", MultinomialNB())
])

# Train the model
model.fit(X_train, y_train)

# Check model accuracy
accuracy = model.score(X_test, y_test)

print("Model Training Completed!")
print("Model Accuracy:", accuracy)
print("\nClassification Report:")
print(classification_report(y_test, model.predict(X_test)))

# Save the trained model
joblib.dump(model, "model/data_leakage_model.pkl")

print("Model saved successfully!")

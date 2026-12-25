
import requests

url = "http://127.0.0.1:5000/scan"

sample_text = """
Contact: sana@example.com
Mobile: 9876543210
"""

response = requests.post(url, json={"text": sample_text})

print("API Response:")
print(response.json())

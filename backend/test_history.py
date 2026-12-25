
from database import get_connection

# Connect to the database
connection = get_connection()

# Retrieve saved scan records
rows = connection.execute(
    "SELECT * FROM scan_history ORDER BY id DESC"
).fetchall()

print("Total saved scans:", len(rows))

for row in rows:
    print(dict(row))

connection.close()

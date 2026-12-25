
import sqlite3

# Database file name
DATABASE_NAME = "data_leakage.db"


# Connect to the database
def get_connection():
    connection = sqlite3.connect(DATABASE_NAME)
    connection.row_factory = sqlite3.Row
    return connection


# Create scan history table
def create_table():
    connection = get_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS scan_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            total_findings INTEGER NOT NULL,
            risk_level TEXT NOT NULL,
            risk_score INTEGER NOT NULL,
            ml_prediction TEXT NOT NULL,
            scan_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()


if __name__ == "__main__":
    connection = get_connection()

    tables = connection.execute(
        "SELECT name FROM sqlite_master WHERE type='table'"
    ).fetchall()

    print("Tables available in database:")

    for table in tables:
        print(table["name"])

    connection.close()




import sqlite3
import getpass
from app.core.security import hash_password

email = input("Enter login email: ").strip()
new_password = getpass.getpass("Enter new password: ")
confirm_password = getpass.getpass("Confirm new password: ")

if new_password != confirm_password:
    print("Passwords do not match.")
    exit()

if len(new_password) < 8:
    print("Password must be at least 8 characters.")
    exit()

conn = sqlite3.connect("ems.db")
cursor = conn.cursor()

cursor.execute(
    "UPDATE users SET hashed_password = ? WHERE email = ?",
    (hash_password(new_password), email)
)

if cursor.rowcount == 1:
    conn.commit()
    print("Password reset successfully!")
else:
    print("User not found. Check the email address.")

conn.close()
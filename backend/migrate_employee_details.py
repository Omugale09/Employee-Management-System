
from sqlalchemy import inspect

from app.db.session import engine


NEW_COLUMNS = {
    "employee_code": "VARCHAR(30)",
    "date_of_birth": "DATE",
    "gender": "VARCHAR(30)",
    "address": "VARCHAR(500)",
    "employment_type": "VARCHAR(30)",
    "hire_date": "DATE",
    "work_location": "VARCHAR(150)",
    "reporting_manager": "VARCHAR(150)",
    "emergency_contact_name": "VARCHAR(150)",
    "emergency_contact_relationship": "VARCHAR(50)",
    "emergency_contact_phone": "VARCHAR(20)",
    "emergency_contact_address": "VARCHAR(500)",
    "highest_qualification": "VARCHAR(150)",
    "institution": "VARCHAR(200)",
    "previous_company": "VARCHAR(200)",
    "years_experience": "FLOAT",
    "skills": "JSON",
}


def migrate():
    inspector = inspect(engine)

    if not inspector.has_table("employees"):
        print("Employees table does not exist.")
        print("Start the backend once to create the existing tables.")
        return

    existing_columns = {
        column["name"]
        for column in inspector.get_columns("employees")
    }

    with engine.begin() as connection:
        for column_name, column_type in NEW_COLUMNS.items():
            if column_name not in existing_columns:
                connection.exec_driver_sql(
                    f"ALTER TABLE employees "
                    f"ADD COLUMN {column_name} {column_type}"
                )
                print(f"Added column: {column_name}")
            else:
                print(f"Already exists: {column_name}")

        connection.exec_driver_sql(
            """
            CREATE UNIQUE INDEX IF NOT EXISTS
            ix_employees_employee_code
            ON employees (employee_code)
            """
        )

        connection.exec_driver_sql(
            """
            UPDATE employees
            SET skills = '[]'
            WHERE skills IS NULL
            """
        )

    print("\nEmployee database migration completed.")


if __name__ == "__main__":
    migrate()

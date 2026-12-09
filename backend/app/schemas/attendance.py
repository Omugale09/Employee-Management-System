
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict


class AttendanceRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    employee_id: int
    attendance_date: date
    check_in: datetime
    check_out: datetime | None
    status: str
    created_at: datetime


class AttendanceAdminRead(AttendanceRead):
    employee_name: str
    employee_email: str

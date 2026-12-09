from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class LeaveCreate(BaseModel):
    leave_type: str = Field(min_length=2, max_length=50)
    start_date: date
    end_date: date
    reason: str = Field(min_length=5, max_length=2000)


class LeaveReview(BaseModel):
    status: str
    admin_remarks: str | None = Field(default=None, max_length=2000)


class LeaveRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    employee_id: int
    leave_type: str
    start_date: date
    end_date: date
    reason: str
    status: str
    admin_remarks: str | None
    reviewed_by: int | None
    reviewed_at: datetime | None
    created_at: datetime


class LeaveAdminRead(LeaveRead):
    employee_name: str
    employee_email: str
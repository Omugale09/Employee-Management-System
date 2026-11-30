from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.core.dependencies import require_roles

from app.models.employee import Employee
from app.models.department import Department
from app.models.attendance import Attendance
from app.models.leave import Leave


router = APIRouter(
    prefix="/api/v1/reports",
    tags=["Reports"],
)


def validate_dates(start_date, end_date):
    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date",
        )


# REPORT OVERVIEW
@router.get("/overview")
def get_report_overview(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "hr")),
):
    validate_dates(start_date, end_date)

    # Employee statistics
    total_employees = db.scalar(
        select(func.count(Employee.id))
    ) or 0

    active_employees = db.scalar(
        select(func.count(Employee.id)).where(
            Employee.employment_status == "active"
        )
    ) or 0

    inactive_employees = db.scalar(
        select(func.count(Employee.id)).where(
            Employee.employment_status == "inactive"
        )
    ) or 0

    total_departments = db.scalar(
        select(func.count(Department.id))
    ) or 0

    # Attendance statistics
    attendance_query = select(Attendance)

    if start_date:
        attendance_query = attendance_query.where(
            Attendance.attendance_date >= start_date
        )

    if end_date:
        attendance_query = attendance_query.where(
            Attendance.attendance_date <= end_date
        )

    attendance_query = attendance_query.subquery()

    total_attendance = db.scalar(
        select(func.count()).select_from(attendance_query)
    ) or 0

    completed_attendance = db.scalar(
        select(func.count()).select_from(attendance_query).where(
            attendance_query.c.check_out.is_not(None)
        )
    ) or 0

    pending_checkout = total_attendance - completed_attendance

    # Leave statistics
    leave_query = select(
        Leave.status,
        func.count(Leave.id),
    )

    if start_date:
        leave_query = leave_query.where(
            Leave.end_date >= start_date
        )

    if end_date:
        leave_query = leave_query.where(
            Leave.start_date <= end_date
        )

    leave_query = leave_query.group_by(Leave.status)

    leave_counts = {
        "pending": 0,
        "approved": 0,
        "rejected": 0,
        "cancelled": 0,
    }

    for leave_status, count in db.execute(leave_query).all():
        leave_counts[leave_status] = count

    # Department-wise employee distribution
    department_query = (
        select(
            Department.id,
            Department.name,
            func.count(Employee.id).label("employee_count"),
        )
        .outerjoin(
            Employee,
            Employee.department_id == Department.id,
        )
        .group_by(Department.id, Department.name)
        .order_by(Department.name)
    )

    department_breakdown = [
        {
            "department_id": department_id,
            "department_name": department_name,
            "employee_count": employee_count,
        }
        for department_id, department_name, employee_count
        in db.execute(department_query).all()
    ]

    return {
        "employees": {
            "total": total_employees,
            "active": active_employees,
            "inactive": inactive_employees,
        },
        "departments": {
            "total": total_departments,
            "distribution": department_breakdown,
        },
        "attendance": {
            "total_records": total_attendance,
            "completed": completed_attendance,
            "pending_checkout": pending_checkout,
        },
        "leaves": leave_counts,
        "filters": {
            "start_date": start_date,
            "end_date": end_date,
        },
    }


# ATTENDANCE REPORT
@router.get("/attendance")
def get_attendance_report(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "hr")),
):
    validate_dates(start_date, end_date)

    statement = (
        select(Attendance, Employee)
        .join(Employee, Attendance.employee_id == Employee.id)
    )

    if start_date:
        statement = statement.where(
            Attendance.attendance_date >= start_date
        )

    if end_date:
        statement = statement.where(
            Attendance.attendance_date <= end_date
        )

    statement = statement.order_by(
        Attendance.attendance_date.desc()
    )

    records = db.execute(statement).all()

    return [
        {
            "id": attendance.id,
            "employee_id": employee.id,
            "employee_name": (
                f"{employee.first_name} {employee.last_name}"
            ),
            "employee_email": employee.email,
            "attendance_date": attendance.attendance_date,
            "check_in": attendance.check_in,
            "check_out": attendance.check_out,
            "status": attendance.status,
        }
        for attendance, employee in records
    ]


# LEAVE REPORT
@router.get("/leaves")
def get_leave_report(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    leave_status: str | None = Query(
        default=None,
        pattern="^(pending|approved|rejected|cancelled)$",
    ),
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "hr")),
):
    validate_dates(start_date, end_date)

    statement = (
        select(Leave, Employee)
        .join(Employee, Leave.employee_id == Employee.id)
    )

    if start_date:
        statement = statement.where(
            Leave.end_date >= start_date
        )

    if end_date:
        statement = statement.where(
            Leave.start_date <= end_date
        )

    if leave_status:
        statement = statement.where(
            Leave.status == leave_status
        )

    statement = statement.order_by(Leave.created_at.desc())

    records = db.execute(statement).all()

    return [
        {
            "id": leave.id,
            "employee_id": employee.id,
            "employee_name": (
                f"{employee.first_name} {employee.last_name}"
            ),
            "employee_email": employee.email,
            "leave_type": leave.leave_type,
            "start_date": leave.start_date,
            "end_date": leave.end_date,
            "reason": leave.reason,
            "status": leave.status,
            "admin_remarks": leave.admin_remarks,
            "created_at": leave.created_at,
        }
        for leave, employee in records
    ]
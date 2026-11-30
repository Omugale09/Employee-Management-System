
from datetime import date, datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.core.dependencies import require_roles
from app.models.user import User
from app.models.employee import Employee
from app.models.leave import Leave
from app.schemas.leave import (
    LeaveCreate,
    LeaveReview,
    LeaveRead,
    LeaveAdminRead,
)

router = APIRouter(
    prefix="/api/v1/leaves",
    tags=["Leave Management"],
)


def get_employee_for_user(db: Session, user: User):
    employee = db.scalar(
        select(Employee).where(Employee.email == user.email)
    )

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee record not found for this account",
        )

    return employee


# EMPLOYEE: APPLY FOR LEAVE
@router.post(
    "/",
    response_model=LeaveRead,
    status_code=status.HTTP_201_CREATED,
)
def apply_for_leave(
    data: LeaveCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("employee")),
):
    employee = get_employee_for_user(db, current_user)

    if data.end_date < data.start_date:
        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date",
        )

    if data.start_date < date.today():
        raise HTTPException(
            status_code=400,
            detail="Leave cannot start in the past",
        )

    # Prevent overlapping pending or approved leave requests.
    overlapping_leave = db.scalar(
        select(Leave).where(
            Leave.employee_id == employee.id,
            Leave.status.in_(["pending", "approved"]),
            Leave.start_date <= data.end_date,
            Leave.end_date >= data.start_date,
        )
    )

    if overlapping_leave:
        raise HTTPException(
            status_code=409,
            detail="You already have a pending or approved leave request for these dates",
        )

    leave = Leave(
        employee_id=employee.id,
        leave_type=data.leave_type.strip(),
        start_date=data.start_date,
        end_date=data.end_date,
        reason=data.reason.strip(),
        status="pending",
    )

    db.add(leave)
    db.commit()
    db.refresh(leave)

    return leave


# EMPLOYEE: VIEW OWN LEAVE HISTORY
@router.get(
    "/me",
    response_model=list[LeaveRead],
)
def get_my_leaves(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("employee")),
):
    employee = get_employee_for_user(db, current_user)

    return db.scalars(
        select(Leave)
        .where(Leave.employee_id == employee.id)
        .order_by(Leave.created_at.desc())
    ).all()


# EMPLOYEE: CANCEL PENDING LEAVE
@router.patch(
    "/{leave_id}/cancel",
    response_model=LeaveRead,
)
def cancel_leave(
    leave_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("employee")),
):
    employee = get_employee_for_user(db, current_user)

    leave = db.scalar(
        select(Leave).where(
            Leave.id == leave_id,
            Leave.employee_id == employee.id,
        )
    )

    if leave is None:
        raise HTTPException(
            status_code=404,
            detail="Leave request not found",
        )

    if leave.status != "pending":
        raise HTTPException(
            status_code=400,
            detail="Only pending leave requests can be cancelled",
        )

    leave.status = "cancelled"

    db.commit()
    db.refresh(leave)

    return leave


# ADMIN / HR: VIEW ALL LEAVE REQUESTS
@router.get(
    "/",
    response_model=list[LeaveAdminRead],
)
def get_all_leaves(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "hr")),
):
    records = db.execute(
        select(Leave, Employee)
        .join(Employee, Leave.employee_id == Employee.id)
        .order_by(Leave.created_at.desc())
    ).all()

    return [
        {
            "id": leave.id,
            "employee_id": leave.employee_id,
            "leave_type": leave.leave_type,
            "start_date": leave.start_date,
            "end_date": leave.end_date,
            "reason": leave.reason,
            "status": leave.status,
            "admin_remarks": leave.admin_remarks,
            "reviewed_by": leave.reviewed_by,
            "reviewed_at": leave.reviewed_at,
            "created_at": leave.created_at,
            "employee_name": (
                f"{employee.first_name} {employee.last_name}"
            ),
            "employee_email": employee.email,
        }
        for leave, employee in records
    ]


# ADMIN / HR: APPROVE OR REJECT LEAVE
@router.patch(
    "/{leave_id}/review",
    response_model=LeaveRead,
)
def review_leave(
    leave_id: int,
    data: LeaveReview,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "hr")),
):
    if data.status not in ["approved", "rejected"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be approved or rejected",
        )

    leave = db.get(Leave, leave_id)

    if leave is None:
        raise HTTPException(
            status_code=404,
            detail="Leave request not found",
        )

    if leave.status != "pending":
        raise HTTPException(
            status_code=400,
            detail="Only pending leave requests can be reviewed",
        )

    leave.status = data.status
    leave.admin_remarks = (
        data.admin_remarks.strip()
        if data.admin_remarks
        else None
    )
    leave.reviewed_by = current_user.id
    leave.reviewed_at = datetime.now()

    db.commit()
    db.refresh(leave)

    return leave

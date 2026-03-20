import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import AddEmployee from "./AddEmployee";

const Employees = () => {
  const { user, companies, updateEmployeeInCompany, refreshDashboardData } = useAuth();
  const navigate = useNavigate();
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState('');
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // Auto-refresh for "Live" experience
  React.useEffect(() => {
    const interval = setInterval(() => {
      if (refreshDashboardData) refreshDashboardData();
    }, 8000);
    return () => clearInterval(interval);
  }, [refreshDashboardData]);

  // Edit Mode State
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  const isHR = user?.type === "hr" || user?.type === "company";
  const isAdmin = user?.role === 'admin' && !user?.companyId; // Super Admin check

  // Flatten all employees from all companies into one list but filter based on permissions
  const allEmployees = React.useMemo(() => {
    let emps = [];
    companies.forEach(comp => {
      // HR: Only show own company
      if (user?.type === 'hr' && String(comp.id) !== String(user.companyId)) {
        return;
      }

      // Employee: Only show own company (and later filter by dept)
      if (user?.type === 'employee' && String(comp.id) !== String(user.companyId)) {
        return;
      }

      if (comp.employeeAccounts) {
        comp.employeeAccounts.forEach(emp => {
          emps.push({
            ...emp,
            companyName: comp.name,
            companyId: comp.id,
            designation: emp.designation || "Employee",
            department: emp.department || "General",
            joinDate: emp.createdDate || "N/A",
            salary: emp.salary || "N/A",
            certificates: emp.certificates || 0,
            status: emp.status || "Active"
          });
        });
      }
    });
    return emps;
  }, [companies, user]);

  const filteredEmployees = allEmployees.filter((emp) => {
    // Employee View Restriction: Only see same department
    if (user?.type === 'employee' && emp.department !== user.department) {
      return false;
    }

    const matchesSearch =
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.department.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCompany = selectedCompany ? emp.companyId === parseInt(selectedCompany) : true;

    return matchesSearch && matchesCompany;
  });

  const handleDeleteEmployee = (id) => {
    if (window.confirm("Are you sure you want to remove this employee?")) {
      // In real app, call delete API here (useAuth().removeEmployeeFromCompany)
      alert("Please implement delete API connection in Employees.jsx");
    }
  };

  const handleViewDetails = (employee) => {
    setSelectedEmployee(employee);
    setEditForm(employee); // Reset edit form
    setIsEditing(false);   // Reset edit mode
  };

  const handleEditClick = () => {
    setEditForm(selectedEmployee);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditForm(selectedEmployee);
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleSaveEdit = async () => {
    if (!editForm.name || !editForm.email) {
      alert("Name and Email are required");
      return;
    }

    console.log("Saving employee:", editForm);
    const result = await updateEmployeeInCompany(editForm.companyId, editForm.id, editForm);

    if (result) {
      alert("Employee updated successfully!");
      setSelectedEmployee({ ...editForm, ...result }); // Update view
      setIsEditing(false);
    } else {
      alert("Failed to update employee");
    }
  };

  if (showAddForm && isHR) {
    return (
      <div>
        <button
          onClick={() => setShowAddForm(false)}
          className="btn btn-secondary mb-3"
        >
          <i className="bi bi-arrow-left"></i> Back to Employee List
        </button>
        <AddEmployee />
      </div>
    );
  }

  if (selectedEmployee) {
    return (
      <div>
        <button
          onClick={() => setSelectedEmployee(null)}
          className="btn btn-secondary mb-3"
        >
          <i className="bi bi-arrow-left"></i> Back to Employee List
        </button>
        <div className="row">
          <div className="col-md-8">
            <div className="card shadow-sm mb-4 border-0" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }}>
              <div className="card-header border-bottom py-3 d-flex justify-content-between align-items-center" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                <h5 className="mb-0 fw-bold text-primary"><i className="bi bi-person-lines-fill me-2"></i>Employee Details</h5>
                {isHR && !isEditing && (
                  <button className="btn btn-sm btn-outline-primary fw-bold" onClick={handleEditClick}>
                    <i className="bi bi-pencil me-1"></i> Edit
                  </button>
                )}
                {isEditing && (
                  <div>
                    <button className="btn btn-sm btn-outline-danger me-2" onClick={handleCancelEdit}>Cancel</button>
                    <button className="btn btn-sm btn-success fw-bold" onClick={handleSaveEdit}>Save</button>
                  </div>
                )}
              </div>
              <div className="card-body p-4">
                <div className="row mb-4">
                  <div className="col-md-6">
                    <h6 className="text-uppercase small fw-bold" style={{ color: 'var(--text-muted)' }}>Full Name</h6>
                    {isEditing ? (
                      <input type="text" className="form-control" name="name" value={editForm.name} onChange={handleEditChange} style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', borderColor: 'var(--border-color)' }} />
                    ) : (
                      <p className="lead fw-bold mb-0" style={{ color: 'var(--text-main)' }}>{selectedEmployee.name}</p>
                    )}
                  </div>
                  <div className="col-md-6">
                    <h6 className="text-uppercase small fw-bold" style={{ color: 'var(--text-muted)' }}>Email</h6>
                    {isEditing ? (
                      <input type="email" className="form-control" name="email" value={editForm.email} onChange={handleEditChange} style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', borderColor: 'var(--border-color)' }} />
                    ) : (
                      <p className="mb-0" style={{ color: 'var(--text-main)' }}>{selectedEmployee.email}</p>
                    )}
                  </div>
                </div>
                <div className="row mb-4">
                  <div className="col-md-6">
                    <h6 className="text-uppercase small fw-bold" style={{ color: 'var(--text-muted)' }}>Designation</h6>
                    {isEditing ? (
                      <input type="text" className="form-control" name="designation" value={editForm.designation} onChange={handleEditChange} style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', borderColor: 'var(--border-color)' }} />
                    ) : (
                      <p className="mb-0" style={{ color: 'var(--text-main)' }}>{selectedEmployee.designation}</p>
                    )}
                  </div>
                  <div className="col-md-6">
                    <h6 className="text-uppercase small fw-bold" style={{ color: 'var(--text-muted)' }}>Department</h6>
                    {isEditing ? (
                      <input type="text" className="form-control" name="department" value={editForm.department} onChange={handleEditChange} style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', borderColor: 'var(--border-color)' }} />
                    ) : (
                      <p className="mb-0" style={{ color: 'var(--text-main)' }}>{selectedEmployee.department}</p>
                    )}
                  </div>
                </div>
                <div className="row mb-4">
                  <div className="col-md-6">
                    <h6 className="text-uppercase small fw-bold" style={{ color: 'var(--text-muted)' }}>Join Date</h6>
                    {isEditing ? (
                      <input type="date" className="form-control" name="joinDate" value={editForm.joinDate} onChange={handleEditChange} style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', borderColor: 'var(--border-color)' }} />
                    ) : (
                      <p className="mb-0" style={{ color: 'var(--text-main)' }}>{selectedEmployee.joinDate}</p>
                    )}
                  </div>
                  <div className="col-md-6">
                    <h6 className="text-uppercase small fw-bold" style={{ color: 'var(--text-muted)' }}>Salary</h6>
                    {isEditing ? (
                      <input type="number" className="form-control" name="salary" value={editForm.salary} onChange={handleEditChange} style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', borderColor: 'var(--border-color)' }} />
                    ) : (
                      <p className="fw-bold text-success mb-0" style={{ fontSize: '1.1rem' }}>{selectedEmployee.salary}</p>
                    )}
                  </div>
                </div>
                <div className="row">
                  <div className="col-md-12">
                    <h6 className="text-uppercase small fw-bold" style={{ color: 'var(--text-muted)' }}>Status</h6>
                    {isEditing ? (
                      <select className="form-select" name="status" value={editForm.status} onChange={handleEditChange} style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', borderColor: 'var(--border-color)' }}>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Probation">Probation</option>
                      </select>
                    ) : (
                      <span
                        className={`badge px-3 py-2 ${selectedEmployee.status === "Active"
                          ? "bg-success-subtle text-success border border-success"
                          : "bg-warning-subtle text-warning border border-warning"
                          }`}
                      >
                        {selectedEmployee.status}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card shadow-sm mb-4 border-0" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }}>
              <div className="card-header border-bottom py-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                <h5 className="mb-0 fw-bold text-info"><i className="bi bi-award me-2"></i>Certificates</h5>
              </div>
              <div className="card-body p-4 text-center">
                <div className="mb-3">
                  <i className="bi bi-patch-check-fill text-info display-4 opacity-50"></i>
                </div>
                <p className="text-muted mb-3">
                  Total Certificates:{" "}
                  <strong className="text-info fs-4 ms-2">
                    {selectedEmployee.certificates}
                  </strong>
                </p>
                <button className="btn btn-outline-info w-100">
                  <i className="bi bi-file-earmark-pdf me-2"></i> View Certificates
                </button>
              </div>
            </div>

            {/* Password Management Update */}
            {isHR && (
              <div className="card shadow-sm border-start border-warning border-5" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }}>
                <div className="card-header py-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                  <h5 className="mb-0 fw-bold text-warning"><i className="bi bi-shield-lock me-2"></i>Security Settings</h5>
                </div>
                <div className="card-body p-4">
                  <div className="mb-0">
                    <label className="form-label small fw-bold" style={{ color: 'var(--text-muted)' }}>Update Password</label>
                    <div className="input-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="New Password"
                        id="newPasswordInput"
                        style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', borderColor: 'var(--border-color)' }}
                      />
                      <button
                        className="btn btn-outline-warning"
                        type="button"
                        onClick={async () => {
                          const newPass = document.getElementById('newPasswordInput').value;
                          if (newPass) {
                            // Update password via updateEmployeeInCompany
                            const res = await updateEmployeeInCompany(selectedEmployee.companyId, selectedEmployee.id, { password: newPass });
                            if (res) alert(`Password updated successfully.`);
                            else alert("Failed to update password");
                          } else {
                            alert("Please enter a password");
                          }
                        }}
                      >
                        Update
                      </button>
                    </div>
                    <small className="d-block mt-2" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>*Changes reflect immediately for the employee.</small>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid pb-3" style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', paddingTop: '60px' }}>
      <div className="row mb-4 align-items-center">
        <div className="col-md-5">
          <div className="d-flex align-items-center gap-3">
            <h1 className="mb-0">Employees</h1>
            <span className="badge bg-danger d-flex align-items-center gap-1 pulse-slow" style={{ fontSize: '0.8rem', height: 'fit-content', padding: '0.4rem 0.6rem' }}>
              <span className="rounded-circle bg-white" style={{ width: '6px', height: '6px' }}></span>
              LIVE
            </span>
          </div>
        </div>
        <div className="col-md-7 text-end d-flex justify-content-end align-items-center gap-2">
          <select
            className="form-select form-select-sm"
            style={{ width: '200px' }}
            value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value)}
          >
            <option value="">-- All Companies --</option>
            {companies.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {isHR && (
            <>
              <button
                onClick={() => navigate('/hr/leave')}
                className="btn btn-outline-primary me-2"
              >
                <i className="bi bi-calendar-check-fill"></i> Manage Leaves
              </button>
              <button
                onClick={() => setShowAddForm(true)}
                className="btn btn-primary"
              >
                <i className="bi bi-plus-circle"></i> Add New Employee
              </button>
            </>
          )}
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <input
            type="text"
            className="form-control"
            placeholder="Search by name, email, or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="card shadow-sm flex-grow-1" style={{ minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <div className="card-header bg-primary text-white">
          <h5 className="mb-0">Employee Directory ({filteredEmployees.length})</h5>
        </div>
        <div className="card-body p-0 flex-grow-1" style={{ overflow: 'hidden' }}>
          <div className="table-responsive h-100">
            <table className="table table-hover mb-0 sticky-top">
              <thead className="table-light sticky-top" style={{ zIndex: 1, top: 0 }}>
                <tr>
                  <th>Name</th>
                  <th>Company</th>
                  <th>Designation</th>
                  <th>Department</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Salary</th>
                  <th>Certificates</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id}>
                    <td className="fw-bold">{emp.name}</td>
                    <td><small className="text-muted">{emp.companyName}</small></td>
                    <td>{emp.designation}</td>
                    <td>{emp.department}</td>
                    <td>{emp.email}</td>
                    <td>
                      <span
                        className={`badge ${emp.status === "Active"
                          ? "bg-success"
                          : "bg-warning"
                          }`}
                      >
                        {emp.status}
                      </span>
                    </td>
                    <td>{emp.salary}</td>
                    <td>
                      <span className="badge bg-info">{emp.certificates}</span>
                    </td>
                    <td>
                      <button
                        onClick={() => handleViewDetails(emp)}
                        className="btn btn-sm btn-info me-2"
                        title="View Details"
                      >
                        <i className="bi bi-eye"></i>
                      </button>
                      {isHR && (
                        <>
                          <button
                            onClick={() => handleDeleteEmployee(emp.id)}
                            className="btn btn-sm btn-danger"
                            title="Delete"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Employees;

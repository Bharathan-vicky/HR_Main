import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { API_URL } from '../../config';
import { FaPlus, FaTasks, FaUserCheck, FaProjectDiagram, FaCalendarAlt, FaSpinner, FaTimes } from 'react-icons/fa';


const ProjectManagement = () => {
    const { user, companies } = useAuth();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showProjectModal, setShowProjectModal] = useState(false);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [selectedProject, setSelectedProject] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [projectTasks, setProjectTasks] = useState({});

    // Form States
    const [newProject, setNewProject] = useState({ title: '', description: '', deadline: '', techStack: '', teamMembers: [] });
    const [newTask, setNewTask] = useState({ title: '', description: '', assignedTo: '', dueDate: '' });

    // Fetch Projects
    const fetchProjects = async () => {
        if (!user?.companyId) return;
        // Only set loading on first fetch
        if (projects.length === 0) setLoading(true);
        try {
            const res = await fetch(`${API_URL}/projects/${user.companyId}`);
            if (res.ok) {
                const data = await res.json();
                setProjects(data);
                data.forEach(p => fetchProjectTasks(p.id));
            }
        } catch (error) {
            console.error("Error fetching projects:", error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch Tasks for a specific project
    const fetchProjectTasks = async (projectId) => {
        try {
            const res = await fetch(`${API_URL}/tasks/project/${projectId}`);
            if (res.ok) {
                const data = await res.json();
                setProjectTasks(prev => ({ ...prev, [projectId]: data }));
            }
        } catch (error) {
            console.error("Error fetching tasks:", error);
        }
    };

    // Auto-refresh data for "Live" experience
    useEffect(() => {
        fetchProjects(); // Initial fetch
        const interval = setInterval(fetchProjects, 5000); // 5s poll
        return () => clearInterval(interval);
    }, [user?.companyId]);

    // Get Employees for dropdown (Keep this for static data like employee list)
    useEffect(() => {
        if (companies && user?.companyId) {
            const myCompany = companies.find(c => c.id === parseInt(user.companyId));
            if (myCompany && myCompany.employeeAccounts) {
                setEmployees(myCompany.employeeAccounts);
            }
        }
    }, [user, companies]);

    // Handle Create Project
    const handleCreateProject = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_URL}/projects`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...newProject,
                    companyId: user.companyId,
                    createdBy: user.name
                })
            });
            if (res.ok) {
                fetchProjects();
                setShowProjectModal(false);
                setNewProject({ title: '', description: '', deadline: '', techStack: '', teamMembers: [] });
            }
        } catch (error) {
            console.error("Error creating project:", error);
        }
    };

    // Handle Team Member Selection & Role Update
    const toggleTeamMember = (empId) => {
        setNewProject(prev => {
            const members = prev.teamMembers || [];
            if (members.find(m => m.id === empId)) {
                return { ...prev, teamMembers: members.filter(m => m.id !== empId) };
            } else {
                return { ...prev, teamMembers: [...members, { id: empId, role: '' }] };
            }
        });
    };

    const updateMemberRole = (empId, role) => {
        setNewProject(prev => ({
            ...prev,
            teamMembers: prev.teamMembers.map(m => m.id === empId ? { ...m, role } : m)
        }));
    };

    // Handle Assign Task
    const handleAssignTask = async (e) => {
        e.preventDefault();
        if (!selectedProject) return;

        const assignedEmp = employees.find(e => e.id === parseInt(newTask.assignedTo));

        try {
            const res = await fetch(`${API_URL}/project-tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...newTask,
                    projectId: selectedProject.id,
                    projectTitle: selectedProject.title,
                    assignedToName: assignedEmp?.name || 'Unknown',
                    assignedBy: user.name
                })
            });
            if (res.ok) {
                fetchProjectTasks(selectedProject.id);
                setShowTaskModal(false);
                setNewTask({ title: '', description: '', assignedTo: '', dueDate: '' });
            }
        } catch (error) {
            console.error("Error assigning task:", error);
        }
    };

    const openTaskModal = (project) => {
        setSelectedProject(project);
        setShowTaskModal(true);
    };

    const calculateProgress = (projectId) => {
        const tasks = projectTasks[projectId];
        if (!tasks || tasks.length === 0) return 0;
        const completed = tasks.filter(t => t.status === 'Completed').length;
        return Math.round((completed / tasks.length) * 100);
    };

    return (
        <div className="container-fluid pt-5 pb-4 h-100" style={{ overflowY: 'auto' }}>
            {/* Header section */}
            <div className="d-flex justify-content-between align-items-center mb-5">
                <div className="d-flex align-items-center gap-3">
                    <h1 className="display-5 fw-bold mb-0" style={{ color: 'var(--text-main)', letterSpacing: '-1px' }}>Project Management</h1>
                    <span className="badge bg-danger d-flex align-items-center gap-1 pulse-slow" style={{ fontSize: '0.8rem', height: 'fit-content', padding: '0.5rem 0.8rem' }}>
                        <span className="rounded-circle bg-white" style={{ width: '8px', height: '8px' }}></span>
                        LIVE
                    </span>
                </div>
                <button className="btn btn-primary shadow-sm px-4 rounded-pill" onClick={() => setShowProjectModal(true)} style={{ marginTop: '25px' }}>
                    <FaPlus className="me-2" /> Create Project
                </button>
            </div>

            {/* Content section */}
            {loading ? (
                <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
                    <FaSpinner className="spinner-border text-primary" />
                </div>
            ) : (
                <div className="row g-4 pb-5">
                    {projects.map(project => (
                        <div className="col-xl-4 col-lg-6 col-md-12" key={project.id}>
                            <div className="card glass-card h-100 border-0 shadow-sm overflow-hidden">
                                <div className="card-body">
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <h4 className="fw-bold mb-0" style={{ color: 'var(--text-main)' }}>{project.title}</h4>
                                        <span className={`badge ${project.status === 'Completed' ? 'bg-success' : 'bg-primary'}`}>
                                            {project.status}
                                        </span>
                                    </div>
                                    <p className="text-muted mb-4">{project.description}</p>

                                    {project.techStack && (
                                        <div className="mb-3">
                                            <small className="text-muted fw-bold">Stack:</small> <span className="badge bg-secondary">{project.techStack}</span>
                                        </div>
                                    )}

                                    <div className="mb-3">
                                        <div className="d-flex justify-content-between mb-1">
                                            <span className="small fw-bold text-muted">Progress</span>
                                            <span className="small fw-bold text-primary">{calculateProgress(project.id)}%</span>
                                        </div>
                                        <div className="progress" style={{ height: '8px', background: 'rgba(0,0,0,0.1)' }}>
                                            <div className="progress-bar bg-primary" role="progressbar" style={{ width: `${calculateProgress(project.id)}%` }}></div>
                                        </div>
                                    </div>

                                    <div className="d-flex justify-content-between text-muted small mb-4">
                                        <span><FaUserCheck className="me-1" /> Team: {project.teamMembers?.length || 0}</span>
                                        <span><FaCalendarAlt className="me-1" /> Deadline: {project.deadline}</span>
                                    </div>

                                    <hr className="opacity-25" />

                                    <h6 className="fw-bold mb-3 small text-uppercase text-secondary">Tasks ({projectTasks[project.id]?.length || 0})</h6>

                                    <div className="bg-light bg-opacity-10 rounded p-2 mb-3" style={{ maxHeight: '150px', overflowY: 'auto' }}>
                                        {projectTasks[project.id]?.length > 0 ? (
                                            <ul className="list-unstyled mb-0">
                                                {projectTasks[project.id].map(task => (
                                                    <li key={task.id} className="d-flex justify-content-between align-items-center mb-2 p-2 rounded bg-white bg-opacity-25 border border-white border-opacity-25">
                                                        <div>
                                                            <div className="fw-bold small">{task.title}</div>
                                                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>Assigned to: {task.assignedToName}</div>
                                                        </div>
                                                        <span className={`badge ${task.status === 'Completed' ? 'bg-success' : task.status === 'In Progress' ? 'bg-warning' : 'bg-secondary'}`} style={{ fontSize: '0.7rem' }}>
                                                            {task.status}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <div className="text-center text-secondary small py-3">No tasks assigned yet.</div>
                                        )}
                                    </div>

                                    <button className="btn btn-primary btn-sm w-100 shadow-sm mt-2" style={{ height: '40px' }} onClick={() => openTaskModal(project)}>
                                        <FaTasks className="me-2" /> Assign New Task
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* FULLSCREEN Modal for Project Creation */}
            {showProjectModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    zIndex: 2000,
                    backgroundColor: 'var(--bg-main)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden'
                }}>
                    <div className="flex-shrink-0 px-4 py-3 border-bottom bg-white bg-opacity-75 shadow-sm">
                        <div className="row align-items-center">
                            <div className="col">
                                <div className="d-flex align-items-center gap-3">
                                    <button
                                        type="button"
                                        className="btn btn-light rounded-circle p-2 d-flex align-items-center justify-content-center shadow-sm"
                                        onClick={() => setShowProjectModal(false)}
                                        style={{ width: '45px', height: '45px' }}
                                    >
                                        <i className="bi bi-arrow-left fs-4"></i>
                                    </button>
                                    <div>
                                        <h2 className="fw-bold mb-0 fs-4" style={{ color: 'var(--text-main)' }}>Create New Project</h2>
                                        <p className="text-secondary mb-0 small">Define scope and build your team</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex-grow-1" style={{ overflowY: 'auto' }}>
                        <div className="container py-5">
                            <form onSubmit={handleCreateProject}>
                                <div className="row g-4 justify-content-center">
                                    {/* Column 1: Essentials */}
                                    <div className="col-lg-6">
                                        <div className="card border-0 shadow-lg rounded-4 h-100 bg-white">
                                            <div className="card-body p-4 p-md-5">
                                                <div className="d-flex align-items-center mb-4 mb-md-5">
                                                    <span className="badge bg-primary rounded-pill me-3 fs-5 px-3 py-2">1</span>
                                                    <h3 className="fw-bold text-dark mb-0">Project Essentials</h3>
                                                </div>

                                                <div className="mb-4">
                                                    <label className="form-label fw-bold text-secondary text-uppercase small">Project Title</label>
                                                    <input type="text" className="form-control form-control-lg bg-light border-0 py-3 px-4" placeholder="e.g. Q4 Website Redesign" required value={newProject.title} onChange={e => setNewProject({ ...newProject, title: e.target.value })} />
                                                </div>
                                                <div className="mb-4">
                                                    <label className="form-label fw-bold text-secondary text-uppercase small">Description</label>
                                                    <textarea className="form-control form-control-lg bg-light border-0 py-3 px-4" rows="6" placeholder="What are the goals and deliverables?" required value={newProject.description} onChange={e => setNewProject({ ...newProject, description: e.target.value })}></textarea>
                                                </div>
                                                <div className="row g-3">
                                                    <div className="col-md-7">
                                                        <label className="form-label fw-bold text-secondary text-uppercase small">Tech Stack</label>
                                                        <input type="text" className="form-control form-control-lg bg-light border-0 py-3 px-4" placeholder="e.g. React, Node.js" value={newProject.techStack} onChange={e => setNewProject({ ...newProject, techStack: e.target.value })} />
                                                    </div>
                                                    <div className="col-md-5">
                                                        <label className="form-label fw-bold text-secondary text-uppercase small">Deadline</label>
                                                        <input type="date" className="form-control form-control-lg bg-light border-0 py-3 px-4" required value={newProject.deadline} onChange={e => setNewProject({ ...newProject, deadline: e.target.value })} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Column 2: Team */}
                                    <div className="col-lg-6">
                                        <div className="card border-0 shadow-lg rounded-4 h-100 bg-white">
                                            <div className="card-body p-4 p-md-5">
                                                <div className="d-flex justify-content-between align-items-center mb-4 mb-md-5">
                                                    <div className="d-flex align-items-center">
                                                        <span className="badge bg-primary rounded-pill me-3 fs-5 px-3 py-2">2</span>
                                                        <h3 className="fw-bold text-dark mb-0">Team & Roles</h3>
                                                    </div>
                                                    <span className="badge bg-primary rounded-pill fs-6 px-3 py-2">{newProject.teamMembers?.length} Added</span>
                                                </div>

                                                <div className="custom-scrollbar pe-2" style={{ maxHeight: '550px', overflowY: 'auto' }}>
                                                    {employees.length > 0 ? (
                                                        employees.map(emp => {
                                                            const isSelected = newProject.teamMembers?.find(m => m.id === emp.id);
                                                            return (
                                                                <div key={emp.id}
                                                                    className={`p-3 mb-3 rounded-4 cursor-pointer border-2 transition-all ${isSelected ? 'bg-primary bg-opacity-10 border border-primary' : 'bg-transparent border border-light hover-bg-light'}`}
                                                                    onClick={() => toggleTeamMember(emp.id)}
                                                                >
                                                                    <div className="d-flex align-items-center gap-3">
                                                                        <div className={`rounded-circle d-flex align-items-center justify-content-center fw-bold ${isSelected ? 'bg-primary text-white shadow-sm' : 'bg-light text-secondary'}`} style={{ width: '48px', height: '48px', minWidth: '48px' }}>
                                                                            {emp.name.charAt(0)}
                                                                        </div>
                                                                        <div className="flex-grow-1">
                                                                            <div className={`fw-bold ${isSelected ? 'text-primary' : 'text-dark'}`}>{emp.name}</div>
                                                                            <div className="text-muted small">{emp.designation || emp.employeeType}</div>
                                                                        </div>
                                                                        <div className="form-check pointer-events-none">
                                                                            <input className="form-check-input" type="checkbox" checked={!!isSelected} readOnly />
                                                                        </div>
                                                                    </div>

                                                                    {isSelected && (
                                                                        <div className="mt-2 ps-5 ms-2">
                                                                            <input
                                                                                type="text"
                                                                                className="form-control form-control-sm bg-white border-0 shadow-sm"
                                                                                placeholder="Role (e.g. Lead, Dev)"
                                                                                value={isSelected.role}
                                                                                onChange={(e) => updateMemberRole(emp.id, e.target.value)}
                                                                                onClick={(e) => e.stopPropagation()}
                                                                            />
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            );
                                                        })
                                                    ) : (
                                                        <div className="text-muted text-center py-5">No employees found.</div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-5 pt-4 border-top">
                                    <div className="d-flex justify-content-end gap-3">
                                        <button type="button" className="btn btn-outline-secondary btn-lg px-5 rounded-pill fw-bold" onClick={() => setShowProjectModal(false)}>Cancel</button>
                                        <button type="submit" className="btn btn-primary btn-lg px-5 rounded-pill shadow fw-bold">Create Project</button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* FULLSCREEN Modal for Task Assignment */}
            {showTaskModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    zIndex: 2000,
                    backgroundColor: 'var(--bg-main)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden'
                }}>
                    <div className="flex-shrink-0 px-4 py-3 border-bottom bg-white bg-opacity-75 shadow-sm">
                        <div className="row align-items-center">
                            <div className="col">
                                <div className="d-flex align-items-center gap-3">
                                    <button
                                        type="button"
                                        className="btn btn-light rounded-circle p-2 d-flex align-items-center justify-content-center shadow-sm"
                                        onClick={() => setShowTaskModal(false)}
                                        style={{ width: '45px', height: '45px' }}
                                    >
                                        <i className="bi bi-arrow-left fs-4"></i>
                                    </button>
                                    <div>
                                        <h2 className="fw-bold mb-0 fs-4" style={{ color: 'var(--text-main)' }}>Assign New Task</h2>
                                        <p className="text-secondary mb-0 small">Project: <span className="fw-bold text-primary">{selectedProject?.title}</span></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex-grow-1" style={{ overflowY: 'auto' }}>
                        <div className="container py-5">
                            <div className="row justify-content-center">
                                <div className="col-xl-8 col-lg-10">
                                    <div className="card border-0 shadow-lg rounded-4 bg-white">
                                        <div className="card-body p-4 p-md-5">
                                            <form onSubmit={handleAssignTask}>
                                                <div className="mb-4">
                                                    <label className="form-label fw-bold text-secondary text-uppercase small">Task Title</label>
                                                    <input type="text" className="form-control form-control-lg bg-light border-0 py-3 px-4 fs-5" placeholder="What needs to be done?" required value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })} />
                                                </div>

                                                <div className="row mb-4 g-3">
                                                    <div className="col-md-7">
                                                        <label className="form-label fw-bold text-secondary text-uppercase small">Assign To</label>
                                                        <select className="form-select form-select-lg bg-light border-0 py-3 px-4" required value={newTask.assignedTo} onChange={e => setNewTask({ ...newTask, assignedTo: e.target.value })}>
                                                            <option value="">Select Team Member...</option>
                                                            {employees
                                                                .filter(emp => selectedProject?.teamMembers?.some(m => m.id === emp.id))
                                                                .map(emp => {
                                                                    const memberRole = selectedProject.teamMembers.find(m => m.id === emp.id)?.role;
                                                                    return (
                                                                        <option key={emp.id} value={emp.id}>
                                                                            {emp.name} {memberRole ? `— ${memberRole}` : `(${emp.designation || 'Member'})`}
                                                                        </option>
                                                                    );
                                                                })}
                                                        </select>
                                                    </div>
                                                    <div className="col-md-5">
                                                        <label className="form-label fw-bold text-secondary text-uppercase small">Due Date</label>
                                                        <input type="date" className="form-control form-control-lg bg-light border-0 py-3 px-4" required value={newTask.dueDate} onChange={e => setNewTask({ ...newTask, dueDate: e.target.value })} />
                                                    </div>
                                                </div>

                                                <div className="mb-4">
                                                    <label className="form-label fw-bold text-secondary text-uppercase small">Task Details</label>
                                                    <textarea className="form-control form-control-lg bg-light border-0 py-3 px-4" rows="6" placeholder="Provide specific instructions..." value={newTask.description} onChange={e => setNewTask({ ...newTask, description: e.target.value })}></textarea>
                                                </div>

                                                <div className="d-grid pt-3 border-top">
                                                    <button type="submit" className="btn btn-success btn-lg rounded-pill shadow fw-bold py-3 fs-5">Assign Task</button>
                                                </div>
                                            </form>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectManagement;

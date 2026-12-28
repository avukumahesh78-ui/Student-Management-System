
import { useEffect, useState } from "react";
import API from "./api";
import "./App.css";

const emptyForm = {
  name: "",
  rollNumber: "",
  email: "",
  course: "",
  year: "",
  phone: ""
};

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [isRegister, setIsRegister] = useState(false);

  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [authMessage, setAuthMessage] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);

  // Fetch students from MongoDB
  useEffect(() => {
    if (!token) return;

    const fetchStudents = async () => {
      setStudentsLoading(true);
      setMessage("");

      try {
        const response = await API.get("/students");
        setStudents(response.data);
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
          "Unable to load student records."
        );
      } finally {
        setStudentsLoading(false);
      }
    };

    fetchStudents();
  }, [token]);

  // Authentication form
  const handleAuthChange = (event) => {
    setAuthForm({
      ...authForm,
      [event.target.name]: event.target.value
    });
  };

  // Login and registration
  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setAuthMessage("");
    setAuthLoading(true);

    try {
      if (isRegister) {
        await API.post("/auth/register", authForm);

        setAuthMessage("Registration successful! Please login.");
        setIsRegister(false);

        setAuthForm({
          name: "",
          email: authForm.email,
          password: ""
        });
      } else {
        const response = await API.post("/auth/login", {
          email: authForm.email,
          password: authForm.password
        });

        localStorage.setItem("token", response.data.token);
        setToken(response.data.token);
      }
    } catch (error) {
      setAuthMessage(
        error.response?.data?.message ||
        "Something went wrong. Try again."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setStudents([]);
    setForm(emptyForm);
    setEditId(null);
    setAuthForm({
      name: "",
      email: "",
      password: ""
    });
    setAuthMessage("");
    setMessage("");
  };

  // Student form changes
  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  };

  // Add or update student
  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    const studentData = {
      ...form,
      year: Number(form.year)
    };

    try {
      if (editId !== null) {
        const response = await API.put(
          `/students/${editId}`,
          studentData
        );

        setStudents((current) =>
          current.map((student) =>
            student._id === editId ? response.data : student
          )
        );

        setMessage("Student updated successfully!");
        setEditId(null);
      } else {
        const response = await API.post(
          "/students",
          studentData
        );

        setStudents((current) => [
          ...current,
          response.data
        ]);

        setMessage("Student added successfully!");
      }

      setForm(emptyForm);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to save student. Please try again."
      );
    }
  };

  // Edit student
  const handleEdit = (student) => {
    setForm({
      name: student.name || "",
      rollNumber: student.rollNumber || "",
      email: student.email || "",
      course: student.course || "",
      year: String(student.year || ""),
      phone: student.phone || ""
    });

    setEditId(student._id);

    document.getElementById("student-form")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  // Delete student
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    setMessage("");

    try {
      await API.delete(`/students/${id}`);

      setStudents((current) =>
        current.filter((student) => student._id !== id)
      );

      setMessage("Student deleted successfully!");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to delete student."
      );
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditId(null);
    setForm(emptyForm);
  };

  // Search students
  const filteredStudents = students.filter((student) =>
    `${student.name} ${student.rollNumber} ${student.email} ${student.course}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Count students by academic year
  const firstYearCount = students.filter(
    (student) => Number(student.year) === 1
  ).length;

  const secondYearCount = students.filter(
    (student) => Number(student.year) === 2
  ).length;

  const thirdYearCount = students.filter(
    (student) => Number(student.year) === 3
  ).length;

  const fourthYearCount = students.filter(
    (student) => Number(student.year) === 4
  ).length;

  const courseCount = new Set(
    students.map((student) => student.course)
  ).size;

  // Format academic year
  const formatYear = (year) => {
    const number = Number(year);

    const suffix =
      number === 1 ? "st" :
      number === 2 ? "nd" :
      number === 3 ? "rd" : "th";

    return `${number}${suffix} Year`;
  };

  // Login and registration page
  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>🎓 EduManage</h1>
          <p>Student Management System</p>

          <h2>{isRegister ? "Create Account" : "Welcome Back!"}</h2>

          <form onSubmit={handleAuthSubmit}>
            {isRegister && (
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={authForm.name}
                onChange={handleAuthChange}
                required
              />
            )}

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={authForm.email}
              onChange={handleAuthChange}
              required
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={authForm.password}
              onChange={handleAuthChange}
              minLength="6"
              required
            />

            <button type="submit" disabled={authLoading}>
              {authLoading
                ? "Please wait..."
                : isRegister
                  ? "Register"
                  : "Login"}
            </button>
          </form>

          {authMessage && (
            <p className="auth-message">{authMessage}</p>
          )}

          <p className="auth-switch">
            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setAuthMessage("");
              }}
            >
              {isRegister ? "Login" : "Register"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // Dashboard
  return (
    <div className="app">
      <aside className="sidebar">
        <h2>🎓 EduManage</h2>

        <nav>
          <a href="#dashboard">Dashboard</a>
          <a href="#students">Students</a>
          <a href="#student-form">Add Student</a>
        </nav>

        <div className="sidebar-bottom">
          Student Management System
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Student Dashboard</h1>
            <p>Manage your student records easily.</p>
          </div>

          <div className="admin">
            Admin 👤
            <button onClick={handleLogout}>Logout</button>
          </div>
        </header>

        {/* Dashboard Statistics */}
        <section className="stats" id="dashboard">
          <div className="stat-card">
            <span>Total Students</span>
            <h2>{students.length}</h2>
          </div>

          <div className="stat-card">
            <span>Courses</span>
            <h2>{courseCount}</h2>
          </div>

          <div className="stat-card">
            <span>First Year</span>
            <h2>{firstYearCount}</h2>
          </div>

          <div className="stat-card">
            <span>Second Year</span>
            <h2>{secondYearCount}</h2>
          </div>

          <div className="stat-card">
            <span>Third Year</span>
            <h2>{thirdYearCount}</h2>
          </div>

          <div className="stat-card">
            <span>Fourth Year</span>
            <h2>{fourthYearCount}</h2>
          </div>
        </section>

        {/* Add Student Form */}
        <section className="form-section" id="student-form">
          <h2>
            {editId !== null ? "Update Student" : "Add New Student"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <input
                name="name"
                placeholder="Student Name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <input
                name="rollNumber"
                placeholder="Roll Number"
                value={form.rollNumber}
                onChange={handleChange}
                required
              />

              <input
                name="email"
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={handleChange}
                required
              />

              <input
                name="phone"
                type="tel"
                placeholder="Phone Number"
                value={form.phone}
                onChange={handleChange}
                required
              />

              <select
                name="course"
                value={form.course}
                onChange={handleChange}
                required
              >
                <option value="">Select Course</option>
                <option value="CSE">CSE</option>
                <option value="AIML">AIML</option>
                <option value="ECE">ECE</option>
                <option value="EEE">EEE</option>
                <option value="IT">IT</option>
              </select>

              <select
                name="year"
                value={form.year}
                onChange={handleChange}
                required
              >
                <option value="">Select Year</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>

            <div className="form-buttons">
              <button type="submit" className="primary-btn">
                {editId !== null ? "Update Student" : "Add Student"}
              </button>

              {editId !== null && (
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {message && <p className="auth-message">{message}</p>}

        {/* Student Records */}
        <section className="table-section" id="students">
          <div className="table-heading">
            <h2>Student Records</h2>

            <input
              className="search"
              placeholder="Search by name, email or course..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Roll Number</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Course</th>
                  <th>Year</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {studentsLoading ? (
                  <tr>
                    <td colSpan="7" className="empty-state">
                      Loading students...
                    </td>
                  </tr>
                ) : filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => (
                    <tr key={student._id}>
                      <td>{student.name}</td>
                      <td>{student.rollNumber}</td>
                      <td>{student.email}</td>
                      <td>{student.phone}</td>
                      <td>{student.course}</td>
                      <td>{formatYear(student.year)}</td>

                      <td className="actions">
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(student._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="empty-state">
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;

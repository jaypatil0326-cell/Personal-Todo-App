
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [message, setMessage] = useState("");

  // PROFILE SETTINGS
  const [activeView, setActiveView] = useState("dashboard");
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);

  async function loadTasks(authToken = token) {
    try {
      const response = await fetch(`${API}/tasks`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setTasks(data);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    if (token && user) loadTasks(token);
  }, [token, user]);

  // LOAD PROFILE
  async function loadProfile() {
    setProfileLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setProfileName(data.user.name);
      setProfileEmail(data.user.email);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setProfileLoading(false);
    }
  }

  useEffect(() => {
    if (token && user && activeView === "profile") {
      loadProfile();
    }
  }, [activeView, token]);

  async function handleAuth(e) {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(
        `${API}/auth/${isLogin ? "login" : "register"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isLogin ? { email, password } : { name, email, password }
          ),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      if (isLogin) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        setMessage("");
      } else {
        setIsLogin(true);
        setPassword("");
        setMessage("Account created successfully. Please sign in.");
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function addTask(e) {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          priority,
          dueDate: dueDate || null,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setTasks((previous) => [data.task, ...previous]);
      setTitle("");
      setDescription("");
      setPriority("Medium");
      setDueDate("");
      setMessage("Task created successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function toggleTask(task) {
    try {
      const response = await fetch(`${API}/tasks/${task._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ completed: !task.completed }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setTasks((previous) =>
        previous.map((item) =>
          item._id === task._id ? data.task : item
        )
      );
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function deleteTask(id) {
    if (!window.confirm("Delete this task?")) return;

    try {
      const response = await fetch(`${API}/tasks/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setTasks((previous) =>
        previous.filter((task) => task._id !== id)
      );
      setMessage("Task deleted successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  }

  // UPDATE PROFILE
  async function updateProfile(e) {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API}/auth/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profileName,
          email: profileEmail,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      const updatedUser = {
        ...user,
        name: data.user.name,
        email: data.user.email,
      };

      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setMessage("Profile updated successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  }

  // CHANGE PASSWORD
  async function changePassword(e) {
    e.preventDefault();
    setMessage("");

    if (newPassword.length < 8) {
      setMessage("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("New password and confirm password do not match.");
      return;
    }

    try {
      const response = await fetch(`${API}/auth/change-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setMessage("Password changed successfully! Please sign in again.");

      // End the current session after password change
      setTimeoutLogout();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function setTimeoutLogout() {
    // User can read the success message before being signed out.
    window.setTimeout(() => {
      logout();
    }, 1800);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken("");
    setUser(null);
    setTasks([]);
    setActiveView("dashboard");
    setMessage("");
    setPassword("");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  const completed = tasks.filter((task) => task.completed).length;
  const pending = tasks.length - completed;
  const now = Date.now();

  const visibleTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      (task.description || "").toLowerCase().includes(search.toLowerCase());

    const due = task.dueDate
      ? new Date(task.dueDate).getTime()
      : null;

    const matchesFilter =
      filter === "All" ||
      (filter === "Pending" && !task.completed) ||
      (filter === "Completed" && task.completed) ||
      (filter === "Upcoming" && !task.completed && due && due >= now) ||
      (filter === "Overdue" && !task.completed && due && due < now);

    return matchesSearch && matchesFilter;
  });

  if (!user) {
    return (
      <div className="auth-page">
        <div className="auth-glow auth-glow-one"></div>
        <div className="auth-glow auth-glow-two"></div>

        <form className="auth-card" onSubmit={handleAuth}>
          <div className="auth-brand-icon">T</div>

          <h1 className="auth-brand">
            TaskFlow<span>.</span>
          </h1>

          <p className="auth-tagline">
            YOUR WORKSPACE. YOUR PRODUCTIVITY.
          </p>

          <div className="auth-heading">
            <h2>{isLogin ? "Welcome back!" : "Create your account"}</h2>
            <p>
              {isLogin
                ? "Sign in to continue to your workspace."
                : "Join TaskFlow and organize your day."}
            </p>
          </div>

          {!isLogin && (
            <div className="auth-field">
              <label>Full name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label>Email address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>

          <button className="auth-submit" type="submit">
            {isLogin ? "Sign in to workspace" : "Create account"}
            <span>→</span>
          </button>

          {message && <p className="auth-message">{message}</p>}

          <div className="auth-switch">
            {isLogin ? "New to TaskFlow?" : "Already have an account?"}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setMessage("");
              }}
            >
              {isLogin ? "Create account" : "Sign in"}
            </button>
          </div>

          <div className="auth-footer">
            SECURE LOGIN · PERSONAL WORKSPACE
          </div>
        </form>
      </div>
    );
  }

  const navigationItems = [
    { name: "All", icon: "▦", label: "My Dashboard" },
    { name: "Pending", icon: "◷", label: "Pending Tasks" },
    { name: "Completed", icon: "✓", label: "Completed Tasks" },
    { name: "Upcoming", icon: "◫", label: "Upcoming Tasks" },
    { name: "Overdue", icon: "!", label: "Overdue Tasks" },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">T</div>
          <span>
            TaskFlow<span className="brand-dot">.</span>
          </span>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        {navigationItems.map((item) => (
          <button
            key={item.name}
            className={`nav-item ${
              activeView === "dashboard" && filter === item.name
                ? "active"
                : ""
            }`}
            onClick={() => {
              setActiveView("dashboard");
              setFilter(item.name);
              setMessage("");
            }}
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}

        <p className="nav-heading settings-nav-heading">ACCOUNT</p>

        <button
          className={`nav-item ${activeView === "profile" ? "active" : ""}`}
          onClick={() => {
            setActiveView("profile");
            setMessage("");
          }}
        >
          <span>⚙</span>
          Profile & Settings
        </button>

        <div className="sidebar-bottom">
          <div className="profile-mini">
            <div className="avatar">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user.name}</strong>
              <small>Personal workspace</small>
            </div>
          </div>

          <button className="logout-btn" onClick={logout}>
            ↗ Sign out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">
              Workspace / {activeView === "profile" ? "Settings" : "Dashboard"}
            </span>
            <h2>
              {activeView === "profile" ? "Profile & Settings" : "My Dashboard"}
            </h2>
          </div>

          <div className="top-profile">
            <div className="avatar">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <span>{user.name}</span>
          </div>
        </header>

        {activeView === "profile" ? (
          <section className="settings-page">
            <div className="settings-intro">
              <p className="eyebrow">ACCOUNT MANAGEMENT</p>
              <h1>Profile & Settings</h1>
              <p>Manage your personal information and account security.</p>
            </div>

            <div className="settings-grid">
              <div className="panel settings-panel">
                <div className="settings-card-heading">
                  <div className="settings-icon">♙</div>
                  <div>
                    <h2>Personal information</h2>
                    <p>Update your name and email address.</p>
                  </div>
                </div>

                {profileLoading ? (
                  <p>Loading profile...</p>
                ) : (
                  <form onSubmit={updateProfile}>
                    <label>Full name</label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                    />

                    <label>Email address</label>
                    <input
                      type="email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      placeholder="Enter your email"
                      required
                    />

                    <button className="primary-btn" type="submit">
                      Save changes
                    </button>
                  </form>
                )}
              </div>

              <div className="panel settings-panel">
                <div className="settings-card-heading">
                  <div className="settings-icon">♙</div>
                  <div>
                    <h2>Change password</h2>
                    <p>Keep your account secure with a strong password.</p>
                  </div>
                </div>

                <form onSubmit={changePassword}>
                  <label>Current password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    required
                  />

                  <label>New password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    minLength={8}
                    required
                  />

                  <label>Confirm new password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    minLength={8}
                    required
                  />

                  <button className="primary-btn" type="submit">
                    Update password
                  </button>
                </form>
              </div>
            </div>

            <div className="panel account-info-panel">
              <div>
                <p className="eyebrow">ACCOUNT STATUS</p>
                <h3>Your personal workspace</h3>
                <p>
                  Your tasks and account information are private to your account.
                </p>
              </div>
              <span className="account-status">● Active account</span>
            </div>

            {message && (
              <div className="toast-message settings-message">
                {message}
              </div>
            )}
          </section>
        ) : (
          <>
            <section className="welcome-section">
              <p className="eyebrow">YOUR PRODUCTIVITY SPACE</p>
              <h1>Good to see you, {user.name} 👋</h1>
              <p>
                Plan your day, focus on what matters, and get things done.
              </p>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <span>Total tasks</span>
                <h2>{tasks.length}</h2>
                <small>All your tasks in one place</small>
              </div>

              <div className="stat-card">
                <span>Pending</span>
                <h2>{pending}</h2>
                <small>Tasks waiting for action</small>
              </div>

              <div className="stat-card">
                <span>Completed</span>
                <h2>{completed}</h2>
                <small>Tasks successfully finished</small>
              </div>
            </section>

            <section className="workspace-grid">
              <div className="panel create-panel">
                <p className="eyebrow">GET STARTED</p>
                <h2>Create a task</h2>

                <form onSubmit={addTask}>
                  <label>Task title</label>
                  <input
                    placeholder="What needs to be done?"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />

                  <label>Description</label>
                  <textarea
                    placeholder="Add details about your task..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />

                  <label>Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>

                  <label>Due date & time</label>
                  <input
                    type="datetime-local"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />

                  <button className="primary-btn" type="submit">
                    ＋ Create task
                  </button>
                </form>
              </div>

              <div className="panel tasks-panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">YOUR WORK</p>
                    <h2>Task overview</h2>
                  </div>
                  <span className="task-count">
                    {visibleTasks.length} tasks
                  </span>
                </div>

                <input
                  className="search-input"
                  placeholder="Search your tasks..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <div className="filter-tabs">
                  {["All", "Pending", "Completed", "Upcoming", "Overdue"].map(
                    (item) => (
                      <button
                        key={item}
                        className={
                          filter === item
                            ? "filter-tab selected"
                            : "filter-tab"
                        }
                        onClick={() => setFilter(item)}
                      >
                        {item}
                      </button>
                    )
                  )}
                </div>

                {visibleTasks.length === 0 ? (
                  <div className="empty-state">
                    <div>✦</div>
                    <h3>No tasks found</h3>
                    <p>Create a task or try another filter.</p>
                  </div>
                ) : (
                  visibleTasks.map((task) => {
                    const overdue =
                      !task.completed &&
                      task.dueDate &&
                      new Date(task.dueDate).getTime() < now;

                    return (
                      <article className="task-card" key={task._id}>
                        <div className="task-main">
                          <button
                            className={`check-button ${
                              task.completed ? "checked" : ""
                            }`}
                            onClick={() => toggleTask(task)}
                          >
                            {task.completed ? "✓" : ""}
                          </button>

                          <div className="task-details">
                            <h3
                              className={
                                task.completed
                                  ? "task-title done"
                                  : "task-title"
                              }
                            >
                              {task.title}
                            </h3>

                            {task.description && <p>{task.description}</p>}

                            <div className="task-meta">
                              <span
                                className={`priority ${task.priority.toLowerCase()}`}
                              >
                                {task.priority}
                              </span>

                              {task.dueDate && (
                                <span
                                  className={
                                    overdue
                                      ? "due-date overdue"
                                      : "due-date"
                                  }
                                >
                                  ◷ {new Date(task.dueDate).toLocaleString()}
                                </span>
                              )}

                              {overdue && (
                                <span className="overdue-label">Overdue</span>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          className="delete-btn"
                          onClick={() => deleteTask(task._id)}
                        >
                          Delete
                        </button>
                      </article>
                    );
                  })
                )}
              </div>
            </section>

            {message && <div className="toast-message">{message}</div>}
          </>
        )}

        <footer className="footer">
          © 2026 TaskFlow. Built for better productivity.
        </footer>
      </main>
    </div>
  );
}

export default App;

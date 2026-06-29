// We grab useState and useEffect from the React library
const { useState, useEffect } = React;


// ─── MAIN APP COMPONENT ───────────────────────────────────────────────────────
function TodoApp() {

  // Load tasks from localStorage when app first opens
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("tasks");
    return saved ? JSON.parse(saved) : [];
  });

  const [inputValue, setInputValue] = useState("");  // text in the input box
  const [filter, setFilter]         = useState("all"); // all | active | completed
  const [editingId, setEditingId]   = useState(null);  // which task is being edited
  const [editText, setEditText]     = useState("");    // text in the edit box


  // Save tasks to localStorage every time tasks array changes
  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);


  // ── ADD a new task ──────────────────────────────────────────────────────────
  function addTask() {
    const trimmed = inputValue.trim();
    if (!trimmed) return; // don't add empty task

    const newTask = {
      id: Date.now(),       // unique id using timestamp
      text: trimmed,
      completed: false,
    };

    setTasks([...tasks, newTask]); // add new task to existing list
    setInputValue("");              // clear the input
  }


  // ── TOGGLE task complete / incomplete ───────────────────────────────────────
  function toggleTask(id) {
    setTasks(tasks.map(task =>
      task.id === id
        ? { ...task, completed: !task.completed }
        : task
    ));
  }


  // ── DELETE a task ──────────────────────────────────────────────────────────
  function deleteTask(id) {
    setTasks(tasks.filter(task => task.id !== id));
  }


  // ── START editing a task ───────────────────────────────────────────────────
  function startEdit(task) {
    setEditingId(task.id);
    setEditText(task.text);
  }


  // ── SAVE the edited task ───────────────────────────────────────────────────
  function saveEdit(id) {
    const trimmed = editText.trim();
    if (!trimmed) return;
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, text: trimmed } : task
    ));
    setEditingId(null); // exit edit mode
  }


  // ── Keyboard shortcuts ─────────────────────────────────────────────────────
  function handleInputKey(e) {
    if (e.key === "Enter") addTask();
  }
  function handleEditKey(e, id) {
    if (e.key === "Enter")  saveEdit(id);
    if (e.key === "Escape") setEditingId(null);
  }


  // ── FILTER which tasks to show ─────────────────────────────────────────────
  const visibleTasks = tasks.filter(task => {
    if (filter === "active")    return !task.completed;
    if (filter === "completed") return task.completed;
    return true; // "all"
  });


  // ── Stats ──────────────────────────────────────────────────────────────────
  const total     = tasks.length;
  const done      = tasks.filter(t => t.completed).length;
  const remaining = total - done;


  // ── RENDER (this is the JSX / HTML part) ───────────────────────────────────
  return (
    <div className="app">

      {/* Header */}
      <div className="header">
        <h1>My <span>Notes</span> 📝</h1>
        <p>Tap to complete. Stay on top of things.</p>
      </div>

      {/* Stats */}
      <div className="stats">
        <div className="stat">
          <div className="num">{total}</div>
          <div className="lbl">Total</div>
        </div>
        <div className="stat">
          <div className="num green">{done}</div>
          <div className="lbl">Done</div>
        </div>
        <div className="stat">
          <div className="num">{remaining}</div>
          <div className="lbl">Left</div>
        </div>
      </div>

      {/* Input */}
      <div className="input-row">
        <input
          type="text"
          placeholder="Write a task..."
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={handleInputKey}
        />
        <button className="btn-add" onClick={addTask}>+</button>
      </div>

      {/* Filter Tabs */}
      <div className="filters">
        {["all", "active", "completed"].map(f => (
          <button
            key={f}
            className={`filter-btn ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="task-list">

        {/* Show this if no tasks */}
        {visibleTasks.length === 0 && (
          <div className="empty">
            <span className="emoji">🗒️</span>
            Nothing here yet — add a task above!
          </div>
        )}

        {/* Loop through tasks and show each one */}
        {visibleTasks.map(task => (
          <div key={task.id} className={`task-card ${task.completed ? "completed" : ""}`}>

            {/* Circle checkbox */}
            <div
              className={`checkbox ${task.completed ? "checked" : ""}`}
              onClick={() => toggleTask(task.id)}
            >
              {task.completed && "✓"}
            </div>

            {/* Task text OR edit input */}
            <div className="task-text">
              {editingId === task.id ? (
                <input
                  className="task-edit-input"
                  value={editText}
                  onChange={e => setEditText(e.target.value)}
                  onKeyDown={e => handleEditKey(e, task.id)}
                  autoFocus
                />
              ) : (
                <span className={`task-name ${task.completed ? "done" : ""}`}>
                  {task.text}
                </span>
              )}
            </div>

            {/* Edit & Delete buttons */}
            <div className="task-actions">
              {editingId === task.id ? (
                <button className="icon-btn save" onClick={() => saveEdit(task.id)}>✓</button>
              ) : (
                <button className="icon-btn" onClick={() => startEdit(task)}>✏️</button>
              )}
              <button className="icon-btn" onClick={() => deleteTask(task.id)}>🗑️</button>
            </div>

          </div>
        ))}

      </div>
    </div>
  );
}


// ─── MOUNT THE APP into the #root div in index.html ───────────────────────────
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<TodoApp />);

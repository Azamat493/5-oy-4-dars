import { useState, useEffect, useRef } from "react";
import { FaTrashAlt, FaPen } from "react-icons/fa";
import detective from "../assets/images/detective.png";

const loadTasksFromStorage = () => {
  try {
    const saved = localStorage.getItem("tasks");
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((task) => ({
      ...task,
      updatedAt: task.updatedAt ? new Date(task.updatedAt) : null,
    }));
  } catch (error) {
    console.error("Failed to load tasks from localStorage", error);
    return [];
  }
};

const saveTasksToStorage = (tasks) => {
  try {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  } catch (error) {
    console.error("Failed to save tasks to localStorage", error);
  }
};

export default function Header() {
  const [tasks, setTasks] = useState(loadTasksFromStorage());
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [filter, setFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [newNoteText, setNewNoteText] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  const addTask = () => {
    if (!newNoteText.trim()) return;
    const newTask = {
      id: Date.now(),
      text: newNoteText.trim(),
      completed: false,
      updatedAt: new Date(),
    };
    setTasks((prev) => [...prev, newTask]);
    setNewNoteText("");
    setShowModal(false);
  };

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, completed: !t.completed, updatedAt: new Date() }
          : t
      )
    );
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const startEditing = (task) => {
    setEditingId(task.id);
    setEditText(task.text);
  };

  const saveEdit = (id) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, text: editText.trim(), updatedAt: new Date() } : t
      )
    );
    setEditingId(null);
    setEditText("");
  };

  const filteredTasks = tasks
    .filter((t) => t.text.toLowerCase().includes(search.toLowerCase()))
    .filter((t) => {
      if (filter === "completed") return t.completed;
      if (filter === "incomplete") return !t.completed;
      return true;
    });

  const formatTime = (date) => {
    if (!date) return "";
    const d = new Date(date);
    return `${d.getHours()}:${d
      .getMinutes()
      .toString()
      .padStart(2, "0")} ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };

  const filterOptions = [
    { value: "all", label: "All" },
    { value: "completed", label: "Completed" },
    { value: "incomplete", label: "Incomplete" },
  ];

  const selectedLabel =
    filterOptions.find((opt) => opt.value === filter)?.label || "All";

  return (
    <header className="w-full max-w-[750px] mx-auto text-center mb-8 relative">
      <h1 className="font-medium text-[26px] text-[color:var(--black)] font-family mb-6">
        TODO LIST
      </h1>

      <div className="flex sm:flex-row flex-col justify-center items-center gap-3 mb-6">
        <input
          type="text"
          placeholder="Search note..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border focus:border-[color:var(--purple)] focus:outline-none border-[color:var(--purple)] w-[595px] max-w-full h-[38px] px-4 py-2 rounded-[5px] font-second-family font-medium text-base leading-[100%] text-[#c3c1e5]"
        />

        <div className="relative w-[140px] h-[38px]" ref={filterRef}>
          <div
            className="bg-[var(--purple)] text-white w-full h-full pl-3 pr-6 rounded-[5px] font-medium cursor-pointer flex items-center justify-between"
            onClick={() => setIsFilterOpen(!isFilterOpen)}
          >
            <span className="capitalize">{selectedLabel}</span>
            <svg
              width="7"
              height="4"
              viewBox="0 0 7 4"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className={`transition-transform ${
                isFilterOpen ? "rotate-180" : ""
              }`}
            >
              <path
                d="M3.5 3.5L0.5 0.5"
                stroke="#F7F7F7"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M6.5 0.5L3.5 3.5"
                stroke="#F7F7F7"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>

          {isFilterOpen && (
            <div className="absolute top-full left-0 w-full mt-1 bg-white border border-[var(--purple)] rounded-[5px] z-10 shadow-lg">
              {filterOptions.map((opt) => (
                <div
                  key={opt.value}
                  className={`w-full px-0 py-2 text-left font-normal text-base leading-[100%] capitalize text-[color:var(--purple)] font-family cursor-pointer transition-colors ${
                    filter === opt.value
                      ? "bg-[var(--purple)] text-white"
                      : "hover:bg-[#f0f0ff]"
                  }`}
                  onClick={() => {
                    setFilter(opt.value);
                    setIsFilterOpen(false);
                  }}
                >
                  <span className="block pl-3">{opt.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ul className="w-full max-w-[520px] mx-auto">
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => (
            <li
              key={task.id}
              className="flex flex-col justify-between items-start py-3 border-b border-[color:var(--purple)]"
            >
              <div className="flex justify-between w-full items-center gap-3">
                <div
                  className="flex items-center gap-3 cursor-pointer"
                  onClick={() => toggleTask(task.id)}
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    readOnly
                    className="w-5 h-5 accent-indigo-500 border-indigo-400"
                  />
                  {editingId === task.id ? (
                    <input
                      type="text"
                      value={editText}
                      autoFocus
                      onChange={(e) => setEditText(e.target.value)}
                      onBlur={() => saveEdit(task.id)}
                      onKeyDown={(e) => e.key === "Enter" && saveEdit(task.id)}
                      className="flex-1 focus:border-[color:var(--purple)] focus:outline-none px-2 py-1 font-semibold text-base border rounded"
                    />
                  ) : (
                    <span
                      className={`font-[500] text-[20px] leading-[100%] font-family ${
                        task.completed
                          ? "line-through text-[rgba(37,37,37,0.5)]"
                          : "text-[color:var(--black)]"
                      }`}
                    >
                      {task.text}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-indigo-400">
                  <FaPen
                    className="cursor-pointer"
                    onClick={() => startEditing(task)}
                  />
                  <FaTrashAlt
                    className="cursor-pointer"
                    onClick={() => deleteTask(task.id)}
                  />
                </div>
              </div>

              {task.updatedAt && (
                <span className="text-sm text-gray-400 mt-1">
                  Edited: {formatTime(task.updatedAt)}
                </span>
              )}
            </li>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-6">
            <img src={detective} alt="Empty" className="w-40 h-40 mb-4" />
            <span className="font-normal text-xl leading-[100%] capitalize text-[color:var(--black)] font-family">
              Empty...
            </span>
          </div>
        )}
      </ul>
      <div className="relative min-h-[200px]">
        <div
          className="absolute bottom-0 right-0 cursor-pointer"
          onClick={() => setShowModal(true)}
        >
          <svg
            width="58"
            height="58"
            viewBox="0 0 58 58"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g filter="url(#filter0_d_17_249)">
              <circle cx="29" cy="29" r="25" fill="#6C63FF" />
            </g>
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M27.5 39.5C27.5 39.8978 27.658 40.2794 27.9393 40.5607C28.2206 40.842 28.6022 41 29 41C29.3978 41 29.7794 40.842 30.0607 40.5607C30.342 40.2794 30.5 39.8978 30.5 39.5V30.5H39.5C39.8978 30.5 40.2794 30.342 40.5607 30.0607C40.842 29.7794 41 29.3978 41 29C41 28.6022 40.842 28.2206 40.5607 27.9393C40.2794 27.658 39.8978 27.5 39.5 27.5H30.5V18.5C30.5 18.1022 30.342 17.7206 30.0607 17.4393C29.7794 17.158 29.3978 17 29 17C28.6022 17 28.2206 17.158 27.9393 17.4393C27.658 17.7206 27.5 18.1022 27.5 18.5V27.5H18.5C18.1022 27.5 17.7206 27.658 17.4393 27.9393C17.158 28.2206 17 28.6022 17 29C17 29.3978 17.158 29.7794 17.4393 30.0607C17.7206 30.342 18.1022 30.5 18.5 30.5H27.5V39.5Z"
              fill="#F7F7F7"
            />
          </svg>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="sm:w-[500px] w-[90%] p-3 h-[289px] rounded-2xl bg-[var(--white)]">
            <h2 className="font-medium p-6 text-2xl leading-[100%] uppercase text-[color:var(--black)] font-family mb-4">
              New Note
            </h2>
            <input
              type="text"
              placeholder="Input your note..."
              value={newNoteText}
              onChange={(e) => setNewNoteText(e.target.value)}
              className="border border-[color:var(--purple)] font-medium text-base leading-[100%] text-[#c3c1e5] font-family sm:w-[440px] w-[90%] h-[38px] px-4 py-2 rounded-[5px] border-solid mb-4 focus:border-[color:var(--purple)] focus:outline-none"
            />
            <div className="flex relative p-6 gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="absolute bottom-[-170%] left-8 cursor-pointer border font-medium text-lg leading-[100%] uppercase text-[color:var(--purple)] font-family border-[color:var(--purple)] w-[110px] h-[38px] px-[22px] py-2.5 rounded-[5px] hover:bg-[color:var(--purple)] hover:text-white transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={addTask}
                className="absolute w-[97px] cursor-pointer bottom-[-170%] right-8 font-medium text-lg leading-[100%] uppercase text-white font-family h-[38px] px-[22px] py-2.5 rounded-[5px] bg-[var(--purple)] hover:bg-[#5a52d4] transition-colors duration-200"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

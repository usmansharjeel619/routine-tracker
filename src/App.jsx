import React, { useState, useEffect } from "react";
import {
  Plus,
  Calendar,
  Clock,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Circle,
  Cloud,
  CloudOff,
  Loader,
} from "lucide-react";

const DailyRoutineTracker = () => {
  const API_KEY =
    "$2a$10$OJymgR0zBxSf4vsC7RW6JOEPe6A7jjCdHz6v/RF2AaAVkEVEwHCOe";
  const JSONBIN_BASE_URL = "https://api.jsonbin.io/v3";

  const [tasks, setTasks] = useState([
    {
      id: 1,
      name: "Wake up",
      time: "10:00",
      repeat: "daily",
      notes: "",
      dates: [],
      days: [],
    },
    {
      id: 2,
      name: "Breakfast",
      time: "10:30",
      repeat: "daily",
      notes: "",
      dates: [],
      days: [],
    },
    {
      id: 3,
      name: "Lunch",
      time: "13:00",
      repeat: "daily",
      notes: "Meal",
      dates: [],
      days: [],
    },
    {
      id: 4,
      name: "Dinner",
      time: "20:00",
      repeat: "daily",
      notes: "Meal",
      dates: [],
      days: [],
    },
    {
      id: 5,
      name: "Shower",
      time: "",
      repeat: "daily",
      notes: "",
      dates: [],
      days: [],
    },
    {
      id: 6,
      name: "Change Clothes",
      time: "",
      repeat: "dates",
      notes: "Every 2 days",
      dates: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31],
      days: [],
    },
    {
      id: 7,
      name: "Laundry",
      time: "",
      repeat: "days",
      notes: "Weekends",
      dates: [],
      days: [6, 0],
    },
    {
      id: 8,
      name: "Brush Teeth (Morning)",
      time: "",
      repeat: "daily",
      notes: "",
      dates: [],
      days: [],
    },
    {
      id: 9,
      name: "Brush Teeth (Night)",
      time: "",
      repeat: "daily",
      notes: "",
      dates: [],
      days: [],
    },
    {
      id: 10,
      name: "Face Wash (Morning)",
      time: "",
      repeat: "daily",
      notes: "",
      dates: [],
      days: [],
    },
    {
      id: 11,
      name: "Face Wash (Afternoon)",
      time: "",
      repeat: "daily",
      notes: "",
      dates: [],
      days: [],
    },
    {
      id: 12,
      name: "Face Wash (Night)",
      time: "",
      repeat: "daily",
      notes: "",
      dates: [],
      days: [],
    },
    {
      id: 13,
      name: "Sleep",
      time: "00:00",
      repeat: "daily",
      notes: "",
      dates: [],
      days: [],
    },
    {
      id: 14,
      name: "Hair Oiling",
      time: "",
      repeat: "days",
      notes: "",
      dates: [],
      days: [2, 5],
    },
    {
      id: 15,
      name: "Office with Team",
      time: "",
      repeat: "days",
      notes: "Work reminder",
      dates: [],
      days: [1, 2, 3, 4, 5],
    },
  ]);

  const [completions, setCompletions] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [binId, setBinId] = useState("");
  const [inputBinId, setInputBinId] = useState("");
  const [syncStatus, setSyncStatus] = useState("disconnected");
  const [lastSync, setLastSync] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const [newTask, setNewTask] = useState({
    name: "",
    time: "",
    repeat: "daily",
    notes: "",
    dates: [],
    days: [],
  });

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const monthDates = Array.from({ length: 31 }, (_, i) => i + 1);

  // Load bin ID from localStorage
  useEffect(() => {
    const storedBinId = localStorage.getItem("binId");
    if (storedBinId) {
      setBinId(storedBinId);
      loadFromCloud(storedBinId);
    } else {
      // Load from localStorage as fallback
      const stored = localStorage.getItem("taskCompletions");
      if (stored) setCompletions(JSON.parse(stored));
      const storedTasks = localStorage.getItem("tasks");
      if (storedTasks) setTasks(JSON.parse(storedTasks));
    }
  }, []);

  // Auto-sync when data changes
  useEffect(() => {
    if (binId && !isSyncing) {
      const timeoutId = setTimeout(() => {
        syncToCloud();
      }, 1000); // Debounce for 1 second
      return () => clearTimeout(timeoutId);
    }
  }, [tasks, completions, binId]);

  const createBin = async () => {
    setSyncStatus("syncing");
    setIsSyncing(true);

    try {
      const data = {
        tasks,
        completions,
        timestamp: new Date().toISOString(),
      };

      const response = await fetch(`${JSONBIN_BASE_URL}/b`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Master-Key": API_KEY,
          "X-Bin-Name": "routine-tracker-data",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const result = await response.json();
        const newBinId = result.metadata.id;
        setBinId(newBinId);
        localStorage.setItem("binId", newBinId);
        setLastSync(new Date().toISOString());
        setSyncStatus("synced");
        setTimeout(() => setSyncStatus("connected"), 2000);
      } else {
        throw new Error("Failed to create bin");
      }
    } catch (error) {
      console.error("Sync error:", error);
      setSyncStatus("error");
      setTimeout(() => setSyncStatus("disconnected"), 3000);
    } finally {
      setIsSyncing(false);
    }
  };

  const syncToCloud = async () => {
    if (!binId || isSyncing) return;

    setSyncStatus("syncing");
    setIsSyncing(true);

    try {
      const data = {
        tasks,
        completions,
        timestamp: new Date().toISOString(),
      };

      const response = await fetch(`${JSONBIN_BASE_URL}/b/${binId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "X-Master-Key": API_KEY,
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setLastSync(new Date().toISOString());
        localStorage.setItem("tasks", JSON.stringify(tasks));
        localStorage.setItem("taskCompletions", JSON.stringify(completions));
        setSyncStatus("synced");
        setTimeout(() => setSyncStatus("connected"), 2000);
      } else {
        throw new Error("Sync failed");
      }
    } catch (error) {
      console.error("Sync error:", error);
      setSyncStatus("error");
      setTimeout(() => setSyncStatus("connected"), 3000);
    } finally {
      setIsSyncing(false);
    }
  };

  const loadFromCloud = async (id) => {
    setSyncStatus("syncing");
    setIsSyncing(true);

    try {
      const response = await fetch(`${JSONBIN_BASE_URL}/b/${id}/latest`, {
        headers: {
          "X-Master-Key": API_KEY,
        },
      });

      if (response.ok) {
        const result = await response.json();
        const data = result.record;

        setTasks(data.tasks || tasks);
        setCompletions(data.completions || {});
        setLastSync(data.timestamp);
        localStorage.setItem("tasks", JSON.stringify(data.tasks || tasks));
        localStorage.setItem(
          "taskCompletions",
          JSON.stringify(data.completions || {})
        );
        localStorage.setItem("binId", id);
        setBinId(id);
        setSyncStatus("synced");
        setTimeout(() => setSyncStatus("connected"), 2000);
      } else {
        throw new Error("Failed to load data");
      }
    } catch (error) {
      console.error("Load error:", error);
      setSyncStatus("error");
      setTimeout(() => setSyncStatus("disconnected"), 3000);
    } finally {
      setIsSyncing(false);
    }
  };

  const connectWithBinId = async () => {
    if (!inputBinId.trim()) return;

    await loadFromCloud(inputBinId.trim());
    setShowSyncModal(false);
    setInputBinId("");
  };

  const shouldShowTask = (task, dateStr) => {
    const date = new Date(dateStr);
    const dayOfWeek = date.getDay();
    const dayOfMonth = date.getDate();

    if (task.repeat === "daily") return true;
    if (task.repeat === "days") return task.days.includes(dayOfWeek);
    if (task.repeat === "dates") return task.dates.includes(dayOfMonth);
    return false;
  };

  const getFilteredTasks = () => {
    return tasks
      .filter((task) => shouldShowTask(task, selectedDate))
      .sort((a, b) => {
        if (!a.time && !b.time) return 0;
        if (!a.time) return 1;
        if (!b.time) return -1;
        return a.time.localeCompare(b.time);
      });
  };

  const handleTaskStatus = (taskId, status) => {
    const key = `${selectedDate}-${taskId}`;
    setCompletions((prev) => ({
      ...prev,
      [key]: status,
    }));
  };

  const addTask = () => {
    if (!newTask.name.trim()) return;

    const task = {
      id: Date.now(),
      ...newTask,
    };

    setTasks((prev) => [...prev, task]);
    setNewTask({
      name: "",
      time: "",
      repeat: "daily",
      notes: "",
      dates: [],
      days: [],
    });
    setShowAddModal(false);
  };

  const updateTask = () => {
    if (!editingTask.name.trim()) return;

    setTasks((prev) =>
      prev.map((t) => (t.id === editingTask.id ? editingTask : t))
    );
    setEditingTask(null);
    setShowEditModal(false);
  };

  const deleteTask = (taskId) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      setShowEditModal(false);
      setEditingTask(null);
    }
  };

  const toggleDay = (day, isEditing = false) => {
    const taskToUpdate = isEditing ? editingTask : newTask;
    const setter = isEditing ? setEditingTask : setNewTask;

    const days = taskToUpdate.days.includes(day)
      ? taskToUpdate.days.filter((d) => d !== day)
      : [...taskToUpdate.days, day];

    setter((prev) => ({ ...prev, days }));
  };

  const toggleDate = (date, isEditing = false) => {
    const taskToUpdate = isEditing ? editingTask : newTask;
    const setter = isEditing ? setEditingTask : setNewTask;

    const dates = taskToUpdate.dates.includes(date)
      ? taskToUpdate.dates.filter((d) => d !== date)
      : [...taskToUpdate.dates, date];

    setter((prev) => ({ ...prev, dates }));
  };

  const getProgress = () => {
    const todayTasks = getFilteredTasks();
    if (todayTasks.length === 0) return 0;

    const completed = todayTasks.filter((task) => {
      const key = `${selectedDate}-${task.id}`;
      return completions[key] === "done";
    }).length;

    return Math.round((completed / todayTasks.length) * 100);
  };

  const getDatesWithData = () => {
    const dates = new Set();
    Object.keys(completions).forEach((key) => {
      const date = key.split("-")[0];
      dates.add(date);
    });
    return Array.from(dates).sort().reverse();
  };

  const copyBinId = () => {
    navigator.clipboard.writeText(binId);
    alert("Sync ID copied to clipboard!");
  };

  const TaskForm = ({ task, setter, onSubmit, onCancel, isEditing }) => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Task Name *
        </label>
        <input
          type="text"
          value={task.name}
          onChange={(e) =>
            setter((prev) => ({ ...prev, name: e.target.value }))
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="Enter task name"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Time (Optional)
        </label>
        <input
          type="time"
          value={task.time}
          onChange={(e) =>
            setter((prev) => ({ ...prev, time: e.target.value }))
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Repeat
        </label>
        <select
          value={task.repeat}
          onChange={(e) =>
            setter((prev) => ({ ...prev, repeat: e.target.value }))
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          <option value="daily">Daily</option>
          <option value="days">Select Days of Week</option>
          <option value="dates">Select Dates of Month</option>
        </select>
      </div>

      {task.repeat === "days" && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Days of Week
          </label>
          <div className="flex flex-wrap gap-2">
            {dayNames.map((day, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => toggleDay(idx, isEditing)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  task.days.includes(idx)
                    ? "bg-purple-500 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>
      )}

      {task.repeat === "dates" && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dates of Month
          </label>
          <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
            {monthDates.map((date) => (
              <button
                key={date}
                type="button"
                onClick={() => toggleDate(date, isEditing)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  task.dates.includes(date)
                    ? "bg-purple-500 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                {date}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notes (Optional)
        </label>
        <textarea
          value={task.notes}
          onChange={(e) =>
            setter((prev) => ({ ...prev, notes: e.target.value }))
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          rows="2"
          placeholder="Add any notes..."
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button
          onClick={onSubmit}
          className="flex-1 bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors font-medium"
        >
          {isEditing ? "Update Task" : "Add Task"}
        </button>
        <button
          onClick={onCancel}
          className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors font-medium"
        >
          Cancel
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <h1 className="text-3xl font-bold text-gray-800">
              Daily Routine Tracker
            </h1>

            {/* Sync Status */}
            <button
              onClick={() => setShowSyncModal(true)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                syncStatus === "synced"
                  ? "bg-green-100 text-green-700"
                  : syncStatus === "syncing"
                  ? "bg-blue-100 text-blue-700"
                  : syncStatus === "error"
                  ? "bg-red-100 text-red-700"
                  : syncStatus === "connected"
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {syncStatus === "syncing" ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : syncStatus === "synced" || syncStatus === "connected" ? (
                <Cloud className="w-4 h-4" />
              ) : (
                <CloudOff className="w-4 h-4" />
              )}
              <span className="text-sm font-medium">
                {syncStatus === "synced"
                  ? "Synced"
                  : syncStatus === "syncing"
                  ? "Syncing..."
                  : syncStatus === "connected"
                  ? "Connected"
                  : syncStatus === "error"
                  ? "Error"
                  : "Not Synced"}
              </span>
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-600">
                Today's Progress
              </span>
              <span className="text-sm font-bold text-purple-600">
                {getProgress()}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${getProgress()}%` }}
              />
            </div>
          </div>

          {/* Date Selector & View Toggle */}
          <div className="flex gap-3 flex-wrap items-center">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="flex-1 min-w-[200px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            />
            <button
              onClick={() =>
                setSelectedDate(new Date().toISOString().split("T")[0])
              }
              className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors font-medium"
            >
              Today
            </button>
            <button
              onClick={() => setShowHistoryModal(true)}
              className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors font-medium flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              History
            </button>
          </div>
        </div>

        {/* Tasks List */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">
              {selectedDate === new Date().toISOString().split("T")[0]
                ? "Today's Tasks"
                : "Tasks for " + new Date(selectedDate).toLocaleDateString()}
            </h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors flex items-center gap-2 font-medium"
            >
              <Plus className="w-5 h-5" />
              Add Task
            </button>
          </div>

          <div className="space-y-3">
            {getFilteredTasks().map((task) => {
              const key = `${selectedDate}-${task.id}`;
              const status = completions[key];

              return (
                <div
                  key={task.id}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    status === "done"
                      ? "bg-green-50 border-green-200"
                      : status === "not-done"
                      ? "bg-red-50 border-red-200"
                      : "bg-gray-50 border-gray-200 hover:border-purple-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {task.time && (
                          <span className="text-purple-600 font-semibold flex items-center gap-1 text-sm">
                            <Clock className="w-4 h-4" />
                            {task.time}
                          </span>
                        )}
                        <h3 className="font-semibold text-gray-800 truncate">
                          {task.name}
                        </h3>
                      </div>
                      {task.notes && (
                        <p className="text-sm text-gray-600">{task.notes}</p>
                      )}
                      <div className="text-xs text-gray-500 mt-1">
                        {task.repeat === "daily" && "Daily"}
                        {task.repeat === "days" &&
                          `${task.days.map((d) => dayNames[d]).join(", ")}`}
                        {task.repeat === "dates" &&
                          `Dates: ${task.dates.join(", ")}`}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingTask(task);
                          setShowEditModal(true);
                        }}
                        className="p-2 text-gray-500 hover:text-purple-600 hover:bg-purple-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>

                      <button
                        onClick={() =>
                          handleTaskStatus(
                            task.id,
                            status === "done" ? null : "done"
                          )
                        }
                        className={`p-2 rounded-lg transition-colors ${
                          status === "done"
                            ? "bg-green-500 text-white"
                            : "text-gray-400 hover:text-green-600 hover:bg-green-100"
                        }`}
                      >
                        <CheckCircle className="w-6 h-6" />
                      </button>

                      <button
                        onClick={() =>
                          handleTaskStatus(
                            task.id,
                            status === "not-done" ? null : "not-done"
                          )
                        }
                        className={`p-2 rounded-lg transition-colors ${
                          status === "not-done"
                            ? "bg-red-500 text-white"
                            : "text-gray-400 hover:text-red-600 hover:bg-red-100"
                        }`}
                      >
                        <XCircle className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {getFilteredTasks().length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <Circle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">No tasks scheduled for this day</p>
              </div>
            )}
          </div>
        </div>

        {/* Sync Modal */}
        {showSyncModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-lg w-full">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Cloud Sync
              </h2>

              <div className="space-y-6">
                {binId ? (
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-2">
                      Your Sync ID
                    </h3>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={binId}
                        readOnly
                        className="flex-1 px-4 py-3 bg-gray-100 border border-gray-300 rounded-lg font-mono text-sm"
                      />
                      <button
                        onClick={copyBinId}
                        className="px-4 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors font-medium"
                      >
                        Copy
                      </button>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Use this ID on another device to sync your data
                    </p>
                  </div>
                ) : (
                  <div>
                    <button
                      onClick={createBin}
                      disabled={syncStatus === "syncing"}
                      className="w-full bg-purple-500 text-white px-4 py-3 rounded-lg hover:bg-purple-600 transition-colors font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {syncStatus === "syncing" ? (
                        <>
                          <Loader className="w-5 h-5 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        <>
                          <Cloud className="w-5 h-5" />
                          Enable Cloud Sync
                        </>
                      )}
                    </button>
                    <p className="text-sm text-gray-600 mt-2">
                      Create a sync ID to enable cloud backup and multi-device
                      sync
                    </p>
                  </div>
                )}

                <div className="border-t pt-6">
                  <h3 className="font-semibold text-gray-700 mb-2">
                    Connect Another Device
                  </h3>
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={inputBinId}
                      onChange={(e) => setInputBinId(e.target.value)}
                      placeholder="Enter Sync ID"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 font-mono"
                    />
                    <button
                      onClick={connectWithBinId}
                      disabled={!inputBinId.trim() || syncStatus === "syncing"}
                      className="w-full bg-blue-500 text-white px-4 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {syncStatus === "syncing" ? (
                        <>
                          <Loader className="w-5 h-5 animate-spin" />
                          Connecting...
                        </>
                      ) : (
                        <>
                          <Cloud className="w-5 h-5" />
                          Connect & Sync
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    Enter the Sync ID from your other device
                  </p>
                </div>

                {lastSync && (
                  <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                    Last synced: {new Date(lastSync).toLocaleString()}
                  </div>
                )}

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-900 mb-2">
                    How it works:
                  </h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Your data is stored securely in the cloud</li>
                    <li>• Changes sync automatically across all devices</li>
                    <li>• Use the same Sync ID on multiple devices</li>
                    <li>• Access your data from anywhere</li>
                  </ul>
                </div>
              </div>

              <button
                onClick={() => setShowSyncModal(false)}
                className="w-full mt-4 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors font-medium"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Add Task Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Add New Task
              </h2>
              <TaskForm
                task={newTask}
                setter={setNewTask}
                onSubmit={addTask}
                onCancel={() => {
                  setShowAddModal(false);
                  setNewTask({
                    name: "",
                    time: "",
                    repeat: "daily",
                    notes: "",
                    dates: [],
                    days: [],
                  });
                }}
                isEditing={false}
              />
            </div>
          </div>
        )}

        {/* Edit Task Modal */}
        {showEditModal && editingTask && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-800">Edit Task</h2>
                <button
                  onClick={() => deleteTask(editingTask.id)}
                  className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
              <TaskForm
                task={editingTask}
                setter={setEditingTask}
                onSubmit={updateTask}
                onCancel={() => {
                  setShowEditModal(false);
                  setEditingTask(null);
                }}
                isEditing={true}
              />
            </div>
          </div>
        )}

        {/* History Modal */}
        {showHistoryModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-800">History</h2>
                <button
                  onClick={() => setShowHistoryModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                {getDatesWithData().map((date) => {
                  const dateTasks = tasks.filter((task) =>
                    shouldShowTask(task, date)
                  );
                  const completed = dateTasks.filter(
                    (task) => completions[`${date}-${task.id}`] === "done"
                  ).length;
                  const notDone = dateTasks.filter(
                    (task) => completions[`${date}-${task.id}`] === "not-done"
                  ).length;
                  const progress =
                    dateTasks.length > 0
                      ? Math.round((completed / dateTasks.length) * 100)
                      : 0;

                  return (
                    <div
                      key={date}
                      className="p-4 border-2 border-gray-200 rounded-xl hover:border-purple-300 transition-all cursor-pointer"
                      onClick={() => {
                        setSelectedDate(date);
                        setShowHistoryModal(false);
                      }}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="font-semibold text-gray-800">
                          {new Date(date).toLocaleDateString("en-US", {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </h3>
                        <span className="text-sm font-bold text-purple-600">
                          {progress}%
                        </span>
                      </div>
                      <div className="flex gap-4 text-sm text-gray-600 mb-2">
                        <span className="flex items-center gap-1">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          {completed} completed
                        </span>
                        <span className="flex items-center gap-1">
                          <XCircle className="w-4 h-4 text-red-600" />
                          {notDone} missed
                        </span>
                        <span className="flex items-center gap-1">
                          <Circle className="w-4 h-4 text-gray-400" />
                          {dateTasks.length - completed - notDone} pending
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  );
                })}

                {getDatesWithData().length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">No history data yet</p>
                    <p className="text-sm">
                      Start completing tasks to build your history
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DailyRoutineTracker;

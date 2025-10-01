"use client";

import { useState, useEffect } from "react";
import { Trash2, CheckCircle2, Search, Download } from "lucide-react";

function Card({ children, className }) {
  return <div className={`bg-white rounded-2xl shadow ${className}`}>{children}</div>;
}

function CardContent({ children, className }) {
  return <div className={className}>{children}</div>;
}

function Button({ children, className, onClick, variant }) {
  let base =
    "rounded-xl px-4 py-2 font-medium transition shadow-sm focus:outline-none";
  let styles =
    variant === "ghost"
      ? "bg-transparent hover:bg-gray-100"
      : "bg-blue-600 text-white hover:bg-blue-700";
  return (
    <button className={`${base} ${styles} ${className}`} onClick={onClick}>
      {children}
    </button>
  );
}

function Input({ value, onChange, placeholder, icon }) {
  return (
    <div className="relative">
      {icon && <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />}
      <input
        className={`w-full rounded-xl border border-gray-300 p-2 pl-${icon ? "9" : "3"} focus:ring-2 focus:ring-blue-500`}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </div>
  );
}

function Textarea({ value, onChange, placeholder }) {
  return (
    <textarea
      className="w-full rounded-xl border border-gray-300 p-2 focus:ring-2 focus:ring-blue-500"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
    />
  );
}

function Select({ value, onChange, options }) {
  return (
    <select
      className="w-full rounded-xl border border-gray-300 p-2 focus:ring-2 focus:ring-blue-500"
      value={value}
      onChange={onChange}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

function exportToCSV(data, filename) {
  if (!data || data.length === 0) return;
  const header = Object.keys(data[0]);
  const csv = [
    header.join(","),
    ...data.map((row) =>
      header.map((field) => JSON.stringify(row[field] ?? "")).join(",")
    ),
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

export default function CallbackQueue() {
  const [queue, setQueue] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [staffName, setStaffName] = useState("");

  useEffect(() => {
    const savedQueue = localStorage.getItem("callback-queue");
    const savedCompleted = localStorage.getItem("callback-completed");
    if (savedQueue) setQueue(JSON.parse(savedQueue));
    if (savedCompleted) setCompleted(JSON.parse(savedCompleted));
  }, []);

  useEffect(() => {
    localStorage.setItem("callback-queue", JSON.stringify(queue));
  }, [queue]);

  useEffect(() => {
    localStorage.setItem("callback-completed", JSON.stringify(completed));
  }, [completed]);

  const addToQueue = () => {
    if (!phone.trim()) return;
    const newEntry = {
      id: Date.now(),
      name: name || "Unknown Caller",
      phone,
      notes,
      time: new Date().toLocaleString(),
    };
    setQueue([...queue, newEntry]);
    setName("");
    setPhone("");
    setNotes("");
  };

  const removeFromQueue = (id) => {
    setQueue(queue.filter((item) => item.id !== id));
  };

  const markAsCompleted = (id) => {
    const entry = queue.find((item) => item.id === id);
    if (!entry) return;
    let assignedStaff = staffName.trim() || "Unknown Staff";
    setCompleted([
      ...completed,
      {
        ...entry,
        completedAt: new Date().toLocaleString(),
        staff: assignedStaff,
      },
    ]);
    removeFromQueue(id);
  };

  const filteredQueue = queue
    .filter((entry) =>
      [entry.name, entry.phone, entry.notes]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "newest") return b.id - a.id;
      if (sortBy === "oldest") return a.id - b.id;
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return 0;
    });

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Callback Queue</h1>

      <Card className="mb-6">
        <CardContent className="space-y-3 p-4">
          <div className="flex gap-2">
            <Input
              placeholder="Search by name, phone, or notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon
            />
            <Button
              variant="ghost"
              onClick={() => exportToCSV([...queue, ...completed], "callback-log.csv")}
            >
              <Download className="h-5 w-5 text-blue-500" />
            </Button>
          </div>
          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={[
              { value: "newest", label: "Sort by Newest" },
              { value: "oldest", label: "Sort by Oldest" },
              { value: "name", label: "Sort by Name" },
            ]}
          />
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardContent className="space-y-3 p-4">
          <Input
            placeholder="Caller Name (optional)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Textarea
            placeholder="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <Button className="w-full" onClick={addToQueue}>
            Add to Queue
          </Button>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardContent className="space-y-3 p-4">
          <Input
            placeholder="Staff Member Name (for completed callbacks)"
            value={staffName}
            onChange={(e) => setStaffName(e.target.value)}
          />
        </CardContent>
      </Card>

      <div className="space-y-4">
        {filteredQueue.length === 0 && (
          <p className="text-gray-500">No matching callbacks</p>
        )}

        {filteredQueue.map((entry) => (
          <Card key={entry.id} className="shadow">
            <CardContent className="flex justify-between items-start p-4">
              <div>
                <p className="font-semibold">{entry.name}</p>
                <p className="text-sm text-gray-600">📞 {entry.phone}</p>
                <p className="text-sm">
                  📝 {entry.notes || "No notes provided"}
                </p>
                <p className="text-xs text-gray-400">Added: {entry.time}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => markAsCompleted(entry.id)}>
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                </Button>
                <Button variant="ghost" onClick={() => removeFromQueue(entry.id)}>
                  <Trash2 className="h-5 w-5 text-red-500" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {completed.length > 0 && (
        <div className="mt-10">
          <h2 className="text-xl font-semibold mb-4">Completed Calls</h2>
          <div className="space-y-4">
            {completed.map((entry) => (
              <Card key={entry.id} className="shadow bg-green-50">
                <CardContent className="p-4">
                  <p className="font-semibold">{entry.name}</p>
                  <p className="text-sm text-gray-600">📞 {entry.phone}</p>
                  <p className="text-sm">📝 {entry.notes || "No notes provided"}</p>
                  <p className="text-xs text-gray-400">Added: {entry.time}</p>
                  <p className="text-xs text-green-600">Completed: {entry.completedAt}</p>
                  <p className="text-xs text-blue-600">Staff: {entry.staff}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

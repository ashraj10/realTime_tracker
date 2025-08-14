import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { addDocument } from "../firebase/CloudFirestore/SetData";
import Loader from "./Loader";
import TaskList from "./TaskList";
import { updateArray } from "../firebase/CloudFirestore/UpdateData";

const TaskForm = () => {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("low");
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  let userData = JSON.parse(localStorage.getItem("user"));
  console.log(userData);

  const [reloadData, setReloadData] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    let payload = {
      title,
      category,
      priority,
      completed: false,
      userId: userData.userId,
    };
    try {
      let createTask = await addDocument("createTask", payload);

      let updateUserArray = await updateArray(
        "user",
        userData.userId,
        "task",
        createTask.uid
      );

      console.log(updateUserArray);
      setTitle("");
      setCategory("");
      setPriority("low");
      setReloadData(!reloadData);
    } catch (err) {
      console.error("Error adding task:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="container py-5">
        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6">
              <input
                placeholder="Task title"
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <input
                placeholder="Category"
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>
          </div>
          <div className="row mt-3">
            <div className="col-md-6">
              <select
                value={priority}
                className="form-control"
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div className="d-flex justify-content-end mt-3">
            <button class="btn btn-primary" type="submit">
              Add Task
            </button>
          </div>
        </form>

        {loading ? <Loader /> : <TaskList reloadData={reloadData} />}
      </div>
    </>
  );
};

export default TaskForm;

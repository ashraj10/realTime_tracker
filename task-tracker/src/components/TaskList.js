import React, { useEffect, useState, useCallback } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { getCollectionData } from "../firebase/CloudFirestore/GetData";
import { updateDocument } from "../firebase/CloudFirestore/UpdateData";
import { deleteTask } from "../firebase/CloudFirestore/DeleteData";
import Loader from "./Loader";



const TaskList = ({reloadData}) => {
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all"); 
  const [priorityFilter, setPriorityFilter] = useState("all"); 
  const [searchQuery, setSearchQuery] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", category: "", priority: "medium" });
  const [loading, setLoading] = useState(false);

  // Fetch tasks from Firestore
  const fetchTasks = useCallback(async () => {
    const data = await getCollectionData("createTask");
    setTasks(data);
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks,reloadData]);

  // Filter + search logic
  const filteredTasks = tasks
    .filter((task) => {
      if (statusFilter === "completed") return task.completed;
      if (statusFilter === "active") return !task.completed;
      return true;
    })
    .filter((task) => {
      if (priorityFilter === "all") return true;
      return task.priority === priorityFilter;
    })
    .filter((task) =>
      task.title?.toLowerCase().includes(searchQuery.toLowerCase())
    );

  // Drag & Drop reorder handler
  // const onDragEnd = (result) => {
  //   console.log("Drag ended:", result);
  //   if (!result.destination) return;
  //   const items = Array.from(filteredTasks);
  //   const [reorderedItem] = items.splice(result.source.index, 1);
  //   items.splice(result.destination.index, 0, reorderedItem);

  //   // Update tasks in local state
  //   setTasks((prev) => {
  //     const updated = [...prev];
  //     filteredTasks.forEach((task, i) => {
  //       const idx = updated.findIndex((t) => t.id === task.id);
  //       if (idx > -1) updated[idx] = items[i];
  //     });
  //     return updated;
  //   });
  // };


  const onDragEnd = (result) => {
  if (!result.destination) return;

  setTasks((prevTasks) => {
    const updated = Array.from(prevTasks);
    const [movedItem] = updated.splice(result.source.index, 1);
    updated.splice(result.destination.index, 0, movedItem);
    return updated;
  });
};


  const toggleComplete = async (task) => {
    try{
setLoading(true);
      await updateDocument ("createTask", task.id, { completed: !task.completed });
      fetchTasks();
    }catch (err) {
      console.error("Error updating task completion:", err);
    }finally {
      setLoading(false);
    }
  };

  // Delete task
  const deleteTaskId = async (id) => {
    console.log("Deleting task with ID:", id);
    try{

      let DeleteMyTask = await deleteTask( "createTask", id);
  
      console.log("Task deleted:", DeleteMyTask);
      fetchTasks();
      setLoading(true);
    } catch (err) {
      console.error("Error deleting task:", err);
    }finally{
      setLoading(false);
    }
  };

  // Start editing
  const startEdit = (task) => {
    setEditingTaskId(task.id);
    setEditForm({ title: task.title, category: task.category, priority: task.priority });
  };

  // Save edit
  const saveEdit = async (id) => {
    try{
setLoading(true);
      await updateDocument("createTask", id, {
        title: editForm.title,
        category: editForm.category,
        priority: editForm.priority,
      });
      setEditingTaskId(null);
      fetchTasks();
    }catch (err) {
      console.error("Error saving task edit:", err);
    }finally{
      setLoading(false);
    }
  };

  return (
    <div className="task-list-container" style={{ margin: "20px auto auto auto" }}>
       {loading?<Loader/>:""}
      <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
        <input
          type="text"
          className="form-control"
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          
        />
        <select className="form-control" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: "8px" }}>
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>
        <select className="form-control" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} style={{ padding: "8px" }}>
          <option value="all">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="tasks" >
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef} className="flex justify-center flex-wrap gap-3">
              {filteredTasks.length === 0 && (
                <div style={{ textAlign: "center", padding: "10px" }}>No tasks found</div>
              )}
              {filteredTasks.map((task, index) => (
                <Draggable key={task.id} draggableId={task.id} index={index}>
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      style={{
                        padding: "12px",
                        marginBottom: "8px",
                        background: task.completed ? "#d4edda" : "#fff3cd",
                        border: "1px solid #ccc",
                        borderRadius: "6px",
                        width: "100%",
                        ...provided.draggableProps.style,
                      }}
                    >
                      {/* Edit Mode */}
                      {editingTaskId === task.id ? (
                        <div>
                          <input
                            type="text"
                             className="form-control"
                            value={editForm.title}
                            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                            placeholder="Title"
                            style={{ width: "100%", marginBottom: "5px", padding: "6px" }}
                          />
                          <input
                            type="text"
                             className="form-control"
                            value={editForm.category}
                            onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                            placeholder="Category"
                            style={{ width: "100%", marginBottom: "5px", padding: "6px" }}
                          />
                          <select
                           className="form-control"
                            value={editForm.priority}
                            onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                            style={{ width: "100%", padding: "6px" }}
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                          <div style={{ marginTop: "8px", display: "flex", gap: "5px" }}>
                            <button class="btn btn-primary" onClick={() => saveEdit(task.id)} style={{ padding: "6px 10px" }}>Save</button>
                            <button class="btn btn-secondary" onClick={() => setEditingTaskId(null)} style={{ padding: "6px 10px" }}>Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div style={{ fontWeight: "bold", fontSize: "1.1em" }}>{task.title}</div>
                          <div style={{ fontSize: "0.85em", color: "#555" }}>
                            Category: {task.category} | Priority: {task.priority}
                          </div>
                          <div style={{ fontSize: "0.8em", color: "#888" }}>
                            Status: {task.completed ? "Completed" : "Active"}
                          </div>
                          <div style={{ marginTop: "8px", display: "flex", gap: "10px",alignItems:"center" }}>
                            <label>
                              <input
                              
                                type="checkbox"
                                checked={task.completed}
                                onChange={() => toggleComplete(task)}
                              />{" "}
                              Mark Complete
                            </label>
                            <button class="btn btn-secondary" onClick={() => startEdit(task)} style={{ padding: "4px 8px" }}>Edit</button>
                            <button class="btn btn-danger" onClick={() => deleteTaskId(task.id)} style={{ padding: "4px 8px" }}>Delete</button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
};

export default TaskList;

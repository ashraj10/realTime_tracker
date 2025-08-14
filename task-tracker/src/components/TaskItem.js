import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Draggable } from 'react-beautiful-dnd';
import { deleteTask, toggleTask, updateTask } from '../redux/action';
// import { deleteTask, toggleTask, updateTask } from '../redux/actions';

const TaskItem = ({ task, index }) => {
  const dispatch = useDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const [editedTask, setEditedTask] = useState({ ...task });

  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'high': return 'bg-danger';
      case 'medium': return 'bg-warning';
      case 'low': return 'bg-success';
      default: return 'bg-secondary';
    }
  };

  const handleUpdate = () => {
    dispatch(updateTask(editedTask));
    setIsEditing(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditedTask({ ...editedTask, [name]: value });
  };

  return (
    <Draggable 
      draggableId={task.id.toString()}  // Ensure ID is string
      index={index}
    >
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          style={{
            ...provided.draggableProps.style,
            opacity: snapshot.isDragging ? 0.8 : 1,
          }}
        >
          <div className="card-body">
            {isEditing ? (
              <div className="row">
                <div className="col-md-4 mb-2">
                  <input
                    className="form-control"
                    type="text"
                    name="title"
                    value={editedTask.title}
                    onChange={handleChange}
                    placeholder="Task title"
                  />
                </div>
                <div className="col-md-3 mb-2">
                  <input
                    className="form-control"
                    type="text"
                    name="category"
                    value={editedTask.category}
                    onChange={handleChange}
                    placeholder="Category"
                  />
                </div>
                <div className="col-md-3 mb-2">
                  <select
                    className="form-select"
                    name="priority"
                    value={editedTask.priority}
                    onChange={handleChange}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="col-md-2 d-flex">
                  <button 
                    className="btn btn-success me-2 flex-grow-1"
                    onClick={handleUpdate}
                  >
                    Save
                  </button>
                  <button 
                    className="btn btn-secondary flex-grow-1"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="row align-items-center">
                <div className="col-md-1 mt-2">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={task.completed}
                    onChange={() => dispatch(toggleTask(task.id))}
                    style={{ transform: 'scale(1.5)' }}
                  />
                </div>
                <div className={`col-md-4 mt-2 ${task.completed ? 'text-decoration-line-through text-muted' : ''}`}>
                  {task.title}
                </div>
                <div className="col-md-2 mt-2">
                  <span className="badge bg-info">{task.category}</span>
                </div>
                <div className="col-md-2 mt-2">
                  <span className={`badge ${getPriorityBadgeClass(task.priority)}`}>
                    {task.priority}
                  </span>
                </div>
                <div className="col-md-3 mt-2 d-flex justify-content-end">
                  <button 
                    className="btn btn-outline-primary btn-sm me-2"
                    onClick={() => setIsEditing(true)}
                  >
                    Edit
                  </button>
                  <button 
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => dispatch(deleteTask(task.id))}
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
};

export default TaskItem;
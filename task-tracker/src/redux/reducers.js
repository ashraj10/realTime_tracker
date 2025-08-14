import { v4 as uuidv4 } from 'uuid';
import { ADD_TASK, DELETE_TASK, IMPORT_TASKS, REDO_ACTION, REORDER_TASKS, SET_FILTER, SET_SEARCH_QUERY, TOGGLE_TASK, UNDO_ACTION, UPDATE_TASK } from './action';
// import {
//   ADD_TASK, TOGGLE_TASK, DELETE_TASK, UPDATE_TASK,
//   SET_FILTER, SET_SEARCH_QUERY, REORDER_TASKS,
//   IMPORT_TASKS, UNDO_ACTION, REDO_ACTION
// } from './actions';

const initialState = {
  present: {
    tasks: JSON.parse(localStorage.getItem('tasks')) || [],
    filter: 'all',
    searchQuery: '',
  },
  past: [],
  future: []
};

const reducer = (state = initialState, action) => {
  let updatedTasks;
  const { present } = state;

  switch (action.type) {
    case ADD_TASK:
      updatedTasks = [...present.tasks, { ...action.payload, id: uuidv4() }];
      break;
    case TOGGLE_TASK:
      updatedTasks = present.tasks.map(task =>
        task.id === action.payload ? { ...task, completed: !task.completed } : task
      );
      break;
    case DELETE_TASK:
      updatedTasks = present.tasks.filter(task => task.id !== action.payload);
      break;
    case UPDATE_TASK:
      updatedTasks = present.tasks.map(task =>
        task.id === action.payload.id ? { ...action.payload } : task
      );
      break;
    case REORDER_TASKS:
      updatedTasks = action.payload;
      break;
    case IMPORT_TASKS:
      updatedTasks = action.payload;
      break;
    case UNDO_ACTION:
      if (state.past.length === 0) return state;
      return {
        past: state.past.slice(0, -1),
        present: state.past[state.past.length - 1],
        future: [state.present, ...state.future]
      };
    case REDO_ACTION:
      if (state.future.length === 0) return state;
      return {
        past: [...state.past, state.present],
        present: state.future[0],
        future: state.future.slice(1)
      };
    default:
      updatedTasks = present.tasks;
  }

  if ([ADD_TASK, TOGGLE_TASK, DELETE_TASK, UPDATE_TASK, REORDER_TASKS, IMPORT_TASKS].includes(action.type)) {
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    return {
      past: [...state.past, state.present],
      present: {
        ...present,
        tasks: updatedTasks,
        filter: action.type === SET_FILTER ? action.payload : present.filter,
        searchQuery: action.type === SET_SEARCH_QUERY ? action.payload : present.searchQuery,
      },
      future: []
    };
  }

  return {
    ...state,
    present: {
      ...present,
      filter: action.type === SET_FILTER ? action.payload : present.filter,
      searchQuery: action.type === SET_SEARCH_QUERY ? action.payload : present.searchQuery,
    }
  };
};

export default reducer;
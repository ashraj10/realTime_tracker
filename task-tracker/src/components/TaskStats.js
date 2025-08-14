import React from 'react';
import { useSelector } from 'react-redux';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const TaskStats = () => {
  const { present } = useSelector(state => state);
  const { tasks } = present;

  const completedCount = tasks.filter(task => task.completed).length;
  const pendingCount = tasks.length - completedCount;

  const priorityCount = tasks.reduce((acc, task) => {
    acc[task.priority] = (acc[task.priority] || 0) + 1;
    return acc;
  }, {});

  const completionData = {
    labels: ['Completed', 'Pending'],
    datasets: [
      {
        data: [completedCount, pendingCount],
        backgroundColor: ['#28a745', '#dc3545'],
      },
    ],
  };

  const priorityData = {
    labels: ['High', 'Medium', 'Low'],
    datasets: [
      {
        data: [priorityCount.high || 0, priorityCount.medium || 0, priorityCount.low || 0],
        backgroundColor: ['#dc3545', '#ffc107', '#28a745'],
      },
    ],
  };

  return (
    <div className="row mb-4">
      <div className="col-md-6">
        <div className="card">
          <div className="card-header">Completion Status</div>
          <div className="card-body">
            <Pie data={completionData} />
          </div>
        </div>
      </div>
      <div className="col-md-6">
        <div className="card">
          <div className="card-header">Priority Distribution</div>
          <div className="card-body">
            <Pie data={priorityData} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskStats;
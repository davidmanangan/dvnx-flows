import { Component } from '@angular/core';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard-container">
      <h1>Dashboard</h1>
      <div class="dashboard-grid">
        <div class="dashboard-card">
          <h3>Total Workflows</h3>
          <p class="stat-value">0</p>
        </div>
        <div class="dashboard-card">
          <h3>Running Executions</h3>
          <p class="stat-value">0</p>
        </div>
        <div class="dashboard-card">
          <h3>Completed Today</h3>
          <p class="stat-value">0</p>
        </div>
        <div class="dashboard-card">
          <h3>Failed Executions</h3>
          <p class="stat-value">0</p>
        </div>
      </div>

      <h2>Recent Executions</h2>
      <table class="executions-table">
        <thead>
          <tr>
            <th>Workflow</th>
            <th>Status</th>
            <th>Started At</th>
            <th>Duration</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colspan="4" class="no-data">No recent executions</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .dashboard-container {
      max-width: 1200px;
      margin: 0 auto;
    }
    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }
    .dashboard-card {
      background: white;
      padding: 1.5rem;
      border-radius: 0.5rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
    .dashboard-card h3 {
      margin-top: 0;
      color: #6b7280;
      font-size: 0.875rem;
      font-weight: 600;
      text-transform: uppercase;
    }
    .stat-value {
      font-size: 2rem;
      font-weight: bold;
      color: #1f2937;
      margin: 0.5rem 0 0 0;
    }
    .executions-table {
      width: 100%;
      border-collapse: collapse;
      background: white;
      border-radius: 0.5rem;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
    .executions-table thead {
      background-color: #f3f4f6;
    }
    .executions-table th,
    .executions-table td {
      padding: 1rem;
      text-align: left;
      border-bottom: 1px solid #e5e7eb;
    }
    .executions-table th {
      font-weight: 600;
      color: #374151;
    }
    .no-data {
      text-align: center;
      color: #9ca3af;
    }
  `],
})
export class DashboardComponent {}

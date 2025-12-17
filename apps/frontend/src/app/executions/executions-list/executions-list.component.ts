import { Component } from '@angular/core';

@Component({
  selector: 'app-executions-list',
  template: `
    <div class="executions-container">
      <h1>Executions</h1>

      <div class="executions-filters">
        <input type="text" placeholder="Search executions..." class="search-input" />
        <select class="filter-select">
          <option value="">All Status</option>
          <option value="running">Running</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
          <option value="queued">Queued</option>
        </select>
      </div>

      <table class="executions-table">
        <thead>
          <tr>
            <th>Execution ID</th>
            <th>Workflow</th>
            <th>Status</th>
            <th>Started At</th>
            <th>Duration</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colspan="6" class="no-data">No executions found</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .executions-container {
      max-width: 1200px;
      margin: 0 auto;
    }
    .executions-filters {
      display: flex;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .search-input,
    .filter-select {
      padding: 0.75rem;
      border: 1px solid #e5e7eb;
      border-radius: 0.25rem;
      font-size: 1rem;
    }
    .search-input {
      flex: 1;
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
export class ExecutionsListComponent {}

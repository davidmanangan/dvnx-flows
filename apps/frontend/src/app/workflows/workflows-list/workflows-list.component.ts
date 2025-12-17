import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { WorkflowsService, Workflow } from '../../core/services/workflows.service';

@Component({
  selector: 'app-workflows-list',
  template: `
    <div class="workflows-container">
      <div class="workflows-header">
        <h1>Workflows</h1>
        <button class="btn btn-primary" (click)="openCreateModal()">+ New Workflow</button>
      </div>

      <div *ngIf="showCreateModal" class="modal-overlay" (click)="closeCreateModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Create New Workflow</h2>
            <button class="close-btn" (click)="closeCreateModal()">×</button>
          </div>

          <form (ngSubmit)="createWorkflow()">
            <div class="form-group">
              <label for="name">Workflow Name *</label>
              <input
                id="name"
                type="text"
                [(ngModel)]="workflowForm.name"
                name="name"
                placeholder="e.g., Customer Extraction"
                class="form-input"
                required
              />
            </div>

            <div class="form-group">
              <label for="description">Description</label>
              <textarea
                id="description"
                [(ngModel)]="workflowForm.description"
                name="description"
                placeholder="What does this workflow do?"
                class="form-textarea"
                rows="3"
              ></textarea>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" (click)="closeCreateModal()">
                Cancel
              </button>
              <button type="submit" class="btn btn-primary" [disabled]="isCreating || !workflowForm.name">
                {{ isCreating ? 'Creating...' : 'Create & Open Editor' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div class="workflows-grid">
        <div *ngIf="workflows.length === 0" class="workflow-card">
          <div class="workflow-placeholder">
            <p>No workflows found</p>
            <p class="text-muted">Create your first workflow to get started</p>
          </div>
        </div>

        <div *ngFor="let workflow of workflows" class="workflow-card" (click)="selectWorkflow(workflow)">
          <div class="workflow-header">
            <h3>{{ workflow.name }}</h3>
            <span class="badge" [ngClass]="'badge-' + workflow.status">{{ workflow.status }}</span>
          </div>
          <p class="workflow-description">{{ workflow.description || 'No description' }}</p>
          <div class="workflow-footer">
            <small>Created {{ workflow.createdAt | date: 'short' }}</small>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .workflows-container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .workflows-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .workflows-header h1 {
      margin: 0;
      font-size: 2rem;
      color: #1f2937;
    }

    .btn {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 0.25rem;
      font-size: 1rem;
      cursor: pointer;
      font-weight: 500;
      transition: background-color 0.2s;
    }

    .btn-primary {
      background-color: #2563eb;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #1d4ed8;
    }

    .btn-primary:disabled {
      background-color: #9ca3af;
      cursor: not-allowed;
    }

    .btn-secondary {
      background-color: #e5e7eb;
      color: #1f2937;
    }

    .btn-secondary:hover {
      background-color: #d1d5db;
    }

    .workflows-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .workflow-card {
      background: white;
      border-radius: 0.5rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      overflow: hidden;
      padding: 1.5rem;
      cursor: pointer;
      transition: box-shadow 0.2s, transform 0.2s;
    }

    .workflow-card:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      transform: translateY(-2px);
    }

    .workflow-header {
      display: flex;
      justify-content: space-between;
      align-items: start;
      margin-bottom: 0.5rem;
    }

    .workflow-header h3 {
      margin: 0;
      font-size: 1rem;
      color: #1f2937;
      flex: 1;
    }

    .badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 0.25rem;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      white-space: nowrap;
    }

    .badge-draft {
      background-color: #fef3c7;
      color: #92400e;
    }

    .badge-published {
      background-color: #dcfce7;
      color: #166534;
    }

    .badge-archived {
      background-color: #f3f4f6;
      color: #4b5563;
    }

    .workflow-description {
      margin: 0.5rem 0;
      color: #6b7280;
      font-size: 0.875rem;
    }

    .workflow-footer {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid #e5e7eb;
      color: #9ca3af;
      font-size: 0.75rem;
    }

    .workflow-placeholder {
      padding: 3rem 1.5rem;
      text-align: center;
      color: #9ca3af;
    }

    .text-muted {
      color: #d1d5db;
      font-size: 0.875rem;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      border-radius: 0.5rem;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
      width: 90%;
      max-width: 500px;
      overflow: hidden;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem;
      border-bottom: 1px solid #e5e7eb;
    }

    .modal-header h2 {
      margin: 0;
      font-size: 1.5rem;
      color: #1f2937;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 2rem;
      cursor: pointer;
      color: #6b7280;
      padding: 0;
      width: 2rem;
      height: 2rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .close-btn:hover {
      color: #1f2937;
    }

    form {
      padding: 1.5rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 500;
      color: #1f2937;
      font-size: 0.875rem;
    }

    .form-input,
    .form-textarea {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid #d1d5db;
      border-radius: 0.25rem;
      font-size: 0.875rem;
      font-family: inherit;
      transition: border-color 0.2s;
      box-sizing: border-box;
    }

    .form-input:focus,
    .form-textarea:focus {
      outline: none;
      border-color: #2563eb;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }

    .form-textarea {
      resize: vertical;
    }

    .modal-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
    }
  `],
})
export class WorkflowsListComponent implements OnInit {
  workflows: Workflow[] = [];
  showCreateModal = false;
  isCreating = false;

  workflowForm = {
    name: '',
    description: '',
  };

  constructor(
    private workflowsService: WorkflowsService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadWorkflows();
  }

  private loadWorkflows(): void {
    this.workflowsService.getWorkflows().subscribe({
      next: (workflows) => {
        this.workflows = workflows;
      },
      error: (error) => {
        console.error('Error loading workflows:', error);
      },
    });
  }

  openCreateModal(): void {
    this.showCreateModal = true;
    this.resetForm();
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
    this.resetForm();
  }

  private resetForm(): void {
    this.workflowForm = {
      name: '',
      description: '',
    };
  }

  createWorkflow(): void {
    if (!this.workflowForm.name.trim()) {
      alert('Please enter a workflow name');
      return;
    }

    this.isCreating = true;

    // Get organization ID from auth context or use default
    const organizationId = 'org-default'; // This should come from auth service

    this.workflowsService
      .createWorkflow({
        name: this.workflowForm.name,
        description: this.workflowForm.description,
        organizationId,
        arazoSpec: {
          arazzo: '1.0.0',
          info: {
            title: this.workflowForm.name,
            version: '1.0.0',
          },
          workflows: {},
        },
      })
      .subscribe({
        next: (workflow) => {
          this.isCreating = false;
          this.closeCreateModal();
          this.workflows.push(workflow);
          // Navigate to the workflow editor
          this.router.navigate(['/workflows', workflow.workflowId]);
        },
        error: (error) => {
          this.isCreating = false;
          console.error('Error creating workflow:', error);
          alert('Failed to create workflow. Please try again.');
        },
      });
  }

  selectWorkflow(workflow: Workflow): void {
    // Navigate to workflow editor
    this.router.navigate(['/workflows', workflow.workflowId]);
  }
}

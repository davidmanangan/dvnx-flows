import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { WorkflowsService, Workflow } from '../../core/services/workflows.service';

interface WorkflowStep {
  stepId: string;
  type: 'http' | 'data-transform' | 'loop' | 'conditional';
  name: string;
  config: any;
}

@Component({
  selector: 'app-workflow-editor',
  templateUrl: './workflow-editor.component.html',
  styleUrls: ['./workflow-editor.component.css'],
})
export class WorkflowEditorComponent implements OnInit {
  workflow: Workflow | null = null;
  steps: WorkflowStep[] = [];
  selectedStepIndex: number | null = null;
  isSaving = false;
  lastSavedTime: Date = new Date();

  stepForm: FormGroup;
  stepTypes = ['http', 'data-transform', 'loop', 'conditional'];
  showAddStepForm = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private workflowsService: WorkflowsService,
    private fb: FormBuilder,
  ) {
    this.stepForm = this.fb.group({
      stepId: [{ value: '', disabled: true }],
      name: ['', Validators.required],
      type: ['http', Validators.required],
      config: this.fb.group({}),
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      if (params['id']) {
        this.loadWorkflow(params['id']);
      }
    });
  }

  private loadWorkflow(workflowId: string): void {
    this.workflowsService.getWorkflow(workflowId).subscribe({
      next: (workflow) => {
        this.workflow = workflow;
        this.loadSteps(workflow);
      },
      error: (error) => {
        console.error('Error loading workflow:', error);
        alert('Failed to load workflow');
        this.goBack();
      },
    });
  }

  private loadSteps(workflow: Workflow): void {
    if (workflow.arazoSpec?.workflows) {
      const workflowSteps = workflow.arazoSpec.workflows[Object.keys(workflow.arazoSpec.workflows)[0]]?.steps || [];
      this.steps = workflowSteps.map((step: any) => ({
        stepId: step.stepId || `step-${Date.now()}`,
        type: step.type || 'http',
        name: step.name || 'New Step',
        config: step.config || {},
      }));
    }
  }

  onStepTypeChange(type: string): void {
    this.updateStepForm(type);
  }

  private updateStepForm(stepType: string): void {
    const defaultConfig = this.getDefaultConfig(stepType);
    const configGroup = this.buildConfigForm(stepType);
    this.stepForm.patchValue({ config: defaultConfig });
    this.stepForm.setControl('config', configGroup);
  }

  private buildConfigForm(stepType: string): FormGroup {
    switch (stepType) {
      case 'http':
        return this.fb.group({
          method: ['GET', Validators.required],
          url: ['', Validators.required],
          headersJson: ['{}'],
          bodyJson: ['{}'],
          timeout: [30, Validators.required],
          retryOnFailure: [false],
          apifyActorId: [''],
        });
      case 'data-transform':
        return this.fb.group({
          mappingJson: ['{}', Validators.required],
        });
      case 'loop':
        return this.fb.group({
          collectionPath: ['$.items', Validators.required],
          iteratorVariable: ['item', Validators.required],
        });
      case 'conditional':
        return this.fb.group({
          condition: ['', Validators.required],
        });
      default:
        return this.fb.group({});
    }
  }

  addStep(): void {
    if (!this.stepForm.valid) {
      alert('Please fill all required fields');
      return;
    }

    const formValue = this.stepForm.getRawValue();
    const newStep: WorkflowStep = {
      stepId: `step-${Date.now()}`,
      type: formValue.type,
      name: formValue.name,
      config: formValue.config,
    };

    this.steps.push(newStep);
    this.resetStepForm();
    this.showAddStepForm = false;
    alert('Step added successfully!');
  }

  selectStep(index: number): void {
    this.selectedStepIndex = index;
    const step = this.steps[index];
    this.stepForm.patchValue({
      stepId: step.stepId,
      name: step.name,
      type: step.type,
      config: step.config,
    });
  }

  updateStep(): void {
    if (this.selectedStepIndex === null) return;
    if (!this.stepForm.valid) {
      alert('Please fill all required fields');
      return;
    }

    const formValue = this.stepForm.getRawValue();
    this.steps[this.selectedStepIndex] = {
      stepId: this.steps[this.selectedStepIndex].stepId,
      type: formValue.type,
      name: formValue.name,
      config: formValue.config,
    };

    this.resetStepForm();
    this.selectedStepIndex = null;
    alert('Step updated successfully!');
  }

  deleteStep(index: number): void {
    if (confirm('Are you sure you want to delete this step?')) {
      this.steps.splice(index, 1);
      if (this.selectedStepIndex === index) {
        this.resetStepForm();
        this.selectedStepIndex = null;
      }
    }
  }

  cancelEdit(): void {
    this.resetStepForm();
    this.selectedStepIndex = null;
    this.showAddStepForm = false;
  }

  private resetStepForm(): void {
    this.stepForm.reset({ type: 'http' });
    this.updateStepForm('http');
  }

  saveWorkflow(): void {
    if (!this.workflow) return;

    this.isSaving = true;

    const arazoSpec = {
      arazzo: '1.0.0',
      info: {
        title: this.workflow.name,
        version: '1.0.0',
      },
      workflows: {
        main: {
          steps: this.steps.map((step) => ({
            stepId: step.stepId,
            type: step.type,
            name: step.name,
            config: step.config,
          })),
        },
      },
    };

    this.workflowsService.updateWorkflow(this.workflow.workflowId, { arazoSpec }).subscribe({
      next: () => {
        this.isSaving = false;
        this.lastSavedTime = new Date();
        alert('Workflow saved successfully!');
      },
      error: (error) => {
        this.isSaving = false;
        console.error('Error saving workflow:', error);
        alert('Failed to save workflow');
      },
    });
  }

  validateWorkflow(): void {
    if (this.steps.length === 0) {
      alert('Workflow must have at least one step');
      return;
    }
    alert('✓ Workflow is valid');
  }

  publishWorkflow(): void {
    if (!this.workflow) return;
    if (this.steps.length === 0) {
      alert('Workflow must have at least one step to publish');
      return;
    }

    this.workflowsService.publishWorkflow(this.workflow.workflowId).subscribe({
      next: () => {
        this.workflow!.status = 'published';
        alert('Workflow published successfully!');
      },
      error: (error) => {
        console.error('Error publishing workflow:', error);
        alert('Failed to publish workflow');
      },
    });
  }

  getStepIcon(type: string): string {
    const icons: { [key: string]: string } = {
      http: '📡',
      'data-transform': '🔄',
      loop: '🔁',
      conditional: '🔀',
    };
    return icons[type] || '📋';
  }

  getStepTypeName(type: string): string {
    const names: { [key: string]: string } = {
      http: 'HTTP Request',
      'data-transform': 'Data Transform',
      loop: 'Loop',
      conditional: 'Conditional',
    };
    return names[type] || 'Unknown Step';
  }

  getStepDescription(step: WorkflowStep): string {
    if (step.type === 'http') {
      return `${step.config.method || 'GET'} ${step.config.url || '(no URL)'} `;
    } else if (step.type === 'data-transform') {
      return 'Transform data';
    } else if (step.type === 'loop') {
      return `Loop over ${step.config.collectionPath || 'items'}`;
    } else if (step.type === 'conditional') {
      return `If ${step.config.condition || '(no condition)'}`;
    }
    return 'Configure this step';
  }

  private getDefaultConfig(stepType: string): any {
    const configs: { [key: string]: any } = {
      http: {
        method: 'GET',
        url: '',
        headersJson: '{}',
        bodyJson: '{}',
        timeout: 30,
        retryOnFailure: false,
        apifyActorId: '',
      },
      'data-transform': {
        mappingJson: '{}',
      },
      loop: {
        collectionPath: '$.items',
        iteratorVariable: 'item',
      },
      conditional: {
        condition: '',
      },
    };
    return configs[stepType] || {};
  }
  goBack(): void {
    this.router.navigate(['/workflows']);
  }
}
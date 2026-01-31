import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { WorkflowsService, Workflow } from '../../core/services/workflows.service';

interface WorkflowStep {
  stepId: string;
  type: 'http' | 'data-transform' | 'loop' | 'conditional';
  name: string;
  config: any;
  successActions?: StepAction[];
  failureActions?: StepAction[];
}

interface StepAction {
  actionId: string;
  actionType: 'retry' | 'pagination' | 'continue' | 'stop' | 'webhook';
  config: any;
  description?: string;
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
  actionTypes = ['retry', 'pagination', 'continue', 'stop', 'webhook'];
  showAddStepForm = false;
  showSuccessActionsForm = false;
  showFailureActionsForm = false;
  editingActionIndex: number | null = null;
  editingActionType: 'success' | 'failure' | null = null;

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
        successActions: step.successActions || step.config?.successActions || [],
        failureActions: step.failureActions || step.config?.failureActions || [],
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
          successActions: [[]],
          failureActions: [[]],
        });
      case 'data-transform':
        return this.fb.group({
          mappingJson: ['{}', Validators.required],
          successActions: [[]],
          failureActions: [[]],
        });
      case 'loop':
        return this.fb.group({
          collectionPath: ['$.items', Validators.required],
          iteratorVariable: ['item', Validators.required],
          successActions: [[]],
          failureActions: [[]],
        });
      case 'conditional':
        return this.fb.group({
          condition: ['', Validators.required],
          successActions: [[]],
          failureActions: [[]],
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
      config: {
        ...formValue.config,
        successActions: formValue.config.successActions || [],
        failureActions: formValue.config.failureActions || [],
      },
      successActions: formValue.config.successActions || [],
      failureActions: formValue.config.failureActions || [],
    };

    this.steps.push(newStep);
    this.resetStepForm();
    this.showAddStepForm = false;
    alert('Step added successfully!');
  }

  selectStep(index: number): void {
    this.selectedStepIndex = index;
    const step = this.steps[index];

    // Rebuild the form with the correct structure for this step type
    this.updateStepForm(step.type);

    // Now patch the values into the rebuilt form
    const configValue: any = {
      ...step.config,
      successActions: step.successActions || step.config?.successActions || [],
      failureActions: step.failureActions || step.config?.failureActions || [],
    };

    this.stepForm.patchValue({
      stepId: step.stepId,
      name: step.name,
      type: step.type,
      config: configValue,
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
      config: {
        ...formValue.config,
        successActions: formValue.config.successActions || [],
        failureActions: formValue.config.failureActions || [],
      },
      successActions: formValue.config.successActions || [],
      failureActions: formValue.config.failureActions || [],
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
            config: {
              ...step.config,
              successActions: step.successActions || step.config?.successActions || [],
              failureActions: step.failureActions || step.config?.failureActions || [],
            },
            successActions: step.successActions || [],
            failureActions: step.failureActions || [],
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

  getSuccessActions(): StepAction[] {
    const formValue = this.stepForm.getRawValue();

    if (this.selectedStepIndex !== null) {
      return this.steps[this.selectedStepIndex].successActions || [];
    }

    // When adding a new step (showAddStepForm is true)
    return formValue.config?.successActions || [];
  }

  getFailureActions(): StepAction[] {
    const formValue = this.stepForm.getRawValue();

    if (this.selectedStepIndex !== null) {
      return this.steps[this.selectedStepIndex].failureActions || [];
    }

    // When adding a new step (showAddStepForm is true)
    return formValue.config?.failureActions || [];
  }

  addSuccessAction(): void {
    if (this.selectedStepIndex !== null) {
      // Editing existing step
      if (!this.steps[this.selectedStepIndex].successActions) {
        this.steps[this.selectedStepIndex].successActions = [];
      }
      const newAction: StepAction = {
        actionId: `action-${Date.now()}`,
        actionType: 'retry',
        config: { maxAttempts: 3, backoffMs: 1000 },
        description: 'New success action',
      };
      this.steps[this.selectedStepIndex].successActions!.push(newAction);
      // Force component change detection
      this.steps = [...this.steps];
    } else if (this.showAddStepForm) {
      // Creating new step - update form config directly
      const config = this.stepForm.get('config') as any;
      if (config) {
        const currentValue = config.getRawValue();
        const actions = currentValue?.successActions || [];
        const newAction: StepAction = {
          actionId: `action-${Date.now()}`,
          actionType: 'retry',
          config: { maxAttempts: 3, backoffMs: 1000 },
          description: 'New success action',
        };
        actions.push(newAction);
        config.patchValue({ successActions: [...actions] }, { emitEvent: false });
      }
    }
  }

  addFailureAction(): void {
    if (this.selectedStepIndex !== null) {
      // Editing existing step
      if (!this.steps[this.selectedStepIndex].failureActions) {
        this.steps[this.selectedStepIndex].failureActions = [];
      }
      const newAction: StepAction = {
        actionId: `action-${Date.now()}`,
        actionType: 'retry',
        config: { maxAttempts: 3, backoffMs: 1000 },
        description: 'New failure action',
      };
      this.steps[this.selectedStepIndex].failureActions!.push(newAction);
      // Force component change detection
      this.steps = [...this.steps];
    } else if (this.showAddStepForm) {
      // Creating new step - update form config directly
      const config = this.stepForm.get('config') as any;
      if (config) {
        const currentValue = config.getRawValue();
        const actions = currentValue?.failureActions || [];
        const newAction: StepAction = {
          actionId: `action-${Date.now()}`,
          actionType: 'retry',
          config: { maxAttempts: 3, backoffMs: 1000 },
          description: 'New failure action',
        };
        actions.push(newAction);
        config.patchValue({ failureActions: [...actions] }, { emitEvent: false });
      }
    }
  }

  deleteSuccessAction(index: number): void {
    if (this.selectedStepIndex !== null) {
      // Editing existing step
      if (this.steps[this.selectedStepIndex].successActions) {
        this.steps[this.selectedStepIndex].successActions!.splice(index, 1);
        // Force change detection
        this.steps = [...this.steps];
      }
    } else if (this.showAddStepForm) {
      // Creating new step
      const config = this.stepForm.get('config') as any;
      if (config) {
        const currentValue = config.getRawValue();
        const actions = currentValue?.successActions || [];
        actions.splice(index, 1);
        config.patchValue({ successActions: [...actions] }, { emitEvent: false });
      }
    }
  }

  deleteFailureAction(index: number): void {
    if (this.selectedStepIndex !== null) {
      // Editing existing step
      if (this.steps[this.selectedStepIndex].failureActions) {
        this.steps[this.selectedStepIndex].failureActions!.splice(index, 1);
        // Force change detection
        this.steps = [...this.steps];
      }
    } else if (this.showAddStepForm) {
      // Creating new step
      const config = this.stepForm.get('config') as any;
      if (config) {
        const currentValue = config.getRawValue();
        const actions = currentValue?.failureActions || [];
        actions.splice(index, 1);
        config.patchValue({ failureActions: [...actions] }, { emitEvent: false });
      }
    }
  }

  updateActionType(actionType: 'success' | 'failure', index: number, newType: string): void {
    if (this.selectedStepIndex !== null) {
      // Editing existing step
      const actions = actionType === 'success'
        ? this.steps[this.selectedStepIndex].successActions || []
        : this.steps[this.selectedStepIndex].failureActions || [];

      if (actions[index]) {
        actions[index].actionType = newType as 'retry' | 'pagination' | 'continue' | 'stop' | 'webhook';
        actions[index].config = this.getDefaultActionConfig(newType);
      }
      // Force change detection
      this.steps = [...this.steps];
    } else if (this.showAddStepForm) {
      // Creating new step
      const config = this.stepForm.get('config') as any;
      if (config) {
        const currentValue = config.getRawValue();
        const actions = actionType === 'success'
          ? currentValue?.successActions || []
          : currentValue?.failureActions || [];

        if (actions[index]) {
          actions[index].actionType = newType as 'retry' | 'pagination' | 'continue' | 'stop' | 'webhook';
          actions[index].config = this.getDefaultActionConfig(newType);
        }

        const updateData = actionType === 'success'
          ? { successActions: [...actions] }
          : { failureActions: [...actions] };
        config.patchValue(updateData, { emitEvent: false });
      }
    }
  }

  getDefaultActionConfig(actionType: string): any {
    switch (actionType) {
      case 'retry':
        return { maxAttempts: 3, backoffMs: 1000 };
      case 'pagination':
        return { pageSize: 10, pageParamName: 'page' };
      case 'webhook':
        return { url: '', method: 'POST' };
      default:
        return {};
    }
  }

  getActionTypeLabel(actionType: string): string {
    const labels: Record<string, string> = {
      retry: 'Retry',
      pagination: 'Pagination',
      continue: 'Continue',
      stop: 'Stop',
      webhook: 'Webhook',
    };
    return labels[actionType] || 'Unknown';
  }

  goBack(): void {
    this.router.navigate(['/workflows']);
  }
}
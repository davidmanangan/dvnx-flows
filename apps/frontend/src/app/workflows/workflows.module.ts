import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { WorkflowsListComponent } from './workflows-list/workflows-list.component';
import { CreateWorkflowModalComponent } from './create-workflow-modal/create-workflow-modal.component';
import { WorkflowEditorComponent } from './workflow-editor/workflow-editor.component';

const routes: Routes = [
  { path: '', component: WorkflowsListComponent },
  { path: ':id', component: WorkflowEditorComponent },
];

@NgModule({
  declarations: [WorkflowsListComponent, CreateWorkflowModalComponent, WorkflowEditorComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
  ],
})
export class WorkflowsModule {}

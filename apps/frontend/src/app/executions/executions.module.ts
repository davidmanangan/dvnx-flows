import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ExecutionsListComponent } from './executions-list/executions-list.component';

const routes: Routes = [{ path: '', component: ExecutionsListComponent }];

@NgModule({
  declarations: [ExecutionsListComponent],
  imports: [CommonModule, RouterModule.forChild(routes)],
})
export class ExecutionsModule {}

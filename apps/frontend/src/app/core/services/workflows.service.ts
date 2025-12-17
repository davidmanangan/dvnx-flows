import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Workflow {
  workflowId: string;
  name: string;
  description: string;
  organizationId: string;
  status: 'draft' | 'published' | 'archived';
  version: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  arazoSpec?: any;
}

@Injectable({
  providedIn: 'root',
})
export class WorkflowsService {
  private apiUrl = '/api/workflows';

  constructor(private http: HttpClient) {}

  createWorkflow(data: {
    name: string;
    description: string;
    organizationId: string;
    arazoSpec?: any;
  }): Observable<Workflow> {
    return this.http.post<Workflow>(this.apiUrl, data);
  }

  getWorkflows(): Observable<Workflow[]> {
    return this.http.get<Workflow[]>(this.apiUrl);
  }

  getWorkflow(workflowId: string): Observable<Workflow> {
    return this.http.get<Workflow>(`${this.apiUrl}/${workflowId}`);
  }

  updateWorkflow(workflowId: string, data: Partial<Workflow>): Observable<Workflow> {
    return this.http.put<Workflow>(`${this.apiUrl}/${workflowId}`, data);
  }

  deleteWorkflow(workflowId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${workflowId}`);
  }

  publishWorkflow(workflowId: string): Observable<Workflow> {
    return this.http.post<Workflow>(`${this.apiUrl}/${workflowId}/publish`, {});
  }
}

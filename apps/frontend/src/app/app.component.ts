import { Component, OnInit } from '@angular/core';
import { AuthService } from './auth/services/auth.service';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-container">
      <nav class="navbar">
        <div class="nav-brand">
          <h1>Workflow Engine</h1>
          <small style="color: #999; margin-left: 1rem;">Token: {{ tokenStatus }}</small>
        </div>
        <div class="nav-menu">
          <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
          <a routerLink="/workflows" routerLinkActive="active">Workflows</a>
          <a routerLink="/executions" routerLinkActive="active">Executions</a>
        </div>
      </nav>
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    .navbar {
      background-color: #1e293b;
      color: white;
      padding: 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .nav-brand h1 {
      margin: 0;
      font-size: 1.5rem;
    }
    .nav-menu {
      display: flex;
      gap: 2rem;
    }
    .nav-menu a {
      color: white;
      text-decoration: none;
      padding: 0.5rem 1rem;
      border-radius: 0.25rem;
    }
    .nav-menu a:hover,
    .nav-menu a.active {
      background-color: #0f172a;
    }
    .main-content {
      flex: 1;
      padding: 2rem;
    }
  `],
})
export class AppComponent implements OnInit {
  title = 'workflow-engine';
  tokenStatus: string = 'checking...';

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    const token = this.authService.getAuthToken();
    if (token) {
      this.tokenStatus = '✓ Present';
    } else {
      this.tokenStatus = '✗ Missing';
    }
  }
}

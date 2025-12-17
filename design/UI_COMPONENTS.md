# UI Components & Frontend Architecture

## Frontend Technology Stack

- **Framework**: Angular 17+
- **Language**: TypeScript 5.0+
- **State Management**: NgRx / RxJS Signals
- **Styling**: Tailwind CSS 3+
- **Component Library**: Angular Material / PrimeNG
- **Form Handling**: Reactive Forms / Template-driven Forms
- **HTTP Client**: Angular HttpClient
- **Real-time**: Socket.IO NgX
- **Build Tool**: Angular CLI / Webpack

## Component Architecture

```mermaid
graph TB
    App["AppComponent<br/>(Root Component)"]

    subgraph "Layouts"
        MainLayout["MainLayout"]
        AuthLayout["AuthLayout"]
        AdminLayout["AdminLayout"]
    end

    subgraph "Pages"
        Dashboard["Dashboard"]
        WorkflowList["Workflow List"]
        WorkflowBuilder["Workflow Builder"]
        ExecutionHistory["Execution History"]
        UserSettings["User Settings"]
    end

    subgraph "Components"
        Header["Header"]
        Sidebar["Sidebar"]
        Modal["Modal"]
        Card["Card"]
        Button["Button"]
    end

    subgraph "Features"
        Auth["Authentication"]
        Workflows["Workflow Management"]
        Execution["Execution Management"]
        Analytics["Analytics Dashboard"]
    end

    App --> MainLayout
    App --> AuthLayout
    MainLayout --> Dashboard
    MainLayout --> WorkflowList
    MainLayout --> WorkflowBuilder
    MainLayout --> ExecutionHistory
    Dashboard --> Header
    Dashboard --> Sidebar
    WorkflowBuilder --> Card
    ExecutionHistory --> Modal

    style App fill:#e3f2fd
    style MainLayout fill:#f0f4ff
    style Dashboard fill:#fff9c4
    style Header fill:#c8e6c9
```

## Page Structure

### Authentication Pages

```mermaid
graph TD
    AuthLayout["AuthLayout"]

    subgraph "Auth Pages"
        LoginPage["Login Page"]
        RegisterPage["Register Page"]
        ForgotPassword["Forgot Password"]
        ResetPassword["Reset Password"]
    end

    AuthLayout --> LoginPage
    AuthLayout --> RegisterPage
    AuthLayout --> ForgotPassword
    AuthLayout --> ResetPassword

    LoginPage --> LoginForm["LoginForm Component"]
    RegisterPage --> RegisterForm["RegisterForm Component"]

    LoginForm --> EmailInput["Email Input"]
    LoginForm --> PasswordInput["Password Input"]
    LoginForm --> SubmitButton["Submit Button"]

    style LoginForm fill:#fff9c4
    style EmailInput fill:#c8e6c9
```

### Dashboard

```mermaid
graph TB
    Dashboard["Dashboard"]

    subgraph "Sections"
        Stats["Statistics Widget"]
        RecentWF["Recent Workflows"]
        RecentExec["Recent Executions"]
        Analytics["Quick Analytics"]
    end

    Dashboard --> Stats
    Dashboard --> RecentWF
    Dashboard --> RecentExec
    Dashboard --> Analytics

    Stats -->|Display| TotalWF["Total Workflows"]
    Stats -->|Display| SuccessRate["Success Rate"]
    Stats -->|Display| AvgDuration["Avg Duration"]

    RecentWF --> WFList["Workflow List<br/>Mini"]
    RecentExec --> ExecList["Execution List<br/>Mini"]

    style Stats fill:#fff9c4
    style WFList fill:#c8e6c9
```

### Workflow Builder

```mermaid
graph TD
    Builder["Workflow Builder Page"]

    subgraph "UI Sections"
        Header["Header<br/>Save/Publish"]
        Canvas["Canvas Area<br/>Drag-Drop"]
        Sidebar["Properties Sidebar"]
        Toolbar["Tool Palette"]
    end

    Builder --> Header
    Builder --> Canvas
    Builder --> Sidebar
    Builder --> Toolbar

    Canvas --> StepNode["Step Nodes"]
    Canvas --> ConnectionLines["Connection Lines"]

    Toolbar -->|Available Steps| HTTPStep["HTTP Step"]
    Toolbar -->|Available Steps| ConditionStep["Condition Step"]
    Toolbar -->|Available Steps| LoopStep["Loop Step"]
    Toolbar -->|Available Steps| ParallelStep["Parallel Step"]

    StepNode -->|Click| Sidebar
    Sidebar -->|Edit| StepConfig["Step Configuration"]

    style Canvas fill:#fff9c4
    style Toolbar fill:#f0f4ff
    style StepNode fill:#c8e6c9
```

## Component Hierarchy

```
App
├── AuthProvider
├── Routes
│   ├── /login (AuthLayout)
│   ├── /register (AuthLayout)
│   ├── /dashboard (MainLayout)
│   │   └── Dashboard
│   ├── /workflows (MainLayout)
│   │   ├── WorkflowList
│   │   ├── /workflows/:id (WorkflowDetail)
│   │   └── /workflows/:id/builder (WorkflowBuilder)
│   ├── /executions (MainLayout)
│   │   └── ExecutionHistory
│   └── /settings (MainLayout)
│       └── UserSettings
└── Theme Provider
```

## Core Components

### Workflow Step Component

```mermaid
graph TD
    StepComponent["WorkflowStepComponent"]

    Props["Props:<br/>- stepId<br/>- stepType<br/>- config<br/>- onEdit<br/>- onDelete"]

    State["State:<br/>- isSelected<br/>- isEditing<br/>- config"]

    Render["Render:<br/>- Visual Node<br/>- Control Icons<br/>- Status Indicator"]

    Events["Events:<br/>- onDragStart<br/>- onClick<br/>- onContextMenu"]

    StepComponent --> Props
    StepComponent --> State
    StepComponent --> Render
    StepComponent --> Events

    Render -->|Display| NodeBox["Node Box"]
    Render -->|Display| StepTitle["Step Title"]
    Render -->|Display| StatusIcon["Status Icon"]

    style StepComponent fill:#fff9c4
    style Render fill:#c8e6c9
```

### Execution Monitor Component

```mermaid
graph TD
    Monitor["ExecutionMonitorComponent"]

    subgraph "Features"
        Live["Live Status<br/>Updates"]
        Timeline["Execution<br/>Timeline"]
        Logs["Step Logs<br/>Viewer"]
        Variables["Variable<br/>Inspector"]
    end

    Monitor --> Live
    Monitor --> Timeline
    Monitor --> Logs
    Monitor --> Variables

    Live -->|WebSocket| StatusBadge["Status Badge"]
    Timeline -->|Display| TimelineChart["Timeline Chart"]
    Logs -->|Display| LogLines["Log Entries"]
    Variables -->|Display| VarTable["Variable Table"]

    style Monitor fill:#fff9c4
    style Live fill:#f3e5f5
    style TimelineChart fill:#c8e6c9
```

## State Management

```mermaid
graph TB
    Store["Global State<br/>(NgRx Store)"]

    subgraph "Slices"
        AuthSlice["Auth Slice"]
        WorkflowSlice["Workflow Slice"]
        ExecutionSlice["Execution Slice"]
        UISlice["UI Slice"]
    end

    subgraph "Selectors"
        AuthSel["Auth Selectors"]
        WFSel["Workflow Selectors"]
        ExecSel["Execution Selectors"]
        UISel["UI Selectors"]
    end

    subgraph "Actions"
        AuthAct["Auth Actions"]
        WFAct["Workflow Actions"]
        ExecAct["Execution Actions"]
        UIAct["UI Actions"]
    end

    Store --> AuthSlice
    Store --> WorkflowSlice
    Store --> ExecutionSlice
    Store --> UISlice

    AuthSlice --> AuthSel
    AuthSlice --> AuthAct

    WorkflowSlice --> WFSel
    WorkflowSlice --> WFAct

    ExecutionSlice --> ExecSel
    ExecutionSlice --> ExecAct

    UISlice --> UISel
    UISlice --> UIAct

    style Store fill:#f3e5f5
    style AuthSlice fill:#c8e6c9
    style WFSel fill:#e1f5fe
```

## API Integration Layer

```mermaid
graph TB
    API["API Service Layer"]

    subgraph "Services"
        Auth["AuthService"]
        Workflows["WorkflowService"]
        Executions["ExecutionService"]
        Users["UserService"]
    end

    subgraph "HTTP Client"
        Axios["Axios Instance<br/>Base URL"]
        Interceptors["Interceptors<br/>Auth/Error"]
    end

    subgraph "WebSocket"
        SocketIO["Socket.IO Client"]
        EventHandlers["Event Handlers"]
    end

    API --> Auth
    API --> Workflows
    API --> Executions
    API --> Users

    Auth --> Axios
    Workflows --> Axios
    Executions --> Axios

    Axios --> Interceptors

    Executions --> SocketIO
    SocketIO --> EventHandlers

    style API fill:#e3f2fd
    style Axios fill:#fff9c4
    style SocketIO fill:#f3e5f5
```

## Form Handling

### Workflow Configuration Form

```mermaid
graph TD
    WorkflowForm["WorkflowForm Component"]

    Fields["Fields:<br/>- Name<br/>- Description<br/>- Tags<br/>- Variables"]

    Validation["Validation:<br/>- Required fields<br/>- Name uniqueness<br/>- JSON schema"]

    Submission["Submission:<br/>- Create<br/>- Update<br/>- Publish"]

    State["Form State:<br/>- Values<br/>- Errors<br/>- Touched<br/>- isDirty"]

    WorkflowForm --> Fields
    WorkflowForm --> Validation
    WorkflowForm --> Submission
    WorkflowForm --> State

    Submission -->|API Call| CreateWF["Create Workflow"]
    Submission -->|API Call| UpdateWF["Update Workflow"]

    style WorkflowForm fill:#fff9c4
    style Validation fill:#ffccbc
    style CreateWF fill:#c8e6c9
```

## Styling Strategy

```
Tailwind CSS Classes:
├── Layout Classes
│   ├── flex, grid, container
│   └── max-w, px, py
├── Component Classes
│   ├── rounded, shadow, border
│   └── bg, text-color
├── State Classes
│   ├── hover, focus, active
│   └── disabled, loading
└── Responsive Classes
    ├── sm, md, lg, xl
    └── mobile-first
```

## Responsive Design

```mermaid
graph TB
    Mobile["Mobile<br/>(< 640px)"]
    Tablet["Tablet<br/>(640px - 1024px)"]
    Desktop["Desktop<br/>(> 1024px)"]

    Mobile -->|Sidebar| SidebarMobile["Collapsed/Drawer"]
    Tablet -->|Sidebar| SidebarTablet["Half Width"]
    Desktop -->|Sidebar| SidebarDesktop["Full Sidebar"]

    Mobile -->|Grid| GridMobile["1 Column"]
    Tablet -->|Grid| GridTablet["2 Columns"]
    Desktop -->|Grid| GridDesktop["3+ Columns"]

    style Mobile fill:#e3f2fd
    style Tablet fill:#e8f5e9
    style Desktop fill:#fff9c4
```

## Error Handling & User Feedback

```mermaid
graph TD
    Error["Error Handling"]

    subgraph "Error Types"
        Network["Network Error"]
        Validation["Validation Error"]
        Auth["Authentication Error"]
        Server["Server Error"]
    end

    subgraph "User Feedback"
        Toast["Toast Notifications"]
        Modal["Error Modal"]
        Banner["Error Banner"]
        Inline["Inline Errors"]
    end

    Error --> Network
    Error --> Validation
    Error --> Auth
    Error --> Server

    Network --> Toast
    Validation --> Inline
    Auth --> Modal
    Server --> Banner

    Toast -->|Action| Retry["Retry Option"]
    Modal -->|Action| Contact["Contact Support"]

    style Toast fill:#fff9c4
    style Inline fill:#c8e6c9
```

## Performance Optimizations

| Optimization | Implementation |
|--------------|-----------------|
| **Code Splitting** | Route-based lazy loading with NgModules |
| **Change Detection** | OnPush strategy for performance |
| **Virtual Scrolling** | For long lists (CDK Virtual Scroll) |
| **Image Optimization** | Responsive images with next-gen formats |
| **Bundle Analysis** | webpack-bundle-analyzer |
| **Service Worker** | Offline support & caching |
| **Debouncing** | For search and resize events |

## Component Library Structure

```
components/
├── common/
│   ├── button.component.ts
│   ├── card.component.ts
│   ├── modal.component.ts
│   └── header.component.ts
├── form/
│   ├── text-input.component.ts
│   ├── select-input.component.ts
│   └── form-section.component.ts
├── workflow/
│   ├── workflow-step.component.ts
│   ├── workflow-canvas.component.ts
│   └── step-config.component.ts
├── execution/
│   ├── execution-monitor.component.ts
│   ├── execution-timeline.component.ts
│   └── log-viewer.component.ts
└── layouts/
    ├── main-layout.component.ts
    └── auth-layout.component.ts
```

## Testing Strategy

```mermaid
graph TB
    Testing["Component Testing"]

    subgraph "Test Types"
        Unit["Unit Tests<br/>Jasmine/Karma"]
        Integration["Integration Tests<br/>Angular TestBed"]
        E2E["End-to-End Tests<br/>Cypress/Protractor"]
    end

    subgraph "Coverage Areas"
        Components["Components"]
        Pages["Pages"]
        Hooks["Custom Hooks"]
        Utils["Utility Functions"]
    end

    Testing --> Unit
    Testing --> Integration
    Testing --> E2E

    Unit --> Components
    Integration --> Pages
    E2E --> Utils

    style Unit fill:#c8e6c9
    style Integration fill:#fff9c4
    style E2E fill:#bbdefb
```

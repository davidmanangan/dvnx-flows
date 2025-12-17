# Workflow Engine App - User Guide & Apify Integration

## Table of Contents

1. [Getting Started](#getting-started)
2. [Dashboard Overview](#dashboard-overview)
3. [Creating Your First Workflow](#creating-your-first-workflow)
4. [Workflow Builder Interface](#workflow-builder-interface)
5. [Executing Workflows](#executing-workflows)
6. [Monitoring Execution](#monitoring-execution)
7. [Apify Integration](#apify-integration)
8. [Data Extraction Examples](#data-extraction-examples)
9. [Common Use Cases](#common-use-cases)
10. [Troubleshooting](#troubleshooting)

---

## Getting Started

### Account Setup

```mermaid
graph TD
    A["Visit Application"]
    B{"Have Account?"}
    C["Sign in with Google"]
    D["Email/Password Login"]
    E["Create Account"]
    F["Email/Password Register"]
    G["Dashboard"]

    A --> B
    B -->|Yes| C
    B -->|Yes| D
    B -->|No| E
    C --> G
    D --> G
    E --> F
    F --> G

    style G fill:#c8e6c9
```

### Step-by-Step Account Creation

#### Using Google SSO (Recommended)
1. Open the application in your browser
2. Click **"Sign in with Google"** button
3. Select your Google account
4. Grant required permissions (email, profile)
5. Automatic organization created for you
6. Redirected to dashboard

#### Using Email/Password
1. Click **"Create Account"** link
2. Enter your details:
   - Email address
   - Password (min. 8 characters, 1 uppercase, 1 number)
   - First name
   - Last name
   - Organization name
3. Click **"Register"**
4. Check email for verification link
5. Click verification link
6. Ready to create workflows!

---

## Dashboard Overview

```mermaid
graph TB
    Dashboard["Dashboard"]

    subgraph "Left Sidebar"
        Nav["Navigation<br/>- Workflows<br/>- Executions<br/>- Settings"]
    end

    subgraph "Main Content"
        Stats["Statistics Panel<br/>- Total Workflows<br/>- Success Rate<br/>- Avg Duration"]
        RecentWF["Recent Workflows<br/>Mini List"]
        RecentExec["Recent Executions<br/>With Status"]
    end

    subgraph "Top Bar"
        Search["Search Box"]
        UserMenu["User Menu"]
        Notifications["Notifications"]
    end

    Dashboard --> Nav
    Dashboard --> Stats
    Dashboard --> RecentWF
    Dashboard --> RecentExec
    Dashboard --> Search
    Dashboard --> UserMenu
    Dashboard --> Notifications

    style Dashboard fill:#fff9c4
    style Stats fill:#e3f2fd
    style RecentWF fill:#c8e6c9
```

### Dashboard Components

**Statistics Panel**
- **Total Workflows**: Number of workflows created
- **Published Workflows**: Live workflows available for execution
- **Success Rate**: Percentage of successful executions
- **Average Duration**: Mean execution time

**Recent Workflows**
- Click on any workflow to view/edit
- Shows workflow status (draft, published, archived)
- Displays last modified date
- Quick action buttons

**Recent Executions**
- Shows last 5 executions
- Color-coded status (green=success, red=failed, yellow=running)
- Execution duration
- Triggered by (user/schedule)

---

## Creating Your First Workflow

### Step 1: Navigate to Workflows

```
Dashboard → "Workflows" (sidebar) → "Create New Workflow"
```

### Step 2: Basic Information

Fill in the workflow details:

| Field | Description | Example |
|-------|-------------|---------|
| **Name** | Workflow display name | Customer Data Extraction |
| **Description** | What the workflow does | Extract customer info from website |
| **Tags** | Categorization tags | extraction, customers, data |
| **Organization** | Pre-selected (your org) | Acme Corporation |

### Step 3: Configure Workflow Variables

Variables are inputs/outputs used in your workflow.

**Example: Customer Extraction Workflow**

| Variable | Type | Required | Description |
|----------|------|----------|-------------|
| `website_url` | String | Yes | Target website URL |
| `search_query` | String | No | Search term to filter results |
| `max_results` | Number | No | Maximum records to extract |
| `output_format` | String | No | JSON or CSV |

### Step 4: Save as Draft

Click **"Save as Draft"** to store without publishing.

---

## Workflow Builder Interface

```mermaid
graph TB
    Builder["Workflow Builder"]

    subgraph "Toolbar (Top)"
        Save["Save"]
        Publish["Publish"]
        Validate["Validate"]
        Undo["Undo/Redo"]
    end

    subgraph "Left Panel"
        Palette["Step Palette"]
        HTTPStep["HTTP Request"]
        DataStep["Data Transform"]
        LoopStep["Loop"]
        CondStep["Conditional"]
    end

    subgraph "Center Canvas"
        Canvas["Drag-Drop Canvas"]
        StepBox["Step Nodes"]
        Connector["Connector Lines"]
    end

    subgraph "Right Panel"
        StepConfig["Step Configuration"]
        PropEditor["Property Editor"]
        VarInspector["Variable Inspector"]
    end

    Builder --> Toolbar
    Builder --> Palette
    Builder --> Canvas
    Builder --> StepConfig

    style Canvas fill:#fff9c4
    style StepBox fill:#e3f2fd
```

### Adding Steps to Workflow

#### 1. HTTP Request Step

Used to make API calls to external services.

**Configuration:**
```
Method: GET/POST/PUT/DELETE/PATCH
URL: https://api.example.com/endpoint
Headers:
  - Authorization: Bearer token
  - Content-Type: application/json
Body: (JSON for POST/PUT)
Retry: On failure (max 3 attempts)
Timeout: 30 seconds
```

**Example: Fetch data from API**
```
GET https://jsonplaceholder.typicode.com/users
```

#### 2. Data Transform Step

Transform/map data between steps.

**Configuration:**
```
Input: Previous step output
Mappings:
  - response.data.users → users
  - response.data.count → total_count
Output: Transformed data
```

#### 3. Loop Step

Iterate over collection items.

**Configuration:**
```
Collection: Array to iterate
Iterator Variable: ${item}
Steps: Actions for each item
```

**Example: Process each user**
```
Collection: ${users}
For each ${item}:
  - Call API with user ID
  - Store results
```

#### 4. Conditional Step

Execute steps based on conditions.

**Configuration:**
```
Condition: ${count} > 10
If True: Execute step A
If False: Execute step B
```

### Step Configuration Panel

**Right side panel shows:**
- Current step details
- Input/output mapping
- Error handling options
- Retry configuration
- Variable references

**Variable Insertion:**
Click `${variable}` button to insert variables in text fields.

---

## Executing Workflows

### Publishing Workflow

Before execution, publish the workflow:

1. Click **"Publish"** button
2. Choose version (auto-incremented)
3. Add release notes (optional)
4. Confirm

### Execute Workflow

#### Method 1: From Workflow List
```
Workflows → Find workflow → Click "Execute" button
```

#### Method 2: From Workflow Editor
```
While editing → Click "Execute" → Fill variables → Submit
```

### Providing Input Variables

```mermaid
graph TD
    Form["Execution Form"]

    subgraph "Variables"
        Required["Required Variables<br/>(must fill)"]
        Optional["Optional Variables<br/>(with defaults)"]
    end

    subgraph "Actions"
        Preview["Preview Configuration"]
        Execute["Execute Now"]
        Schedule["Schedule Execution"]
    end

    Form --> Required
    Form --> Optional
    Form --> Preview
    Form --> Execute
    Form --> Schedule

    style Execute fill:#c8e6c9
```

**Execution Form Example:**

```
┌─ Customer Extraction Workflow ─┐
│                                │
│ Website URL *                  │
│ [https://example.com/users]    │
│                                │
│ Search Query                   │
│ [john]                         │
│                                │
│ Max Results                    │
│ [100]                          │
│                                │
│ Output Format                  │
│ [JSON ▼]                       │
│                                │
│          [Execute]  [Schedule] │
└────────────────────────────────┘
```

**Scheduling Execution:**
- **One-time**: Date and time
- **Recurring**: Daily, Weekly, Monthly
- **Cron expression**: Custom schedule

---

## Monitoring Execution

### Execution Status Page

```mermaid
graph TB
    Exec["Execution Details"]

    subgraph "Header"
        Title["Execution ID & Status"]
        Time["Started/Completed Time"]
        Duration["Total Duration"]
    end

    subgraph "Tabs"
        Overview["Overview"]
        Timeline["Timeline"]
        Logs["Logs"]
        Variables["Variables"]
    end

    subgraph "Overview Content"
        Status["Status Badge"]
        Input["Input Variables"]
        Output["Output Variables"]
        Error["Error Message (if failed)"]
    end

    Exec --> Header
    Exec --> Tabs
    Overview --> Status

    style Exec fill:#fff9c4
```

### Real-time Monitoring

**Timeline Tab** shows step-by-step progress:

```
Step 1: Fetch API Data
├─ Status: ✓ Completed
├─ Duration: 1.2s
├─ Input: {...}
└─ Output: {...}

Step 2: Transform Data
├─ Status: ✓ Completed
├─ Duration: 0.3s
└─ Output: {...}

Step 3: Save Results
├─ Status: ⏳ Running (50%)
├─ Duration: 0.5s (so far)
└─ Processing...
```

### Logs Tab

View detailed execution logs:

```
[2024-12-16 10:30:15] Execution started
[2024-12-16 10:30:15] Step 1: Fetch API Data
[2024-12-16 10:30:16] Request sent to https://api.example.com
[2024-12-16 10:30:16] Response: 200 OK (524 bytes)
[2024-12-16 10:30:16] Step 2: Transform Data
[2024-12-16 10:30:16] Mapped 50 records
[2024-12-16 10:30:16] Step 3: Save Results
[2024-12-16 10:30:17] Results saved successfully
[2024-12-16 10:30:17] Execution completed
```

### Variables Inspector

View current state of all variables:

```
Global Variables:
├── website_url: "https://example.com"
├── search_query: "john"
└── max_results: 100

Step Outputs:
├── Step1_Output: [Array of 50 items]
├── Step2_Output: [Transformed data]
└── Step3_Output: {success: true}
```

---

## Apify Integration

```mermaid
graph TB
    App["Workflow Engine"]

    subgraph "Apify Components"
        API["Apify API"]
        Scrapers["Actor Library"]
        Results["Results Storage"]
    end

    subgraph "Supported Actors"
        WebScraper["Web Scraper"]
        GoogleSearch["Google Search Scraper"]
        Twitter["Twitter Scraper"]
        Amazon["Amazon Product Scraper"]
    end

    App -->|API Call| API
    API --> Scrapers
    Scrapers --> WebScraper
    Scrapers --> GoogleSearch
    Scrapers --> Twitter
    Scrapers --> Amazon
    Scrapers --> Results
    Results -->|Data| App

    style App fill:#e3f2fd
    style API fill:#fff9c4
    style Results fill:#c8e6c9
```

### Apify Setup

#### 1. Get Apify API Token

1. Visit [apify.com](https://apify.com)
2. Create free account
3. Navigate to Settings → API Tokens
4. Copy your API token

#### 2. Add Apify to Workflow Engine

1. Go to **Settings → Integrations**
2. Click **"Connect Apify"**
3. Paste API token
4. Click **"Authenticate"**
5. Apify now available in workflow builder

### Using Apify in Workflows

#### Step 1: Add Apify Actor Step

In workflow builder:
```
Add Step → Apify → Web Scraper
```

#### Step 2: Configure Actor

```
Actor: Web Scraper
┌────────────────────────────────┐
│ Start URLs                     │
│ [${website_url}]              │
│                               │
│ Selector (CSS)                │
│ [.product-item]               │
│                               │
│ Extract Attributes            │
│ ☑ name (.product-name)        │
│ ☑ price (.product-price)      │
│ ☑ url (href)                  │
│ ☑ image (img src)             │
│                               │
│ Max Pages to Crawl            │
│ [10]                          │
│                               │
│ Proxy Settings                │
│ Use proxy: ☑                  │
│ Proxy type: Residential ▼     │
└────────────────────────────────┘
```

#### Step 3: Map Results

```
Apify Output → Transform → Application Format

Mapping:
  apifyResults.items[*].name → product_name
  apifyResults.items[*].price → product_price
  apifyResults.items[*].url → product_url
  apifyResults.items[*].image → image_url
```

---

## Data Extraction Examples

### Example 1: E-Commerce Product Scraping

**Objective**: Extract product data from an e-commerce website

**Workflow Steps:**

```
1. HTTP Request
   GET https://example-shop.com/products?page=${page}

2. Apify Web Scraper
   Scrape product items with CSS selector
   Extract: name, price, image, rating

3. Data Transform
   Format prices as numbers
   Generate product IDs

4. Loop
   For each product:
     - Call inventory API
     - Append stock status

5. Data Filter
   Keep only in-stock items

6. HTTP Request
   POST results to database API
```

**Input Variables:**
```json
{
  "website_url": "https://example-shop.com/products",
  "page": 1,
  "category": "electronics"
}
```

**Output Variables:**
```json
{
  "total_products": 250,
  "extracted_products": 50,
  "in_stock_count": 45,
  "failed_items": 0,
  "extraction_time_ms": 3500
}
```

### Example 2: Google Search Results Extraction

**Objective**: Extract search results from Google

**Workflow Steps:**

```
1. Apify Google Search Actor
   Query: ${search_query}
   Max results: ${max_results}

2. Data Transform
   Extract title, URL, snippet
   Calculate relevance score

3. HTTP Request (per result)
   Fetch full page content

4. Store Results
   Save to DynamoDB
   Generate report
```

**Input Variables:**
```json
{
  "search_query": "best nodejs frameworks 2024",
  "max_results": 20,
  "language": "en"
}
```

### Example 3: Real Estate Listing Aggregation

**Objective**: Aggregate property listings from multiple sites

**Workflow Steps:**

```
1. Loop through property websites

2. For each website:
   a. Apify Web Scraper
      Extract listings

   b. Data Transform
      Normalize prices and features

   c. Geocoding API
      Add coordinates

3. Merge Results
   Combine from all sources
   Remove duplicates

4. Sort & Filter
   By price, location, features

5. Generate Report
   Create PDF/CSV export
```

---

## Common Use Cases

### Use Case 1: Competitive Price Monitoring

```mermaid
graph TD
    A["Monitor Competitor Prices"]
    B["Schedule Daily Extraction"]
    C["Apify Amazon Product Scraper"]
    D["Extract: Product, Price, Rating"]
    E["Compare with Previous Day"]
    F["Alert if Price Changed"]
    G["Store Historical Data"]
    H["Generate Report"]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H

    style A fill:#e3f2fd
    style F fill:#ffccbc
    style H fill:#c8e6c9
```

**Workflow Configuration:**
- **Frequency**: Daily at 8 AM
- **Data extracted**: Product name, price, rating, availability
- **Processing**: Compare with yesterday's prices
- **Action**: Email if price differs > 5%
- **Storage**: Store in DynamoDB for trend analysis

### Use Case 2: Lead Generation

```mermaid
graph TD
    A["Lead Generation Pipeline"]
    B["Apify Google Search"]
    C["Find Business Listings"]
    D["Extract Contact Info"]
    E["Validate Email"]
    F["Enrich with Social Data"]
    G["Score Leads"]
    H["Export to CRM"]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H

    style A fill:#e3f2fd
    style G fill:#fff9c4
    style H fill:#c8e6c9
```

### Use Case 3: Content Aggregation

```mermaid
graph TD
    A["Content Aggregation"]
    B["Monitor Multiple News Sites"]
    C["Apify Web Scraper per Site"]
    D["Extract Article Data"]
    E["Categorize by Topic"]
    F["Detect Duplicates"]
    G["Rank by Relevance"]
    H["Publish to Website"]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H

    style A fill:#e3f2fd
    style H fill:#c8e6c9
```

---

## Troubleshooting

### Common Issues & Solutions

#### Issue 1: Workflow Execution Fails with Timeout

**Symptoms:**
- Execution stops after 30 seconds
- Error: "Request timeout"

**Solutions:**
```
1. Increase timeout setting
   Step Configuration → Timeout: 60s

2. Add retry logic
   Step Configuration → Retry: 3 attempts

3. Check target website speed
   Test URL directly in browser

4. Use Apify proxy
   For blocked/slow websites
   Apify Actor Settings → Enable Proxy

5. Break into smaller steps
   Instead of one large request
   Use Loop for pagination
```

#### Issue 2: Apify Actor Returns No Results

**Symptoms:**
- Apify step completes but 0 items extracted
- Results array is empty

**Solutions:**
```
1. Verify CSS selectors
   Use browser DevTools to inspect
   Test selector in browser console

2. Check if website requires authentication
   Add Authorization header

3. Website may use JavaScript rendering
   Enable JavaScript in Apify settings
   (May require paid Apify plan)

4. Try different start URLs
   Test direct product page URLs
   Not just category pages

5. Check Apify Actor logs
   Apify Dashboard → View Actor run
   See detailed error messages
```

#### Issue 3: Variable Not Resolving

**Symptoms:**
- Error: "Variable undefined"
- Values show as ${variable_name}

**Solutions:**
```
1. Check variable name spelling
   Case-sensitive: ${userId} vs ${userId}

2. Verify variable is defined
   Check workflow input variables
   Check previous step output names

3. Use correct scope
   Global: ${variable}
   Step local: ${step_1.output}

4. Variable Inspector
   Monitor → Variables tab
   See actual variable values
```

#### Issue 4: Large Dataset Processing Slow

**Symptoms:**
- Execution takes > 5 minutes
- Memory usage high

**Solutions:**
```
1. Increase BullMQ timeout
   BULL_PROCESS_TIMEOUT: 300000

2. Implement pagination
   Use Loop with page numbers
   Process 100 records at a time

3. Add caching
   Cache API responses
   Skip re-fetching same data

4. Filter early
   Apply filters at source
   Don't download all data

5. Use Apify webhook
   Async notification when done
   Don't wait for completion
```

#### Issue 5: Authentication Errors with APIs

**Symptoms:**
- 401 Unauthorized errors
- 403 Forbidden responses

**Solutions:**
```
1. Verify API credentials
   Check token/key expiration
   Regenerate if needed

2. Add Authorization header
   Step Configuration → Headers
   Authorization: Bearer ${api_token}

3. Store secrets safely
   Use environment variables
   Never hardcode credentials

4. Check API rate limits
   Add delays between requests
   Step Configuration → Delay: 1s

5. Verify IP whitelisting
   Some APIs require IP whitelist
   Contact API provider for support
```

### Getting Help

**Resources:**
- Documentation: Built-in help (? icon)
- Email support: support@flows.app
- Community forum: community.flows.app
- Chat support: Available for Pro+ users
- Status page: status.flows.app

---

## Best Practices

### Workflow Design

✅ **DO:**
- Use meaningful names for steps and variables
- Add descriptions for complex transformations
- Test with small datasets first
- Implement error handling with retries
- Monitor execution times for optimization

❌ **DON'T:**
- Store sensitive data in workflow variables
- Use hardcoded URLs/API keys
- Create overly complex workflows (>20 steps)
- Run unoptimized scraping on high-traffic sites
- Ignore rate limits and robots.txt

### Error Handling

```
For each HTTP Request step:
├── On Success: Continue to next step
├── On Retry (1st): Wait 2s, retry
├── On Retry (2nd): Wait 5s, retry
├── On Retry (3rd): Wait 10s, retry
└── On Failure:
    ├── Log error details
    ├── Send alert notification
    └── Mark workflow as failed
```

### Performance Optimization

| Technique | Benefit | Example |
|-----------|---------|---------|
| **Caching** | Reduce API calls | Cache user data for 1 hour |
| **Pagination** | Process large datasets | Scrape 100 records per page |
| **Parallel Steps** | Faster execution | Process 5 URLs simultaneously |
| **Async Webhooks** | Don't block on completion | Wait for Apify webhook instead |
| **Early Filtering** | Reduce processing | Filter at source, not after |

---

## Workflow Examples Library

Access pre-built workflow templates:

```
Settings → Templates → Browse Examples

Available Templates:
├── E-Commerce Price Monitoring
├── Social Media Lead Generation
├── News Aggregation
├── Real Estate Listings Scraper
├── Job Posting Aggregator
├── Stock Price Tracker
└── SEO Competitor Analysis
```

Clone any template and customize for your needs.

---

## Conclusion

You now have a comprehensive understanding of the Workflow Engine App! Start with simple workflows, gradually add complexity, and leverage Apify for powerful data extraction capabilities.

**Next Steps:**
1. Create your first workflow
2. Test with a simple API call
3. Add an Apify actor step
4. Execute and monitor
5. Refine and optimize

Happy automating! 🚀

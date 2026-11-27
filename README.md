# 🛡️ ResumeProof — The Trust Layer for Technical Hiring

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-Express_5-339933?logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/FastAPI-Framework-009688?logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/Next.js-14_App_Router-black?logo=next.js&logoColor=white" />
  <img src="https://img.shields.io/badge/LangGraph-AI_Agent_Workflow-orange?logo=langchain&logoColor=white" />
  <img src="https://img.shields.io/badge/Groq-LLaMA_3-F55036?logo=meta&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-AWS_RDS-4169E1?logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/Redis-BullMQ_Queues-DC382D?logo=redis&logoColor=white" />
  <img src="https://img.shields.io/badge/Docker-Containerized-2496ED?logo=docker&logoColor=white" />
  <img src="https://img.shields.io/badge/Terraform-Infrastructure_as_Code-844FBA?logo=terraform&logoColor=white" />
  <img src="https://img.shields.io/badge/Ansible-Configuration_Automation-EE0000?logo=ansible&logoColor=white" />
  <img src="https://img.shields.io/badge/Kubernetes-Orchestration-326CE5?logo=kubernetes&logoColor=white" />
</p>

<p align="center">
  <b>Eliminate hallucinated resumes and verify candidates' genuine engineering skills against real GitHub commits using an AI-agent workflow and cloud-native infrastructure automation.</b>
</p>

---

## 🚀 System Portals & Interfaces

| Component | Role | Description |
|---|---|---|
| **API Gateway (MS1)** | Public REST API | Handles client authentication, API key generation, rate limiting, and verification job ingestion. |
| **AI Engine (MS2)** | Background Worker | Consumes queue jobs, clones GitHub repositories, analyzes commits, and runs LangGraph agents. |
| **Docs Portal & Dashboard** | Developer Center | B2B developer documentation, API key management, quota tracking, and webhook configuration. |
| **Hiring Portal** | ATS Demonstration UI | Recruiter-facing dashboard demonstrating candidate scoring, flag inspection, and audit summaries. |

---

## 📌 Table of Contents

1. [Overview](#1-overview)
2. [Problem Statement & Ideation](#2-problem-statement--ideation)
3. [Approach & Verification Methodology](#3-approach--verification-methodology)
4. [System Architecture & Ecosystem](#4-system-architecture--ecosystem)
5. [Verification Workflow & AI Pipeline](#5-verification-workflow--ai-pipeline)
6. [Microservices Deep Dive](#6-microservices-deep-dive)
7. [DevOps & Infrastructure Automation](#7-devops--infrastructure-automation)
   - [Why DevOps for ResumeProof?](#why-devops-for-resumeproof)
   - [DevOps Technology Stack](#devops-technology-stack)
   - [Infrastructure Automation Architecture](#infrastructure-automation-architecture)
   - [Terraform — Infrastructure Provisioning](#terraform--infrastructure-provisioning)
   - [Ansible — Configuration & Verification Automation](#ansible--configuration--verification-automation)
   - [Kubernetes — Container Orchestration & Scaling](#kubernetes--container-orchestration--scaling)
   - [DevOps Directory Structure](#devops-directory-structure)
   - [Integration Status & Deployment Roadmap](#integration-status--deployment-roadmap)
8. [Hosting & Cloud Infrastructure](#8-hosting--cloud-infrastructure)
9. [Run Locally](#9-run-locally)
10. [Docker Deployment](#10-docker-deployment)
11. [Kubernetes Configuration](#11-kubernetes-configuration)
12. [API Reference](#12-api-reference)
13. [Limitations & Future Roadmap](#13-limitations--future-roadmap)
14. [Author](#14-author)

---

## 1. Overview

**ResumeProof** is a distributed, AI-powered verification ecosystem built to solve one of technical hiring's largest pain points: exaggerated, forged, and AI-generated resumes. 

Rather than relying on self-reported PDF claims or superficial keyword matches, ResumeProof cross-references a candidate's submitted resume against their actual GitHub commit history, code contributions, and repository architectures. 

Given a resume PDF and a candidate's GitHub profile URL, the system delivers:
- **`confidenceScore` (0–100):** A deterministic score quantifying alignment between claimed skills and verified code.
- **Detailed Flags:** Actionable warnings (e.g., *"Claims 5 years in React, but first React commit occurred 2 months ago"*, *"Repository is a direct fork with zero personal commits"*).
- **Skill Breakdown:** Verified languages, framework depth, commit timeline distributions, and genuine project authorship metrics.
- **Webhook Dispatch:** Asynchronous event delivery directly to client ATS platforms upon analysis completion.

### Technology Stack

| Category | Technology | Purpose |
|---|---|---|
| **API Gateway (MS1)** | Node.js, Express 5, TypeScript | REST endpoints, authentication, rate limiting, job queuing, webhook dispatch |
| **AI Engine (MS2)** | Python 3.11+, FastAPI | LangGraph workflow orchestration, GitHub API crawling, code parsing |
| **Agentic AI & LLM** | LangGraph, LangChain, Groq (LLaMA 3) | Context-aware reasoning, commit audit, claim verification |
| **Database & ORM** | PostgreSQL, Prisma ORM | Relational persistence, client accounts, API keys, transaction states |
| **Job Queue & Cache** | Redis 7, BullMQ | Asynchronous task distribution, decoupling gateway from heavy AI workers |
| **Web Portals** | Next.js 14 (App Router), React 18, Tailwind CSS | Developer Documentation, Admin Dashboard, and ATS Hiring Portal |
| **Observability** | OpenTelemetry, Winston | Distributed tracing, application logging, metric instrumentation |
| **Containerization** | Docker, Docker Compose | Application packaging, multi-service local runtime |
| **Infrastructure as Code** | Terraform | Declarative container and cloud resource provisioning |
| **Configuration Management** | Ansible | Host readiness, container state verification, automated health checks |
| **Container Orchestration** | Kubernetes | Microservice deployment, internal service discovery, replica management |
| **Cloud Hosting** | AWS (EC2, RDS, VPC) | Production compute and managed relational database storage |

---

## 2. Problem Statement & Ideation

### The Hallucinated Resume Epidemic
The rise of generative AI tools has made creating polished, keyword-stuffed resumes effortless. Candidates routinely list cutting-edge technologies, advanced architectural skills, and senior-level tenure that they have never applied in real engineering environments.

Recruiters and hiring managers face significant bottlenecks:
- Manually browsing GitHub profiles is tedious and requires deep technical judgment.
- Candidates often fork open-source projects or university assignments without writing original code.
- Traditional Applicant Tracking Systems (ATS) only perform naive keyword matching, rewarding exaggerated claims.

### The ResumeProof Solution
ResumeProof automates technical due diligence. By combining deterministic static analysis (parsing Git commit graphs, author metadata, diffs) with an agentic LLM verification pipeline (LangGraph + LLaMA 3 via Groq), the platform produces an audit trail that answers the core question: **Did this candidate actually build what they claim?**

---

## 3. Approach & Verification Methodology

```mermaid
flowchart TD
    A[Candidate Resume PDF + GitHub URL] --> B[MS1 Gateway Validation]
    B --> C[PostgreSQL Transaction Created]
    C --> D[Enqueue Verification Task in Redis]
    D --> E[Immediate 202 Accepted Response]
    E -.-> Z[Client Polling / Webhook Waiting]
    
    D --> F[MS2 Worker Consumes Job]
    F --> G[Extract Claimed Skills from Resume]
    F --> H[Clone & Fetch GitHub Commits via PyGithub]
    G --> I[LangGraph Multi-Agent Evaluation]
    H --> I
    I --> J[Analyze Authorship, Timeline & Tech Alignment]
    J --> K[Compute Deterministic Confidence Score & Flags]
    K --> L[Persist Results in PostgreSQL]
    L --> M[Trigger Webhook Dispatch via MS1]
    M --> N[ATS / Hiring Manager Receives Report]
```

### Verification Principles
1. **Asynchronous Non-Blocking Processing:** Analyzing entire repositories takes time. MS1 returns `202 Accepted` within milliseconds; MS2 performs analysis in the background.
2. **Deterministic Attribution:** We verify git email signatures, commit frequency, non-merge commits, and file additions to detect forks and low-effort contributions.
3. **Timeline Coherence:** Claims like *"5 years of production Python"* are cross-checked against earliest and latest active Python commit dates.
4. **Resilient Decoupling:** The API Gateway (Node.js) and the AI Engine (Python) communicate exclusively through durable Redis BullMQ queues.

---

## 4. System Architecture & Ecosystem

ResumeProof is architected as an event-driven microservices ecosystem:

```mermaid
flowchart LR
    subgraph Clients["Clients & Portals"]
        DP[Docs Portal & Dashboard<br/>Next.js 14]
        HP[Hiring Portal UI<br/>Next.js 14]
        EXT[External ATS / API Clients]
    end

    subgraph GatewayLayer["API Gateway Layer"]
        MS1[MS1: API Gateway<br/>Express 5 + TypeScript]
    end

    subgraph QueueLayer["Asynchronous Message Broker"]
        REDIS[(Redis 7<br/>BullMQ Queue)]
    end

    subgraph ProcessingLayer["AI & Analysis Worker"]
        MS2[MS2: AI Engine<br/>Python + FastAPI + LangGraph]
        GH[(GitHub API / Repos)]
        GROQ[Groq LLaMA 3 Inference]
    end

    subgraph DataLayer["Persistence Layer"]
        PG[(AWS RDS PostgreSQL<br/>Prisma ORM)]
    end

    EXT -->|REST API Requests| MS1
    DP -->|Auth & Management| MS1
    HP -->|View Scored Candidates| MS1
    
    MS1 -->|Enqueue Verification Job| REDIS
    MS1 <-->|Read / Write Transactions & Keys| PG
    
    REDIS -->|Consume Job| MS2
    MS2 -->|Clone Repos & Commits| GH
    MS2 -->|Agentic Reasoning| GROQ
    MS2 -->|Save Audit Results| PG
    MS2 -->|Signal Completion| MS1
    MS1 -->|Dispatch Webhook| EXT
```

---

## 5. Verification Workflow & AI Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor Client as ATS / Recruiter
    participant MS1 as MS1 (API Gateway)
    participant Queue as Redis (BullMQ)
    participant MS2 as MS2 (AI Engine)
    participant Groq as Groq (LLaMA 3)
    participant DB as PostgreSQL

    Client->>MS1: POST /v1/verify (Resume PDF + GitHub URL)
    MS1->>DB: Create Transaction Record (Status: PENDING)
    MS1->>Queue: Push Job (jobId, candidateData)
    MS1-->>Client: 202 Accepted (jobId, pollingUrl)
    
    Queue->>MS2: Dequeue Job
    MS2->>MS2: Parse Resume text & extract claimed skills
    MS2->>MS2: Fetch GitHub Repos, branches, commit logs
    MS2->>Groq: LangGraph Agent: Cross-check skills vs commit history
    Groq-->>MS2: Attribution insights, discrepancy flags
    MS2->>MS2: Calculate confidenceScore & generate flags
    MS2->>DB: Store Final Result & Set Status: COMPLETED
    MS2->>MS1: Internal notification: Job Complete
    MS1->>Client: Webhook Delivery POST { confidenceScore, flags }
```

---

## 6. Microservices Deep Dive

### Microservice 1 (MS1) — The Gateway & Traffic Controller
- **Location:** `ms1/`
- **Runtime:** Node.js 20+, Express 5, TypeScript
- **Responsibilities:**
  - Client authentication and JWT lifecycle management.
  - Organization API key generation, hashing, and quota tracking.
  - PDF upload validation using Multer and `pdf-parse`.
  - Enqueueing verification jobs into Redis via BullMQ.
  - Webhook registration, HMAC signature generation, and reliable delivery retries.
  - Distributed tracing with OpenTelemetry and structured logging with Winston.

### Microservice 2 (MS2) — The AI Engine & Worker
- **Location:** `ms2/`
- **Runtime:** Python 3.11+, FastAPI, LangGraph, Uvicorn
- **Responsibilities:**
  - Consumes queue tasks asynchronously with `bullmq` Python client.
  - Interacts with GitHub via `PyGithub` to clone commit metadata, author identities, and code trees.
  - Executes multi-step agent graphs in LangGraph to detect fork hijacking, repository vanity stars, and commit timestamps.
  - Leverages Groq-accelerated LLaMA 3 for rapid semantic skill matching against commit diffs.
  - Updates PostgreSQL directly via `psycopg2` / Prisma schema alignment.

### Docs Portal & Developer Dashboard
- **Location:** `docs-portal/`
- **Runtime:** Next.js 14 (App Router), Tailwind CSS
- **Features:** Interactive API documentation, API key generator, monthly quota utilization graphs, and webhook signing secret inspection.

### Hiring Portal (ATS Simulation)
- **Location:** `hiring-portal/`
- **Runtime:** Next.js 14, Tailwind CSS
- **Features:** Demonstrates how an HR team or ATS views candidate verification cards, flagged discrepancies, commit frequency heatmaps, and verified badge statuses.

---

## 7. DevOps & Infrastructure Automation

As ResumeProof expanded from local development into a multi-tier microservices architecture, managing configurations, host environments, and container deployments manually became untenable. The `devops/` directory establishes a structured infrastructure management and deployment automation foundation.

```text
devops/
├── ansible/
│   ├── inventory.ini
│   └── playbook.yml
├── kubernetes/
│   ├── namespace.yaml
│   ├── api-deployment.yaml
│   ├── api-service.yaml
│   ├── ui-deployment.yaml
│   └── ui-service.yaml
└── terraform/
    ├── .gitignore
    ├── .terraform.lock.hcl
    └── main.tf
```

---

### Why DevOps for ResumeProof?

The ResumeProof platform requires polyglot runtimes (Node.js/TypeScript for MS1, Python for MS2, Next.js for Portals), stateful services (PostgreSQL, Redis), and background workers. Manual orchestration leads to:
- **Configuration Drift:** Divergent node versions, environment variables, or port collisions between development and cloud instances.
- **Downtime During Deploys:** Inability to perform automated rolling updates or health verification before cutting over traffic.
- **Scaling Bottlenecks:** AI worker tasks (MS2) require independent elastic scaling compared to the lightweight API Gateway (MS1).

To address these needs, we structured our DevOps layer across three distinct tiers:
1. **Terraform** for declarative infrastructure provisioning.
2. **Ansible** for host configuration management, verification, and deployment automation.
3. **Kubernetes** for container orchestration, internal service discovery, and elastic scaling.

---

### DevOps Technology Stack

| Tool | Role | Responsibilities in ResumeProof |
|---|---|---|
| **Terraform** | Infrastructure as Code (IaC) | Declarative Docker networks, container image pulling, runtime container definitions |
| **Ansible** | Configuration & Automation | Host Docker pre-flight checks, running container inspection, automated API health verification |
| **Kubernetes** | Container Orchestration | Pod replica scaling, zero-downtime rolling updates, isolated namespaces, internal `ClusterIP` routing |
| **Docker** | Containerization | Standardized container packaging for API, workers, Redis, and UI portals |

---

### Infrastructure Automation Architecture

```mermaid
flowchart TD
    subgraph Provisioning["1. Provisioning Layer (Terraform)"]
        TF[devops/terraform/main.tf]
        NET[Docker Bridge Network<br/>resumeproof-network]
        IMG[Pull Application Images]
        TF --> NET
        TF --> IMG
    end

    subgraph Configuration["2. Configuration & Verification Layer (Ansible)"]
        INV[devops/ansible/inventory.ini]
        PB[devops/ansible/playbook.yml]
        INV --> PB
        PB --> CHK_DOCKER[Verify Docker Daemon & Version]
        PB --> CHK_PS[Inspect Active Container Status]
        PB --> CHK_HEALTH[Execute /health URI Checks]
        PB --> ASSERT[Assert API Status == healthy]
    end

    subgraph Orchestration["3. Orchestration Layer (Kubernetes)"]
        NS[namespace.yaml<br/>resumeproof]
        API_DEP[api-deployment.yaml<br/>Gateway Pods]
        API_SVC[api-service.yaml<br/>ClusterIP Internal Routing]
        UI_DEP[ui-deployment.yaml<br/>Portal Pods]
        UI_SVC[ui-service.yaml<br/>NodePort / Ingress Access]
        
        NS --> API_DEP
        NS --> UI_DEP
        API_DEP --> API_SVC
        UI_DEP --> UI_SVC
    end

    Provisioning -.-> Configuration
    Configuration -.-> Orchestration
```

---

### Terraform — Infrastructure Provisioning

#### Why Terraform?
Terraform allows ResumeProof to declare infrastructure state reproducibly. Rather than manually running shell scripts to create Docker bridges, link ports, and pull images, Terraform codifies the entire environment as versioned, auditable code.

#### Responsibilities in ResumeProof:
- **Provider Management:** Configures the `kreuzwerker/docker` provider to interact with the Docker daemon.
- **Isolated Network Provisioning:** Creates a dedicated bridge network (`docker_network.fraud_network` / application network) to facilitate secure inter-container communication without exposing internal ports to the host network.
- **Image Lifecycle:** Manages container image pulls and ensures local cache retention (`keep_locally = true`).
- **Container Instantiation:** Declaratively defines container resources, environment injection (`API_BASE_URL`), internal/external port mappings (8000, 8501), and restart policies (`unless-stopped`).

---

### Ansible — Configuration & Verification Automation

#### Why Ansible?
While Terraform provisions infrastructure, Ansible ensures the target host is correctly configured, prerequisites are satisfied, and deployed services are actually healthy. It provides an agentless, idempotent execution model.

#### Responsibilities in ResumeProof:
- **Docker Verification:** Validates that the Docker engine is running and captures version information before deployment.
- **Container Process Auditing:** Inspects running containers (`docker ps`) to ensure all application microservices are active.
- **Automated Health Checks:** Executes HTTP `GET` requests against the API gateway's `/health` endpoint using Ansible's `ansible.builtin.uri` module.
- **State Assertion:** Enforces that the response JSON contains `"status": "healthy"`, failing the deployment pipeline automatically if the API is degraded.
- **Idempotency:** Re-running the playbook against a functioning system outputs `changed=0, failed=0`, confirming that no destructive actions occur when the desired state is already reached.

#### Ansible Deployment & Verification Flow

```mermaid
flowchart TD
    A[Run Ansible Playbook] --> B[Connect to Target Hosts via inventory.ini]
    B --> C[Task: Check Docker Version]
    C --> D[Task: Inspect Running Containers]
    D --> E[Task: Query /health Endpoint via URI Module]
    E --> F{HTTP Status == 200?}
    F -- No --> G[Fail Deployment Pipeline]
    F -- Yes --> H[Assert json.status == healthy]
    H -- Success --> I[Playbook Execution Passed: 0 Failures]
```

---

### Kubernetes — Container Orchestration & Scaling

#### Why Kubernetes?
As transaction volume scales, running static containers on a single host is insufficient. Kubernetes provides enterprise-grade orchestration capabilities:
- **Dynamic Worker Scaling:** Scale compute-intensive AI worker pods independently of the API gateway when batch verification jobs surge.
- **Self-Healing:** Automatically replaces or restarts failed pods that run out of memory during large GitHub repository evaluations.
- **Zero-Downtime Deployments:** Rolling updates ensure new model prompts or API versions are deployed without dropping in-flight verification requests.
- **Service Discovery & Isolation:** Encapsulates components within dedicated namespaces and routes traffic using stable internal DNS names (`api-service`).

#### Implemented Manifests:
- `devops/kubernetes/namespace.yaml`: Defines an isolated namespace (`fraud-detection` / `resumeproof`) separating application workloads from default system pods.
- `devops/kubernetes/api-deployment.yaml`: Configures the API Gateway deployment with replica controls, container port bindings (8000), and image pull policies.
- `devops/kubernetes/api-service.yaml`: Provisions a `ClusterIP` service exposing internal port 8000 for inter-service communication within the cluster.
- `devops/kubernetes/ui-deployment.yaml`: Manages the web portal deployments, injecting the `API_BASE_URL` pointing to the internal API service DNS.
- `devops/kubernetes/ui-service.yaml`: Configures a `NodePort` service (port 30085) to expose the frontend portal externally for recruiter and client access.

---

### DevOps Directory Structure

```text
devops/
├── ansible/
│   ├── inventory.ini       # Target host inventory (local / remote deployment targets)
│   └── playbook.yml        # Pre-flight validation, Docker checks & API health assertions
├── kubernetes/
│   ├── namespace.yaml      # Cluster namespace isolation
│   ├── api-deployment.yaml # Gateway deployment specification
│   ├── api-service.yaml    # Internal ClusterIP service for the API
│   ├── ui-deployment.yaml  # Web portal deployment specification
│   └── ui-service.yaml     # NodePort service exposing the UI
└── terraform/
    ├── .gitignore          # State file and provider lock exclusions
    ├── .terraform.lock.hcl # Provider dependency pinning
    └── main.tf             # Declarative Docker networks, images, and container definitions
```

---

### Integration Status & Deployment Roadmap

> [!NOTE]
> **DevOps Architectural Status:**
> The `devops/` directory contains the complete structural blueprint and configuration manifests for Terraform infrastructure provisioning, Ansible automated verification, and Kubernetes container orchestration.
> 
> Currently, the live production application runs on an AWS EC2 instance managed by PM2, backed by AWS RDS PostgreSQL, with Redis containerized via Docker. The DevOps configurations in this repository represent the **staged Cloud-Native migration layer** prepared for automated CI/CD pipeline integration, staging-environment replication, and future Kubernetes cluster deployment.

---

## 8. Hosting & Cloud Infrastructure

The core ResumeProof ecosystem runs on scalable Amazon Web Services (AWS) infrastructure designed to minimize latency and ensure data privacy:

### 1. Database & Cache Layer (AWS RDS & Redis)
- **PostgreSQL (AWS RDS):** Serves as the single source of truth for MS1, MS2, and the developer portal. Stores client organizations, hashed API keys, candidate verification logs, and audit flags. Deployed in a private VPC subnet.
- **Redis (BullMQ):** Deployed via Docker or managed AWS ElastiCache. Manages job queues with automatic retry logic, failed-job dead-letter queues, and job progress reporting.

### 2. Application Compute Layer (AWS EC2 & PM2)
The application services are hosted on an **Ubuntu AWS EC2 instance**. Process continuity is maintained via **PM2 (Process Manager 2)**:
- **MS1:** Runs natively under PM2:
  ```bash
  pm2 start npm --name "resumeproof-ms1" -- run start
  ```
- **MS2:** Runs via Uvicorn within a dedicated Python virtual environment, monitored by PM2:
  ```bash
  pm2 start "python -m uvicorn app.main:app --port 8001" --name "resumeproof-ms2"
  ```
- **Docs Portal & Hiring Portal:** Next.js production builds served natively via PM2 on designated ports.

*Cost & Latency Optimization: Hosting microservices and portals within the same AWS VPC enables direct internal connectivity to RDS and Redis without incurring AWS Data Transfer Out charges.*

---

## 9. Run Locally

### Prerequisites
- Node.js 20+ and npm
- Python 3.11+
- Docker & Docker Compose
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/KashishPundir/ResumeProof_RESTAPI_VERSION.git
cd ResumeProof_RESTAPI_VERSION
```

### 2. Start Redis
Start the Redis broker using Docker Compose:
```bash
docker compose up -d
```
Verify Redis is running on port `6379`:
```bash
docker ps
```

### 3. Setup & Run Microservice 1 (API Gateway)
```bash
cd ms1

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your DATABASE_URL, REDIS_URL, JWT_SECRET, etc.

# Push database schema & generate Prisma client
npx prisma db push
npx prisma generate

# Run in development mode
npm run dev
```
The API Gateway starts on `http://localhost:5000` (or configured `MS1_PORT`).

### 4. Setup & Run Microservice 2 (AI Engine)
Open a new terminal:
```bash
cd ms2

# Create and activate virtual environment
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with GROQ_API_KEY, GITHUB_TOKEN, REDIS_URL, DATABASE_URL

# Run the worker service
uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```

### 5. Run the Portals
```bash
# In docs-portal directory:
cd docs-portal
npm install
npm run dev

# In hiring-portal directory:
cd hiring-portal
npm install
npm run dev
```

---

## 10. Docker Deployment

### Docker Compose
ResumeProof includes a `docker-compose.yml` file for orchestrating supporting infrastructure:

```yaml
services:
  redis:
    image: redis:7
    container_name: resumeproof-redis
    ports:
      - "6379:6379"
    restart: unless-stopped
```

### Start Services
```bash
docker compose up -d
```

### Verified Service Ports
| Service | Container Name | Port | Description |
|---|---|---|---|
| **Redis Broker** | `resumeproof-redis` | `6379` | BullMQ message broker |
| **API Gateway** | `fraud-api` / `ms1` | `8000` / `5000` | REST API layer |
| **Web UI** | `fraud-ui` / portals | `8501` / `3000` | Frontend dashboard |

---

## 11. Kubernetes Configuration

Kubernetes manifests are maintained in the `devops/kubernetes/` directory.

### Manifest Hierarchy
```text
devops/kubernetes/
├── namespace.yaml      # fraud-detection namespace
├── api-deployment.yaml # API deployment specification
├── api-service.yaml    # API ClusterIP service
├── ui-deployment.yaml  # UI deployment specification
└── ui-service.yaml     # UI NodePort service (port 30085)
```

### Apply Kubernetes Resources
To deploy the staged manifests to a running Kubernetes cluster:

```bash
# 1. Create the dedicated namespace
kubectl apply -f devops/kubernetes/namespace.yaml

# 2. Deploy API Gateway and internal Service
kubectl apply -f devops/kubernetes/api-deployment.yaml
kubectl apply -f devops/kubernetes/api-service.yaml

# 3. Deploy UI and external NodePort Service
kubectl apply -f devops/kubernetes/ui-deployment.yaml
kubectl apply -f devops/kubernetes/ui-service.yaml
```

### Verify Deployment Status
```bash
kubectl get pods -n fraud-detection
kubectl get svc -n fraud-detection
```

---

## 12. API Reference

### Core Endpoints

| Endpoint | Method | Auth Required | Description |
|---|---|---|---|
| `/health` | `GET` | No | System health check and uptime status |
| `/v1/auth/register` | `POST` | No | Register a new client organization |
| `/v1/auth/login` | `POST` | No | Login and retrieve JWT access token |
| `/v1/keys` | `POST` | Bearer Token | Generate a new API Key for B2B API access |
| `/v1/verify` | `POST` | API Key (`x-api-key`) | Submit candidate resume PDF & GitHub URL for verification |
| `/v1/verify/:jobId` | `GET` | API Key (`x-api-key`) | Poll the verification progress and result |
| `/v1/settings/webhook` | `POST` | Bearer Token | Configure client webhook endpoint and signing secret |

---

### Verification Request Example

**Endpoint:** `POST /v1/verify`  
**Headers:** `x-api-key: rp_live_9a8b7c6d5e4f...`  
**Content-Type:** `multipart/form-data`

| Form Field | Type | Description |
|---|---|---|
| `resume` | File (PDF) | The candidate's resume document |
| `githubUrl` | String | Candidate's public GitHub profile (e.g., `https://github.com/johndoe`) |

#### Immediate Response (`202 Accepted`)
```json
{
  "status": "ACCEPTED",
  "jobId": "job_clx98fgh10001abcde12345",
  "message": "Resume verification queued successfully.",
  "pollUrl": "/v1/verify/job_clx98fgh10001abcde12345"
}
```

---

### Completed Verification Result (Webhook / Poll Payload)

```json
{
  "jobId": "job_clx98fgh10001abcde12345",
  "status": "COMPLETED",
  "candidate": {
    "name": "Alex Mercer",
    "githubUrl": "https://github.com/alexmercer"
  },
  "verification": {
    "confidenceScore": 88,
    "verdict": "STRONG_MATCH",
    "summary": "Candidate displays strong code authorship and verified contributions matching 5 of 6 claimed technologies.",
    "flags": [
      {
        "severity": "WARNING",
        "category": "TIMELINE_MISMATCH",
        "message": "Resume claims 4 years of Go experience, but earliest public Go commit is dated 8 months ago."
      },
      {
        "severity": "INFO",
        "category": "ORIGINALITY_CONFIRMED",
        "message": "Repository 'distributed-indexer' contains 142 personal commits with zero upstream fork attribution."
      }
    ],
    "skillBreakdown": [
      {
        "skill": "TypeScript",
        "claimed": true,
        "verified": true,
        "evidence": "67 commits across 3 active repositories",
        "confidence": 0.94
      },
      {
        "skill": "Go",
        "claimed": true,
        "verified": false,
        "evidence": "Limited activity: 4 commits found within 8-month window",
        "confidence": 0.35
      }
    ]
  },
  "timestamp": "2026-11-27T11:52:00Z"
}
```

---

## 13. Limitations & Future Roadmap

### Current Limitations
- **Public GitHub Reliance:** The system currently audits public GitHub repositories; private repositories require OAuth candidate delegation.
- **API Rate Limits:** High-volume GitHub API indexing requires rotating enterprise GitHub tokens to avoid rate-limiting during large commit tree traversals.
- **DevOps Staging Status:** Terraform and Kubernetes configurations are modularly maintained within the `devops/` folder but are not yet wired into an automated continuous deployment pipeline.

### Future Roadmap
- [ ] Implement candidate OAuth flow to securely audit private contributions without storing source code.
- [ ] Connect GitHub Actions CI/CD to trigger Terraform provisioning and Kubernetes rolling updates automatically on push to `main`.
- [ ] Integrate Prometheus and Grafana dashboards for real-time queue depth and worker latency monitoring.
- [ ] Expand AI analysis to GitLab and Bitbucket profiles.
- [ ] Multi-region cluster deployment with AWS EKS.

---

## 14. Author

**Jai Sharma (sjai5803)**  
GitHub: [@jai050803](https://github.com/jai050803)

---

<p align="center">
  <i>ResumeProof: Deterministic verification for technical hiring. Say goodbye to resume hallucinations and hello to verified code authorship.</i>
</p>

<p align="center">
  ⭐ If you find this project valuable, consider starring the repository!
</p>

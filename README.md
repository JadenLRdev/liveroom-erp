# Liveroom ERP — Enterprise Resource Planning System

**Engineering Collaboration | Modular ERP Architecture | Enterprise Management**

Frontend of the integrated ERP system developed for **Liveroom Technologies** by **Group 22 (Aether Vision)**, Faculty of Information Technology, University of Moratuwa, as part of the IN2901 Software Engineering Project.

Liveroom ERP is designed to streamline enterprise operations through interconnected business modules, providing a centralized platform for financial management, customer relationships, project tracking, inventory management, administration, reporting and analytics.

---

## Our Project — Liveroom ERP

Liveroom ERP consists of five connected business modules, featuring approximately **40 frontend screens**, implemented based on the approved Figma designs.

The current frontend uses mock data for demonstration and UI development purposes, located in `src/lib/mock/`.

| Module | Responsibility | Owner | Status |
|---|---|---|---|
| Finance & Accounting | Invoices, expenses, payments and financial operations | GIU Methmina | Frontend Completed |
| CRM (Clients & Sales) | Client management, contacts, leads and sales opportunities | HPNN Jayasinghe | Frontend Development |
| Project & Resource Management | Project tracking, task management and resource allocation | KASM Nanayakkara | Frontend Development |
| Inventory & Asset Management | Inventory tracking, asset management and suppliers | RCK Kankanamge | Frontend Development |
| Admin, Reporting & Analytics | Administration, user management, analytics and business insights | HGDK Wijesiri | Frontend Development |

---

## Technology Stack

- **Frontend Framework:** Next.js 15 (App Router)
- **UI Library:** React 19
- **Programming Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **Charts & Visualization:** Recharts
- **Icons:** Lucide React
- **Database (Planned Integration):** PostgreSQL (Neon)
- **ORM (Planned Integration):** Drizzle ORM
- **Version Control:** Git & GitHub
- **Design Reference:** Figma

---

## System Architecture

Liveroom ERP follows a modular application architecture in which each business module maintains its own features, components and business logic while sharing common application infrastructure.

### Core Modules

1. **Finance & Accounting** — Financial operations, invoices, expenses and payment tracking.
2. **CRM & Sales** — Customer relationships, client information and sales pipeline management.
3. **Project & Resource Management** — Project planning, task tracking and resource allocation.
4. **Inventory & Asset Management** — Inventory records, asset tracking and supplier management.
5. **Admin, Reporting & Analytics** — User administration, system management, reports and analytics.

### Database Architecture

The planned database layer uses PostgreSQL hosted on Neon, with Drizzle ORM for TypeScript-based schema definitions and database migrations.

Database schemas are organized by module, with shared entities and relationships coordinated centrally.

---

## Getting Started

### Prerequisites

- Node.js 24 LTS (see `.nvmrc`)
- npm
- Git

### Installation

Clone the repository:

```bash
git clone <YOUR_REPOSITORY_URL>
```

Navigate to the project directory:

```bash
cd liveroom-erp
```

Install dependencies:

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

### Type Checking

```bash
npm run typecheck
```

### Production Build

```bash
npm run build
```

---

## Project Structure

```text
liveroom-erp/
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   ├── finance/
│   │   ├── crm/
│   │   ├── projects/
│   │   ├── inventory/
│   │   └── admin/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── shared/
│   │
│   └── lib/
│       ├── mock/
│       └── utils/
│
├── docs/
│   └── README.md
│
├── public/
├── package.json
├── .nvmrc
└── README.md
```

---

## Engineering Standards

- **GitHub Flow:** Feature-based branching and Pull Request reviews.
- **Branch Naming:** `feat/*`, `fix/*`, `docs/*`, `refactor/*`.
- **Code Quality:** TypeScript, ESLint and consistent coding conventions.
- **Component Reusability:** Shared UI components and common application layouts.
- **Responsive Design:** Interfaces optimized for desktop, tablet and mobile devices.
- **Database Management:** Centrally coordinated schemas and version-controlled migrations.
- **Security:** Environment-based configuration and protected credentials.
- **Collaboration:** Module-based development and coordinated integration.
- **Documentation:** Maintain technical documentation and meaningful commit messages.

---

## Team Collaboration

**Group 22 — Aether Vision**

Faculty of Information Technology  
University of Moratuwa  
IN2901 — Software Engineering Project

| Team Member | Registration Number | Module |
|---|---|---|
| GIU Methmina | 244126M | Finance & Accounting |
| HPNN Jayasinghe | 244086M | CRM (Clients & Sales) |
| KASM Nanayakkara | 244136T | Project & Resource Management |
| RCK Kankanamge | 244100E | Inventory & Asset Management |
| HGDK Wijesiri | 244229G | Admin, Reporting & Analytics |

### Development Workflow

- Each team member is responsible for their assigned business module.
- Shared components and application layouts are maintained collaboratively.
- Development changes are managed through feature branches.
- Pull Requests are reviewed before integration.
- Database structures and migrations are coordinated centrally.

### Team Documentation

For detailed setup instructions, Git workflow, code explanations and step-by-step module development guidance, refer to:

**[docs/README.md](docs/README.md)**

---

## Project Goals

- Centralize enterprise business operations.
- Improve financial and customer management.
- Streamline project and resource management.
- Improve inventory and asset tracking.
- Support data-driven business decisions through analytics.
- Provide a scalable foundation for future backend and database integration.
- Explore AI-assisted financial summaries, trends and business insights.

---

**Liveroom ERP — One Platform. Connected Business Operations.**

Developed by Group 22 (Aether Vision)  
Faculty of Information Technology  
University of Moratuwa
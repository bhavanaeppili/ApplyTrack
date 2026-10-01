# ApplyTrack 🎓💼
> **Personal Internship & Job Application Tracker for College Students**

ApplyTrack is a clean, modern, responsive web application designed to help college students stay organized throughout internship and new-grad job hunt seasons.

---

## 🚀 Live Local Development
The development server is running at:
```
http://127.0.0.1:5173/
```

To run the application manually at any time:
```powershell
npm run dev
```

To build for production:
```powershell
npm run build
```

---

## 🌟 Key Features

### 1. 📊 Interactive Dashboard
- **Metric Highlights**: Real-time counters for Total Applications, Active Pipeline (In Progress), Scheduled Interviews, Offers/Selected, and Rejections.
- **Pipeline Funnel**: Visual distribution across stages (`Applied` → `Assessment` → `Interview` → `Selected` → `Rejected`).
- **Upcoming Deadlines**: Prioritized timeline with smart urgency badges (*"Due Today"*, *"Due Tomorrow"*, *"In 3 days"*, or *"Overdue"*).
- **Recent Applications**: Fast snapshot of latest submissions with one-click detail views.

### 2. 📋 Applications Management
- **View Switching**: Toggle between a dense **Table View** (ideal for laptop/desktop) and a modern **Card Grid** (ideal for mobile and tablet).
- **Instant Search**: Filter across company name, role title, location, and notes.
- **Status Filter Tabs**: Filter with single clicks and live counts per status category.
- **Sorting**: Sort by Application Date, Deadline, Company Name, Role, or Status (Ascending & Descending).

### 3. ✍️ Add & Edit Applications
- Intuitive modal form with validation on required fields (Company, Role, Application Date, Status).
- Optional student-friendly fields: Next Deadline / Interview Date, Job Posting Link, Work Location, and Hourly Pay / Salary.
- Notes field for tracking recruiter contacts, OA questions, and interview preparation.

### 4. 🗑️ Safe Deletion & Dialogs
- Custom confirmation modal prevents accidental deletions.
- Reversible sample data reset to quickly explore or reload realistic starter items.

### 5. 💾 Data Persistence & Portability
- **Automatic `localStorage` Sync**: Changes persist across page reloads.
- **Pre-loaded Realistic Sample Data**: Includes top student internship opportunities (Google, Stripe, Figma, Microsoft, Palantir, Amazon).
- **JSON Export / Backup**: Download all your applications in one click to keep an offline copy.

### 6. 🌓 Responsive & Themed UI
- Desktop sidebar navigation and mobile-first responsive bottom navigation bar.
- Light and Dark mode toggle with persistent preference.
- Designed with Tailwind CSS and Lucide icons.

---

## 📁 Project Architecture

```
studentproductivityapp/
├── public/
├── src/
│   ├── types/
│   │   └── application.ts         # TypeScript data models and interfaces
│   ├── data/
│   │   └── sampleApplications.ts  # Realistic starter dataset for students
│   ├── utils/
│   │   ├── dateUtils.ts           # Date formatting and urgency calculations
│   │   └── storage.ts             # localStorage synchronization and JSON export
│   ├── context/
│   │   └── ThemeContext.tsx       # Light/Dark mode state and toggle
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx        # Desktop sidebar navigation
│   │   │   └── Navbar.tsx         # Mobile top bar and bottom tab navigation
│   │   ├── dashboard/
│   │   │   ├── StatCard.tsx       # Metric counter cards
│   │   │   ├── StatusDistribution.tsx # Pipeline funnel meter and breakdown
│   │   │   ├── UpcomingDeadlines.tsx  # Urgency deadline widget
│   │   │   └── RecentApplications.tsx # Snapshot of recent roles
│   │   ├── applications/
│   │   │   ├── ApplicationCard.tsx    # Card layout item
│   │   │   ├── ApplicationsTable.tsx  # Responsive table layout
│   │   │   ├── ApplicationFilters.tsx # Search, filter tabs, and sort toolbar
│   │   │   ├── ApplicationDetailModal.tsx # Full application detail inspector
│   │   │   └── StatusBadge.tsx        # Distinct color status pills
│   │   ├── forms/
│   │   │   └── ApplicationFormModal.tsx # Add / Edit application form
│   │   └── common/
│   │       ├── ConfirmDialog.tsx  # Reusable confirmation dialog
│   │       └── Toast.tsx          # Non-intrusive action feedback toasts
│   ├── App.tsx                    # Top-level state and orchestrator
│   ├── main.tsx                   # Entry point
│   └── index.css                  # Tailwind styles and custom scrollbars
├── index.html
├── tailwind.config.js
├── vite.config.ts
└── package.json
```

---

## 🛠️ Extending This Project Later
This project was built cleanly and modularly so you can easily add:
- **Authentication**: Connect Firebase, Supabase, or Auth0 to support multi-user accounts.
- **Backend Database**: Replace `storage.ts` functions with REST or GraphQL API calls to PostgreSQL or MongoDB.
- **Email / Calendar Reminders**: Integrate Google Calendar API to automatically create calendar events for deadlines and interview rounds.
- **Resume Version Tracking**: Attach specific resume file names or links to each application.

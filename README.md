# Getra - Transport Management System

This is a comprehensive transport management application built with Next.js, designed to streamline the process of requesting, managing, and fulfilling transportation needs. The application, named Getra, provides a user-friendly interface for requesters, a powerful administrative panel for managers, and a dedicated dashboard for drivers.

## ✨ Key Features

*   **Comprehensive Request Form**: An intuitive form for submitting transport requests, featuring:
    *   Automatic address lookup via ZIP code (CEP) for origin, destination, and stops.
    *   Dynamic fields for adding multiple stops to a route.
    *   PDF generation of the submitted request for documentation.
*   **Administrative Dashboard**: A central hub for administrators to:
    *   View, filter, and manage all transport requests, with visual banners for "Urgent" and "Future" requests.
    *   Assign available drivers to pending requests.
    *   Manage drivers, including adding new drivers with photos and updating their status (Available, On-Leave, etc.).
    *   Manage the vehicle fleet, with photo uploads and status monitoring (Available, In Use, In Maintenance).
    *   Quickly view fleet and request statistics via summary cards.
    *   Export request and trip history data to Excel (XLSX).
*   **Driver Portal**: A personalized dashboard for drivers to:
    *   Log in and view their assigned routes and schedules.
    *   Manage the status of their current jobs (e.g., start, finish).
    *   Upon finishing a job, automatically open a Google Form for trip feedback.
*   **Real-time Updates**: The system uses a context-based approach with Firebase to ensure data is synchronized across the application, providing real-time updates for request statuses, driver availability, and more.
*   **Public Status Check**: Anyone with a protocol number can check the status of their transport request.
*   **Modern, Responsive UI**: Built with shadcn/ui and Tailwind CSS, the interface is clean, modern, and fully responsive, offering a seamless experience on both desktop and mobile devices. Includes a dark/light mode theme toggle.

## 🚀 Tech Stack

*   **Framework**: [Next.js](https://nextjs.org/) (with App Router)
*   **Language**: [TypeScript](https://www.typescriptlang.org/)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
*   **Database & Auth**: [Firebase](https://firebase.google.com/) (Firestore, Authentication, Storage)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **Form Management**: [React Hook Form](https://react-hook-form.com/)
*   **Schema Validation**: [Zod](https://zod.dev/)

## 🏁 Getting Started

To get the application up and running on your local machine, follow these steps.

### Prerequisites

Make sure you have Node.js and npm (or yarn) installed.

### Installation

1.  Clone the repository:
    ```bash
    git clone <your-repo-url>
    ```
2.  Navigate to the project directory:
    ```bash
    cd <project-directory>
    ```
3.  Install the dependencies:
    ```bash
    npm install
    ```

### Running the Development Server

Once the dependencies are installed, you can start the development server:

```bash
npm run dev
```

This will run the app in development mode. Open [http://localhost:9002](http://localhost:9002) to view it in your browser. The page will reload when you make edits.

# Getra - Transport Management System

This is a comprehensive transport management application built with Next.js, designed to streamline the process of requesting, managing, and fulfilling transportation needs. The application, named Getra, provides a user-friendly interface for requesters, a powerful administrative panel for managers, and a dedicated dashboard for drivers.

## ✨ Key Features

*   **AI-Powered Request Form**: A smart form for submitting transport requests. Users can describe their needs in natural language, and our Genkit-powered AI assistant will pre-fill the form fields, saving time and reducing errors.
*   **Administrative Dashboard**: A central hub for administrators to:
    *   View, filter, and manage all transport requests.
    *   Assign available drivers to pending requests.
    *   Add, view, and manage the list of drivers and their status (Available, On-Demand, On-Leave, etc.).
    *   Monitor the real-time status of all vehicles in the fleet.
*   **Driver Portal**: A personalized dashboard for drivers to:
    *   Log in and view their assigned routes and schedules.
    *   Manage the status of their current jobs (e.g., start, finish).
*   **Real-time Updates**: The system uses a context-based approach to ensure data is synchronized across the application, providing real-time updates for request statuses, driver availability, and more.
*   **Modern, Responsive UI**: Built with shadcn/ui and Tailwind CSS, the interface is clean, modern, and fully responsive, offering a seamless experience on both desktop and mobile devices. Includes a dark/light mode theme toggle.

## 🚀 Tech Stack

*   **Framework**: [Next.js](https://nextjs.org/) (with App Router)
*   **Language**: [TypeScript](https://www.typescriptlang.org/)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
*   **Generative AI**: [Genkit](https://firebase.google.com/docs/genkit)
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

To start the Genkit development service for the AI features, run:

```bash
npm run genkit:dev
```

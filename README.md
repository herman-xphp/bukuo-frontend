# Bukuo Frontend

![SvelteKit](https://img.shields.io/badge/SvelteKit-FF3E00?style=for-the-badge&logo=svelte&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

A modern, responsive frontend for the **Bukuo** financial accounting platform. Built with **SvelteKit**, **TailwindCSS**, and **Shadcn-Svelte**, designed to provide a premium user experience for MSMEs.

## 🚀 Features

- **Authentication**: Secure Login & Register with JWT handling and Zod validation.
- **Dashboard**: Real-time overview of financial stats.
- **Chart of Accounts**: Manage account hierarchies with ease.
- **Journal Entries**: Create multi-line journals with auto-balancing validation.
- **Financial Reports**: Dynamic viewing of Trial Balance, Income Statement, Balance Sheet, and Cash Flow.
- **Responsive Design**: Optimized for desktop and mobile devices.

## 🛠️ Tech Stack

- **Framework**: [SvelteKit](https://kit.svelte.dev/) (Full-stack capabilities)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Type safety)
- **Styling**: [TailwindCSS v4](https://tailwindcss.com/) (Utility-first CSS)
- **UI Components**: Custom Shadcn-style components (Headless + Tailwind)
- **Icons**: [Lucide Svelte](https://lucide.dev/guide/packages/lucide-svelte)
- **Validation**: [Zod](https://zod.dev/)
- **State Management**: Svelte Stores (`writable`)

## 📋 Prerequisites

Ensure you have the following installed:

- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Bukuo Backend**: Running on `http://localhost:8080` (default)

## 🛳️ Docker Deployment

You can run the frontend along with the backend using the `docker-compose.yml` located in the backend repository:

```bash
docker-compose up --build
```

## 📦 Installation

1.  **Clone the repository**

    ```bash
    git clone https://github.com/yourusername/bukuo-frontend.git
    cd bukuo-frontend
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

## 💻 Usage

### Development Server

Start the development server with hot-reload:

```bash
npm run dev
```

Access the app at `http://localhost:5173`.

### Production Build

Build the application for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

### Type Checking

Run TypeScript validation:

```bash
npm run check
```

## 📂 Project Structure

```
src/
├── lib/
│   ├── api.ts           # Axios/Fetch wrapper with JWT handling
│   ├── utils.ts         # Utility functions (cn, etc.)
│   ├── stores/          # Svelte stores (auth.ts, etc.)
│   └── components/
│       ├── ui/          # Reusable UI components (Button, Card, Input...)
│       ├── Sidebar.svelte
│       └── Header.svelte
├── routes/
│   ├── (auth)/          # Public routes (Login, Register)
│   ├── (app)/           # Protected routes (Dashboard, Journals, etc.)
│   └── +layout.svelte   # Root layout
└── app.css              # Global styles & Tailwind directives
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1.  Fork the repository.
2.  Create a new branch (`git checkout -b feature/amazing-feature`).
3.  Commit your changes (`git commit -m 'Add amazing feature'`).
4.  Push to the branch (`git push origin feature/amazing-feature`).
5.  Open a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

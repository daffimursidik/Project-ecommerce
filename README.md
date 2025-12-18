# Ecommerce (Vite + React + Fake Store API)

This project is a demo e-commerce admin using the Fake Store API (https://fakestoreapi.com).

Included features
- Login/logout (POST /auth/login)
- Protected routes
- CRUD for Products (/products)
- Product detail and add-to-cart using /carts
- CRUD for Users and Carts (list/create/delete)

Run locally
1. Install dependencies
```powershell
npm install
```
2. Run the dev server
```powershell
npm run dev
```

Notes
- Some endpoints in the Fake Store API are mocked and their state may be ephemeral or not persist across requests.
- The app is built to demonstrate how to call the Fake Store API (https://fakestoreapi.com).

Happy hacking! 🎉
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

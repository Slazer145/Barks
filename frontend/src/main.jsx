import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import ProfilePage from "./components/profile.jsx";
import RegistrationPage from "./components/register.jsx";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import HomePage from "./components/homepage.jsx";

const appRouter = createBrowserRouter([
  {
    path: "/login",
    element: (
      <StrictMode>
        <App />
      </StrictMode>
    ),
  },
  { path: "/register", element: <RegistrationPage /> },
  { path: "/", element: <HomePage /> },
  { path: "/profile/:username", element: <ProfilePage /> },
]);

createRoot(document.getElementById("root")).render(
  <RouterProvider router={appRouter} />,
);

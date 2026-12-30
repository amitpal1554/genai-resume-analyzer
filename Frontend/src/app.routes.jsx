import { createBrowserRouter, Outlet } from "react-router-dom";
import Login from "./features/auth/page/Login";
import Register from "./features/auth/page/Register";
import { ForgotPassword, ResetPassword } from "./features/auth/page/PasswordRecovery";
import Protected from "./features/auth/components/protected";
import Dashboard from "./features/dashboard/pages/Dashboard";
import LandingHome from "./features/home/pages/Home";
import InterviewHome from "./features/interview/pages/Home";
import { LegacyReportRedirect } from "./features/interview/pages/InterviewReportLayout";

export const router = createBrowserRouter([
    {
        element: <LandingHome />,
        children: [
            { index: true, element: <Login /> },
            { path: "/login", element: <Login /> },
            { path: "/register", element: <Register /> },
            { path: "/forgot-password", element: <ForgotPassword /> },
            { path: "/reset-password", element: <ResetPassword /> },
        ],
    },
    {
        path: "/dashboard",
        element: (
            <Protected>
                <Dashboard />
            </Protected>
        ),
    },
    {
        path: "/interview",
        element: (
            <Protected>
                <Outlet />
            </Protected>
        ),
        children: [
            { index: true, element: <InterviewHome /> },
            { path: ":interviewId", element: <LegacyReportRedirect /> },
            { path: ":interviewId/practice", element: <LegacyReportRedirect practice /> },
        ],
    },
]);

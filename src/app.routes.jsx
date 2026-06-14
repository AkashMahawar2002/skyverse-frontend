import { createBrowserRouter } from "react-router";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import Protected from "./features/auth/components/Protected";
import Home from "./features/interview/pages/Home";
import Interview from "./features/interview/pages/Interview";
import MockInterviewHome from "./features/mock-interview/pages/MockInterviewHome";
import MockInterviewSession from "./features/mock-interview/pages/MockInterviewSession";
import ProfilePage from "./features/profile/pages/ProfilePage";


export const router = createBrowserRouter([
    {
        path: "/login",
        element: <Login />
    },
    {
        path: "/register",
        element: <Register />
    },
    {
        path: "/",
        element: <Protected><Home /></Protected>
    },
    {
        path: "/interview/:interviewId",
        element: <Protected><Interview /></Protected>
    },
    {
        path: "/mock-interview",
        element: <Protected><MockInterviewHome /></Protected>
    },
    {
        path: "/mock-interview/session/:sessionId",
        element: <Protected><MockInterviewSession /></Protected>
    },
    {
        path: "/profile",
        element: <Protected><ProfilePage /></Protected>
    }
])
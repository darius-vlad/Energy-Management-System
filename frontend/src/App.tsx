import {BrowserRouter, Route, Routes} from "react-router-dom";
import './App.css'
import Signup from "./pages/Signup-Page/SignupPage.tsx";
import Login from "./pages/Login-Page/Login.tsx"
import UserDashboard from "./pages/UserDasboard-page/UserDashboard.tsx";
import Navbar from "./components/Navbar/Navbar.tsx";
import AdminUserView from "./pages/Admin-UserView/AdminUserView.tsx";
import AdminCreateUser from "./pages/Admin-CreateUser/AdminCreateUser.tsx";
import AdminEditUser from "./pages/Admin-EditUser/AdminEditUser.tsx";
import AdminCreateDevice from "./pages/Admin-CreateDevice/AdminCreateDevice.tsx";
import AdminEditDevice from "./pages/Admin-EditDevice/AdminEditDevice.tsx";
import AdminDeviceView from "./pages/Admin-DeviceView/AdminDeviceView.tsx";
import AdminDashboard from "./pages/Admin-Dashboard/AdminDashboard.tsx";
import {useMyDevices} from "./hooks/useMyDevices.ts";
import GlobalAlertListener from "./components/GlobalAlertsListener/GlobalAlertListener.tsx";
import ChatPage from "./pages/ChatBot-Page/ChatPage.tsx";
import AdminChatPage from "./pages/Admin-ChatPage/AdminChatPage.tsx";

function App() {


    const {devices} = useMyDevices();


    const userDeviceIds = devices ? devices.map(d => d.id) : [];


    return (
        <BrowserRouter>
            <GlobalAlertListener deviceIds={userDeviceIds}/>
            <Navbar></Navbar>
            <Routes>
                <Route path="/signup" element={<Signup></Signup>}></Route>
                <Route path="/login" element={<Login></Login>}></Route>
                <Route path="/user/dashboard" element={<UserDashboard></UserDashboard>}></Route>
                <Route path="/admin/dashboard" element={<AdminDashboard></AdminDashboard>}></Route>
                <Route path="/admin/users" element={<AdminUserView></AdminUserView>}></Route>
                <Route path="/admin/users/create" element={<AdminCreateUser/>}></Route>
                <Route path="/admin/users/edit/:userId" element={<AdminEditUser/>}></Route>
                <Route path="/admin/devices" element={<AdminDeviceView/>}></Route>
                <Route path="/admin/devices/create" element={<AdminCreateDevice/>}></Route>
                <Route path="/admin/devices/edit/:deviceId" element={<AdminEditDevice/>}></Route>
                <Route path="/support" element={<ChatPage/>}></Route>
                <Route path="/admin/chat" element={<AdminChatPage/>}></Route>
            </Routes>
        </BrowserRouter>
    )
}

export default App

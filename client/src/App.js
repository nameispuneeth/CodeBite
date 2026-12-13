import { Routes, Route } from 'react-router-dom';
import "./input.css"
import Home from './Components/Home';
import PlayGround from './Components/Main';
import MarkdownEditor from './Components/MarkdownEditor';
import HtmlEditor from './Components/HtmlEditor';
import Register from './Components/Auth/Register';
import Login from './Components/Auth/Login';
import UserHome from './Components/UserHomePage/UserHome';
import OTPVerif from './Components/Auth/OTPVerif';
import { GoogleOAuthProvider } from '@react-oauth/google';

function App() {
  return (
    <>
    <GoogleOAuthProvider clientId={process.env.REACT_APP_API_KEY_GOOGLE_CLIENT_ID}>    
      <Routes>
      <Route path="/" element={<Home/>}></Route>
      <Route path="/code-editor" element={<PlayGround/>}></Route>
      <Route path="/md-editor" element={<MarkdownEditor/>}></Route>
      <Route path="/html-editor" element={<HtmlEditor/>}></Route>
      <Route path="/login" element={<Login/>}></Route>
      <Route path="/register" element={<Register/>}></Route>
      <Route path="/userhome" element={<UserHome/>}></Route>
      <Route path="/verify-otp" element={<OTPVerif/>}></Route>
    </Routes>
    </GoogleOAuthProvider>

    </>
  );
}

export default App;

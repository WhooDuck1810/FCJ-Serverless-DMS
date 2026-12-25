import { useRef, useState, useEffect } from "react";
import "./App.css";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Menu from "./component/Menu/Menu";
import Start from "./component/Home/Start";
import Home from "./component/Home/Home";
import Login from "./component/Authen/Login";
import Logout from "./component/Authen/Logout";
import Register from "./component/Authen/Register";
import Upload from "./component/Home/Upload";
import MyProfile from "./component/Profile/MyProfile";
import UpdateProfile from "./component/Profile/UpdateProfile";
import Document from "./component/Document/Document";
import DocumentDetail from "./component/Document/DocumentDetail";
import { getSignedInUser } from "./common/user";

import { Amplify } from "aws-amplify";
// Written by "npx ampx sandbox" or by the Amplify build, see README.md
import outputs from "./amplify_outputs.json";

Amplify.configure(outputs);

function App() {
  // Get element menu-toggle and col-menu
  const menu_toggle = useRef(null);
  const col_menu = useRef(null);
  // to check close or open menu
  const [isCheckMenuItem, setIsCheckMenuItem] = useState(false);

  const [genInfor, setGenInfor] = useState({
    size: 0,
    amount: 0
  });
  const [currentUser, setCurrentUser] = useState();
  const [checkAuthen, setCheckAuthen] = useState(false);
  // True until we know if somebody is signed in, so that no wrong page shows up
  const [isLoading, setIsLoading] = useState(true);

  // Check if user logged or not
  useEffect(() => {
    getSignedInUser()
      .then((user) => {
        if (user) {
          setCurrentUser(user);
          setCheckAuthen(true);
        }
      })
      .catch(() => {}) // a session that cannot be renewed counts as signed out
      .finally(() => setIsLoading(false));
  }, []);

  // Responsive
  // Remove active class to close menu after select
  useEffect(() => {
    if (isCheckMenuItem) {
      menu_toggle.current.classList.remove("is-active");
      col_menu.current.classList.remove("is-active");
      setIsCheckMenuItem(false);
    }
  }, [isCheckMenuItem]);

  // Open menu when click hamb
  function openMenu(e) {
    menu_toggle.current.classList.toggle("is-active");
    col_menu.current.classList.toggle("is-active");
  }

  if (isLoading) {
    return <div className="App"></div>;
  }

  return (
    <div className="App">
      {!checkAuthen && (
        <Router>
          <Routes>
            <Route exact path="/" element={<Start />}></Route>
            <Route exact path="/signin" element={<Login setCheckAuthen={setCheckAuthen} setCurrentUser={setCurrentUser}/>}
            ></Route>
            <Route exact path="/signup" element={<Register />}></Route>
            <Route path="*" element={<Navigate to="/" replace />}></Route>
          </Routes>
        </Router>
      )}
      {checkAuthen && (
        <Router>
          <div
            className="menu-toggle"
            ref={menu_toggle}
            onClick={(e) => openMenu()}
          >
            <div className="hamburger">
              <span></span>
            </div>
          </div>
          <div className="col-menu" ref={col_menu}>
            <Menu setIsCheckMenuItem={setIsCheckMenuItem}/>
          </div>
          <div className="col-content">
            <Routes>
              <Route exact path="/"         element={<Home user={currentUser} setGenInfor={setGenInfor} genInfor={genInfor}/>}></Route>
              <Route exact path="/upload"   element={<Upload />}></Route>
              <Route exact path="/profile"  element={<MyProfile user={currentUser} genInfor={genInfor} setGenInfor={setGenInfor}/>}></Route>
              <Route exact path="/logout"   element={<Logout setCheckAuthen={setCheckAuthen} setGenInfor={setGenInfor}/>}></Route>
              <Route exact path="/profile/update" element={<UpdateProfile user={currentUser}/>}></Route>
              <Route exact path="/document" element={<Document setGenInfor={setGenInfor}/>}></Route>
              <Route
                exact
                path="/document/detail/:id"
                element={<DocumentDetail username={currentUser.username}/>}
              ></Route>
              <Route path="*" element={<Navigate to="/" replace />}></Route>
            </Routes>
          </div>
        </Router>
      )}
    </div>
  );
}

export default App;

import { useContext, useEffect, useState } from "react";
import "./App.scss";
import AppHeader from "./components/AppHeader/AppHeader";
import AppSidebar from "./components/AppSidebar/AppSidebar";
import FilmoviGrid from "./components/FilmoviGrid/FilmoviGrid";
import KorisniciGrid from "./components/KorisniciGrid/KorisniciGrid";
import { Routes, Route, useNavigate } from "react-router";
import AddEditMovie from "./components/AddEditMovie/AddEditMovie";
import AddEditUser from "./components/AddEditUser/AddEditUser";
import Login from "./components/Login/Login";
import { CurrentUserContext } from "./components/common";

function getDisplayPage() {
  switch (document.URL) {
    case "http://localhost:5173/filmovi":
      return <FilmoviGrid></FilmoviGrid>;
      break;
  }
}

function App(props) {
  const currentUser = useContext(CurrentUserContext);

  const [redirect, setRedirect] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      setRedirect('/login');
    }

    else {
      switch (window.location.href) {
        case 'http://localhost:5173/':
          setRedirect('/filmovi');
          break;
        case 'http://localhost:5173/login':
          setRedirect('/');
          break;
      }
    }
  
    if (redirect) {
      navigate(redirect);
    }
  }, [redirect, navigate]);

  return (
    <div className="app-wrapper">
      <div className="app-header-wrapper">
        <AppHeader></AppHeader>
      </div>

      <div className="app-content-wrapper">
        <div className="app-sidebar-wrapper">
          <AppSidebar></AppSidebar>
        </div>

        <div className="app-content">
          <Routes>
            <Route exact path="/login" element={<Login></Login>}/>
            <Route exact path="/filmovi" element={<FilmoviGrid></FilmoviGrid>}/>
            <Route exact path="/filmovi/add" element={<AddEditMovie></AddEditMovie>}/>
            <Route exact path="/filmovi/edit/:id" element={<AddEditMovie></AddEditMovie>}/>
            <Route exact path="/korisnici" element={<KorisniciGrid></KorisniciGrid>}/>
            <Route exact path="/korisnici/add" element={<AddEditUser></AddEditUser>}/>
            <Route exact path="/korisnici/edit/:id" element={<AddEditUser></AddEditUser>}/>
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default App;

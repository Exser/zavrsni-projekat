import { useEffect, useState } from "react";
import "./App.scss";
import AppHeader from "./components/AppHeader/AppHeader";
import AppSidebar from "./components/AppSidebar/AppSidebar";
import FilmoviGrid from "./components/FilmoviGrid/FilmoviGrid";
import KorisniciGrid from "./components/KorisniciGrid/KorisniciGrid";
import { Routes, Route, useNavigate } from "react-router";
import AddEditMovie from "./components/AddEditMovie/AddEditMovie";
import AddEditUser from "./components/AddEditUser/AddEditUser";

function getDisplayPage() {
  switch (document.URL) {
    case "http://localhost:5173/filmovi":
      return <FilmoviGrid></FilmoviGrid>;
      break;
  }
}

function App(props) {
  const [redirect, setRedirect] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (window.location.href == 'http://localhost:5173/') {
      setRedirect('/filmovi');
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

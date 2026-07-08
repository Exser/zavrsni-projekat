import "./AppSidebar.scss";
import { CurrentUserContext } from "../common";
import { useContext, useState } from "react";

function AppSidebar() {
  const currentUser = useContext(CurrentUserContext);

  return (
    <div className="app-sidebar">
      <div className="app-sidebar__page-list">
        <div className="app-sidebar__page-list-item">
          <a href="http://localhost:5173/filmovi" className="app-sidebar__page-list-item--link">
            Filmovi
          </a>
        </div>

        <div className="app-sidebar__page-list-item" hidden={currentUser?.role != "ADMIN"}>
          <a href="http://localhost:5173/korisnici" className="app-sidebar__page-list-item--link">
            Korisnici
          </a>
        </div>
      </div>
    </div>
  );
}

export default AppSidebar;

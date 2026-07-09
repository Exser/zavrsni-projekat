import './AppHeader.scss';
import { getText, logout, CurrentUserContext } from '../common.js';
import { useContext, useEffect, useState } from 'react';

function AppHeader() {
  const currentUser = useContext(CurrentUserContext);

  const [userAvatar, setUserAvatar] = useState(null);
  const [displayDate, setDisplayDate] = useState(null);

  useEffect(() => {
    if (currentUser) {
      document.addEventListener('click', () => {closeUserMenu(event);}); // Koristi se za zatvaranje menija kad korisnik klikne van njega
      setDisplayDate(new Date(currentUser.joinDate));

      getText(`http://localhost:3000/api/korisnici/avatar/${currentUser?.id}`).then(avatar => {
        setUserAvatar(avatar);
      });
    }
    
  }, []);

  const [userMenuVisible, setUserMenu] = useState(false);

  function openUserMenu(event) {
    if (document.querySelector('.app-header__user-menu').hidden == true) {
      setUserMenu(true);
    }
  }

  function closeUserMenu(event) {
    const userMenuElement = document.querySelector('.app-header__user-menu');
    const userIconElement = document.querySelector('.app-header__user-icon-wrapper');

    if (!userIconElement.contains(event.target)) {
      if (!userMenuElement.contains(event.target) && !userMenuElement.hidden) {
        setUserMenu(false);
      }
    }
  }

  return (
    <div className="app-header">
      <div className="app-header__logo-wrapper">
        <a href="http://localhost:5173">
          <img src="/src/assets/rk-logo.png" alt="Retrokultura logo" className="app-header__logo" />
        </a>
      </div>

      <div className="app-header__user-wrapper" style={ {visibility: currentUser ? 'visible' : 'hidden'} }>
        <div className="app-header__user-icon-wrapper" onClick={event => openUserMenu(event)}>
          <img className="app-header__user-icon" src={userAvatar ? "data:image/png;base64," + userAvatar : null} alt="Current user's icon"/>
        </div>

        <div className="app-header__user-menu" hidden={!userMenuVisible}>
          <div className="app-header__user-menu-info">
            <div className="app-header__user-menu-info--username">
              <div className="info-label">Username:</div> {currentUser?.username}
            </div>

            <div className="app-header__user-menu-info--role">
              <div className="info-label">Role:</div> {currentUser?.role == 'ADMIN' ? 'Admin' : 'User'}
            </div>

            <div className="app-header__user-menu-info--date">
              <div className="info-label">Date joined:</div> {displayDate?.getDate().toLocaleString('en-US', {minimumIntegerDigits: 2}) + '/' + displayDate?.getMonth().toLocaleString('en-US', {minimumIntegerDigits: 2}) + '/' + displayDate?.getFullYear()}
            </div>
          </div>

          <div className="app-header__user-menu-logout">
            <button onClick={() => logout()}>Log out</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AppHeader;
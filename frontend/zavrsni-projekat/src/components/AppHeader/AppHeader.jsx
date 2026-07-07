import './AppHeader.scss';
import { CurrentUserContext, UserAvatarContext, logout } from '../common.js';
import { useContext, useState } from 'react';

function AppHeader() {
  const currentUser = useContext(CurrentUserContext);
  const userAvatar = useContext(UserAvatarContext);

  const displayDate = new Date(currentUser.joinDate);

  const [userMenuVisible, setUserMenu] = useState(false);

  return (
    <div className="app-header">
      <div className="app-header__logo-wrapper">
        <img src="/src/assets/rk-logo.png" alt="Retrokultura logo" className="app-header__logo" />
      </div>

      <div className="app-header__user-wrapper">
        <div className="app-header__user-icon-wrapper" onClick={() => setUserMenu(true)}>
          <img className="app-header__user-icon" src={userAvatar ? "data:image/png;base64," + userAvatar : null} alt="Current user's icon"/>
        </div>

        <div className="app-header__user-menu" hidden={!userMenuVisible} onBlur={() => setUserMenu(false)}>
          <div className="app-header__user-menu-info">
            <div className="app-header__user-menu-info--username">
              <div className="info-label">Username:</div> {currentUser?.username}
            </div>

            <div className="app-header__user-menu-info--role">
              <div className="info-label">Role:</div> {currentUser?.role == 'ADMIN' ? 'Admin' : 'User'}
            </div>

            <div className="app-header__user-menu-info--date">
              <div className="info-label">Date joined:</div> {displayDate.getDate().toLocaleString('en-US', {minimumIntegerDigits: 2}) + '/' + displayDate.getMonth().toLocaleString('en-US', {minimumIntegerDigits: 2}) + '/' + displayDate.getFullYear()}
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
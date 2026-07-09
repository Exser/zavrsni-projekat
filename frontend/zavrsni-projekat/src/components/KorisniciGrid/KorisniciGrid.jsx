import { useEffect, useState } from 'react';
import { getJSON, getText } from '../common';
import './KorisniciGrid.scss';
import ViewUser from '../ViewUser/ViewUser';
import { useNavigate } from 'react-router';

function KorisniciGrid() {
  const navigate = useNavigate();

  const [gridData, setGridData] = useState([]);
  const [viewedUser, setViewedUser] = useState(null);
  const [displayUserAvatar, setDisplayUserAvatar] = useState(null);

  function openUser(user, avatar) {
    setDisplayUserAvatar(avatar);
    setViewedUser(user);
  }

  function addUser() {
    navigate('/korisnici/add');
  }

  function getData() {
    getJSON(`http://localhost:3000/api/korisnici`).then(res => {
      const avatarReqs = [];

      for (let userId of res.map(user => user.id)) {
        avatarReqs.push(getText(`http://localhost:3000/api/korisnici/avatar/${userId}`));
      }

      Promise.all(avatarReqs).then(avatars => {
        const result = []

        for (let i = 0; i < res.length; i++) {
          result.push(
            <div className="korisnici-grid__data-item" key={i} onClick={() => openUser(res[i], avatars[i])}>
              <div className="korisnici-grid__data-item--avatar">
                <img src={"data:image/png;base64, " + avatars[i]} alt="Avatar image" />
              </div>

              <div className="korisnici-grid__data-item--username">
                { res[i].username }
              </div>

              <div className="korisnici-grid__data-item--role">
                <p>{ res[i].role == 'ADMIN' ? 'Admin' : 'User' }</p>
              </div>
            </div>
          );
        }

        setGridData(result);
        return;
      });
    });
  }

  function handleWrapperClick(event) {
    const popup = document.querySelector('.korisnici-grid__popup');

    if (!popup.contains(event.target)) {
      event.stopPropagation();
      setViewedUser(null);
    }
  }

  useEffect(() => getData(), []);

  return (
    <div className="korisnici-grid">
      <div className="korisnici-grid__top">
        <div className="korisnici-grid__filters-wrapper">
          <form className="korisnici-grid__filters-form">
            <div className="korisnici-grid__filters-search">
              <input type="text" name="search" id="korisnici-grid-search-input" placeholder="Search"/>
              <i className="fa fa-search"></i>
            </div>
          </form>
        </div>

        <div className="korisnici-grid__add-btn">
          <button onClick={() => addUser()}>
            <i className="fa fa- fa-plus"></i>
            Add
          </button>
        </div>
      </div>
      
      <div className="korisnici-grid__data-wrapper">
        { gridData }
      </div>

      <div className="korisnici-grid__popup-wrapper" style={ {visibility: (!viewedUser) ? 'hidden' : 'visible'} } onClick={() => handleWrapperClick(event)}>
        <div className="korisnici-grid__popup">
          { viewedUser ? <ViewUser popupData={ {user: viewedUser, avatar: displayUserAvatar} }></ViewUser> : null }
        </div>
      </div>
    </div>
  );
}

export default KorisniciGrid;
import './ViewUser.scss';
import { useContext, useState, useEffect } from 'react';
import { CurrentUserContext } from '../common';
import { useNavigate } from 'react-router';

function ViewUser({popupData}) {
  const currentUser = useContext(CurrentUserContext);
  const navigate = useNavigate();

  const [displayDate, setDisplayDate] = useState(null);

  useEffect(() => {
    setDisplayDate(new Date(popupData.user.joinDate));
  }, []);

  function editUser(id) {
    navigate(`/korisnici/edit/${id}`);
  }

  return (
    <div className="view-user">
      <div className="view-user__main-content">
        <div className="view-user__avatar">
          <img src={ "data:image/png;base64, " + popupData.avatar } alt="Avatar image" />
        </div>

        <div className="view-user__info">
          <div className="view-user__info-header">
            <div className="view-user__info-username">
              { popupData.user.username }
            </div>

            <div className="view-user__edit-btn" style={ {visibility: currentUser.role != 'ADMIN' ? 'hidden' : 'visible'} }>
              <button onClick={() => editUser(popupData.user.id)}>
                <i className="fa fa-pencil"></i>
                Edit
              </button>
            </div>
          </div>

          <div className="view-user__info-additional">
            <div className="view-user__info-role">
              <div className="view-user__info--label">Role:</div> { popupData.user.role == 'ADMIN' ? 'Admin' : 'User' }
            </div>

            <div className="view-user__info-join-date">
              <div className="view-user__info--label">Join date:</div> { displayDate?.getDate().toLocaleString('en-US', {minimumIntegerDigits: 2}) + '/' + displayDate?.getMonth().toLocaleString('en-US', {minimumIntegerDigits: 2}) + '/' + displayDate?.getFullYear() }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ViewUser;
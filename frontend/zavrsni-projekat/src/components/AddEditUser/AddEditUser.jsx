import "./AddEditUser.scss"
import { useEffect, useState } from "react";
import { getJSON, getText, setJSON, setText } from "../common";
import { useLocation, useNavigate, useParams } from "react-router";

function AddEditUser() {
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [userData, setUserData] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [previewImageVisible, setPreviewImageVisible] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  useEffect(() => {
    if (location.pathname.split('/')[2] == 'edit') {
      setEditMode(true);
      setPreviewImageVisible(true);

      Promise.all([
        getJSON(`http://localhost:3000/api/korisnici/${params.id}`),
        getText(`http://localhost:3000/api/korisnici/avatar/${params.id}`)
      ])
      .then(res => {
        setUserData(res[0]);
        setAvatar(res[1]);
      });
    }
  }, []);

  function base64ToFile(url) {
    fetch(url).then(res => {
      return res.blob();
    }).then(blob => {
      const file = new File([blob], "avatar",{ type: "image/png" });
      return file;
    });
  }

  function fileUpload() {
    const fileInput = document.querySelector('#add-edit-user-input--avatar');
    fileInput.click();
  }

  function updateImage(file) {
    if (file) {
      const fr = new FileReader();
      const previewElem = document.querySelector('.add-edit-user__avatar');

      fr.onload = e => {
        previewElem.src = e.target.result;

        if (!previewImageVisible) {
          setPreviewImageVisible(true);
        }
      };

      fr.readAsDataURL(event.target.files[0]);
    }
  }

  function submit(event) {
    event.preventDefault();

    const formDataRaw = new FormData(event.target);
    const formData = Object.fromEntries(formDataRaw);

    delete formData.avatar;

    const now = new Date();
    formData.joinDate = now.getDate() + '-' + now.getMonth() + '-' + now.getFullYear();

    if (editMode) {
      setJSON(`http://localhost:3000/api/korisnici/${params.id}`, 'put', JSON.stringify(formData)).then(res => {
        if (formDataRaw.get('avatar').name.length > 0) {
          setText(`http://localhost:3000/api/korisnici/avatar/${params.id}`, 'post', formDataRaw).then(avatarRes => {
            window.alert('Korisnik uspjesno izmijenjen');
          });
        }

        else {
          window.alert('Korisnik uspjesno izmijenjen');
        }
      }).catch(err => {
        console.error(err);
      });;
    }

    else {
      let id;

      setJSON(`http://localhost:3000/api/korisnici`, 'post', JSON.stringify(formData)).then(res => {
        id = res.id;

        if (formDataRaw.get('avatar').name.length > 0) {
          if (!id) {
            console.error('Nije moguce dobaviti korisnika');
            return;
          }

          setText(`http://localhost:3000/api/korisnici/avatar/${id}`, 'post', formDataRaw).then(avatarRes => {
            window.alert('Korisnik uspjesno kreiran');
          });
        }

        else {
          window.alert('Korisnik uspjesno kreiran');
        }
      }).catch(err => {
        console.error(err);
      });
    }
  }

  function deleteUser() {
    setText(`http://localhost:3000/api/korisnici/${params.id}`, 'delete').then(res => {
      window.alert(res);
      navigate('/korisnici');
    }).catch(err => {
      console.error(err);
    });
  }

  return (
    <div className="add-edit-user">
      <div className="add-edit-user__heading">
        { editMode ? 'Edit user' : 'Add user' }
      </div>

      <div className="add-edit-user__form-wrapper">
        <form onSubmit={() => submit(event)} className="add-edit-user__form">
          <div className="add-edit-user__row">
            <div className="add-edit-user__form-info">
              <div className="add-edit-user__section-title">
                Info
              </div>

              <div className="add-edit-user__section-content">
                <div className="add-edit-user__form-input--username">
                  <label className="add-edit-user__form-input--label" htmlFor="add-edit-user-input--username">Username: </label>
                  <div className="add-edit-user__form-input">
                    <input required type="text" name="username" id="add-edit-user-input--username" defaultValue={ userData?.username || '' }/>
                  </div>
                </div>

                <div className="add-edit-user__form-input--password">
                  <label className="add-edit-user__form-input--label" htmlFor="add-edit-user-input--password">Password: </label>
                  <div className="add-edit-user__form-input">
                    <input required type={passwordVisible ? 'text' : 'password'} name="password" id="add-edit-user-input--password" defaultValue={ userData?.password || '' }/>
                    <i className="fa fa-eye" onClick={() => setPasswordVisible(!passwordVisible)}></i>
                  </div>
                </div>

                <div className="add-edit-user__form-input--role">
                  <label className="add-edit-user__form-input--label" htmlFor="add-edit-user-input--role">Role: </label>
                  <div className="add-edit-user__form-input">
                    <select required name="role" id="add-edit-user-input--role" value={userData?.role}>
                      <option value="ADMIN">Admin</option>
                      <option value="USER">User</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="add-edit-user__avatar-wrapper" onClick={() => fileUpload()}>
              <input type="file" name="avatar" id="add-edit-user-input--avatar" onChange={() => updateImage(event.target.files[0] || null)}/>
              <img src={avatar ? 'data:image/png;base64, ' + avatar : null} className="add-edit-user__avatar" alt="Avatar image" style={ {visibility: document.querySelector('.add-edit-user__avatar')?.src ? 'visible' : 'hidden'} } />
              <div className="add-edit-user__avatar--overlay">
                <i className="fa fa-photo"></i>
                Izmijenite sliku
              </div>
            </div>
          </div>

          <div className="add-edit-user__row">
            <div className="add-edit-user__form-input-buttons">
              <div className="add-edit-user__form-input--delete">
                <button type="button" onClick={() => deleteUser()} style={ {visibility: editMode ? 'visible' : 'hidden'} }>Delete</button>
              </div>

              <div className="add-edit-user__form-input--submit">
                <button type="submit">Submit</button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddEditUser;
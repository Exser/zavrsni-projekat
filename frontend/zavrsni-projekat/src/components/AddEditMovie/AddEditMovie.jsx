import "./AddEditMovie.scss"
import { useEffect, useState } from "react";
import { getJSON, getText, setJSON, setText } from "../common";
import { useLocation, useNavigate, useParams } from "react-router";

function AddEditMovie() {
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [movieData, setMovieData] = useState(null);
  const [cover, setCover] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [previewImageVisible, setPreviewImageVisible] = useState(false);

  useEffect(() => {
    if (location.pathname.split('/')[2] == 'edit') {
      setEditMode(true);
      setPreviewImageVisible(true);

      Promise.all([
        getJSON(`http://localhost:3000/api/filmovi/${params.id}`),
        getText(`http://localhost:3000/api/filmovi/cover/${params.id}`)
      ])
      .then(res => {
        setMovieData(res[0]);
        setCover(res[1]);
      });
    }
  }, []);

  function base64ToFile(url) {
    fetch(url).then(res => {
      return res.blob();
    }).then(blob => {
      const file = new File([blob], "cover",{ type: "image/png" });
      return file;
    });
  }

  function fileUpload() {
    const fileInput = document.querySelector('#add-edit-movie-input--cover');
    fileInput.click();
  }

  function updateImage(file) {
    if (file) {
      const fr = new FileReader();
      const previewElem = document.querySelector('.add-edit-movie__cover');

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

    formData.genre = formData.genre.split(',').map(entry => entry.trim());
    formData.runtime = parseInt(formData.runtime);

    if (formData.imdb && formData.rotten_tomatoes && formData.letterboxd) {
      formData.ratings = {
        imdb: parseFloat(formData.imdb),
        rotten_tomatoes: parseInt(formData.rotten_tomatoes),
        letterboxd: parseFloat(formData.letterboxd)
      }
    }

    if (formData.screenplay.length == 0) {
      delete formData.screenplay;
    } else {
      formData.screenplay = formData.screenplay.split(',').map(entry => entry.trim());
    }

    if (formData.producer.length == 0) {
      delete formData.producer;
    } else {
      formData.producer = formData.producer.split(',').map(entry => entry.trim());
    }

    if (formData.cast.length == 0) {
      delete formData.cast;
    } else {
      formData.cast = formData.cast.split(',').map(entry => entry.trim());
    }

    if (formData.description.length == 0) {
      delete formData.description;
    }

    delete formData.imdb;
    delete formData.rotten_tomatoes;
    delete formData.letterboxd;
    delete formData.cover;

    if (editMode) {
      setJSON(`http://localhost:3000/api/filmovi/${params.id}`, 'put', JSON.stringify(formData)).then(res => {
        if (formDataRaw.get('cover').name.length > 0) {
          setText(`http://localhost:3000/api/filmovi/cover/${params.id}`, 'post', formDataRaw).then(coverRes => {
            window.alert('Film uspjesno izmijenjen');
          });
        }

        else {
          window.alert('Film uspjesno izmijenjen');
        }
      });
    }

    else {
      let id;

      setJSON(`http://localhost:3000/api/filmovi`, 'post', JSON.stringify(formData)).then(res => {
        id = res.id;

        if (formDataRaw.get('cover').name.length > 0) {
          if (!id) {
            console.error('Nije moguce dobaviti film');
            return;
          }

          setText(`http://localhost:3000/api/filmovi/cover/${id}`, 'post', formDataRaw).then(coverRes => {
            window.alert('Film uspjesno kreiran');
          });
        }

        else {
          window.alert('Film uspjesno kreiran');
        }
      }).catch(err => {
        console.error(err);
      });
    }
  }

  function deleteMovie() {
    setText(`http://localhost:3000/api/filmovi/${params.id}`, 'delete').then(res => {
      window.alert(res);
      navigate('/filmovi');
    }).catch(err => {
      console.error(err);
    });
  }

  return (
    <div className="add-edit-movie">
      <div className="add-edit-movie__heading">
        { editMode ? 'Edit movie' : 'Add movie' }
      </div>

      <div className="add-edit-movie__form-wrapper">
        <form onSubmit={() => submit(event)} className="add-edit-movie__form">
          <div className="add-edit-movie__row">
            <div className="add-edit-movie__form-info">
              <div className="add-edit-movie__section-title">
                Info
              </div>

              <div className="add-edit-movie__section-content">
                <div className="add-edit-movie__form-input--title">
                  <label className="add-edit-movie__form-input--label" htmlFor="add-edit-movie-input--title">Title: </label>
                  <input required type="text" name="title" id="add-edit-movie-input--title" defaultValue={ movieData?.title || '' }/>
                </div>

                <div className="add-edit-movie__form-input--release-date">
                  <label className="add-edit-movie__form-input--label" htmlFor="add-edit-movie-input--release-date">Release date: </label>
                  <input required type="date" name="releaseDate" id="add-edit-movie-input--release-date" defaultValue={ movieData?.releaseDate || '' }/>
                </div>

                <div className="add-edit-movie__form-input--director">
                  <label className="add-edit-movie__form-input--label" htmlFor="add-edit-movie-input--director">Director: </label>
                  <input required type="text" name="director" id="add-edit-movie-input--director" defaultValue={ movieData?.director || '' }/>
                </div>

                <div className="add-edit-movie__form-input--screenplay">
                  <label className="add-edit-movie__form-input--label" htmlFor="add-edit-movie-input--screenplay">Screenplay: </label>
                  <input type="text" name="screenplay" id="add-edit-movie-input--screenplay" defaultValue={ movieData?.screenplay?.join(', ') || '' }/>
                </div>

                <div className="add-edit-movie__form-input--genre">
                  <label className="add-edit-movie__form-input--label" htmlFor="add-edit-movie-input--genre">Genres: </label>
                  <input required type="text" name="genre" id="add-edit-movie-input--genre" defaultValue={ movieData?.genre.join(', ') || '' }/>
                </div>

                <div className="add-edit-movie__form-input--runtime">
                  <label className="add-edit-movie__form-input--label" htmlFor="add-edit-movie-input--runtime">Runtime: </label>
                  <div>
                    <input required type="number" name="runtime" id="add-edit-movie-input--runtime" min="1" step="1" defaultValue={ movieData?.runtime || '' }/> minutes
                  </div>
                </div>

                <div className="add-edit-movie__form-input--producer">
                  <label className="add-edit-movie__form-input--label" htmlFor="add-edit-movie-input--producer">Producers: </label>
                  <input type="text" name="producer" id="add-edit-movie-input--producer" defaultValue={ movieData?.producer?.join(', ') || '' }/>
                </div>

                <div className="add-edit-movie__form-input--cast">
                  <label className="add-edit-movie__form-input--label" htmlFor="add-edit-movie-input--cast">Cast: </label>
                  <input type="text" name="cast" id="add-edit-movie-input--cast" defaultValue={ movieData?.cast?.join(', ') || '' }/>
                </div>
              </div>
            </div>

            <div className="add-edit-movie__ratings-wrapper">
              <div className="add-edit-movie__section-title">
                Ratings
              </div>

              <div className="add-edit-movie__section-content">
                <div className="add-edit-movie__form-input--rating-imdb">
                  <label className="add-edit-movie__form-input--label" htmlFor="add-edit-movie-input--rating-imdb">IMDb: </label>
                  <div>
                    <input type="number" name="imdb" id="add-edit-movie-input--rating-imdb" min="0" max="10" step="0.1" defaultValue={ movieData?.ratings?.imdb || '' }/> / 10
                  </div>
                </div>

                <div className="add-edit-movie__form-input--rating-rt">
                  <label className="add-edit-movie__form-input--label" htmlFor="add-edit-movie-input--rating-rt">Rotten Tomatoes: </label>
                  <div>
                    <input type="number" name="rotten_tomatoes" id="add-edit-movie-input--rating-rt" min="0" max="100" step="01" defaultValue={ movieData?.ratings?.rotten_tomatoes || '' }/> %
                  </div>
                </div>

                <div className="add-edit-movie__form-input--rating-letterboxd">
                  <label className="add-edit-movie__form-input--label" htmlFor="add-edit-movie-input--rating-letterboxd">Letterboxd: </label>
                  <div>
                    <input type="number" name="letterboxd" id="add-edit-movie-input--rating-letterboxd" min="0" max="5" step="0.1" defaultValue={ movieData?.ratings?.letterboxd || '' }/> / 5
                  </div>
                </div>
              </div>
            </div>

            <div className="add-edit-movie__cover-wrapper" onClick={() => fileUpload()}>
              <input type="file" name="cover" id="add-edit-movie-input--cover" onChange={() => updateImage(event.target.files[0] || null)}/>
              <img src={cover ? 'data:image/png;base64, ' + cover : null} className="add-edit-movie__cover" alt="Cover image" style={ {visibility: document.querySelector('.add-edit-movie__cover')?.src ? 'visible' : 'hidden'} } />
              <div className="add-edit-movie__cover--overlay">
                <i className="fa fa-photo"></i>
                Izmijenite sliku
              </div>
            </div>
          </div>

          <div className="add-edit-movie__row">
            <div className="add-edit-movie__form-input--description">
              <label className="add-edit-movie__form-input--label" htmlFor="add-edit-movie-input--description">Description: </label>
              <textarea name="description" id="add-edit-movie-input--description" rows="7" defaultValue={ movieData?.description || '' }></textarea>
            </div>

            <div className="add-edit-movie__form-input-buttons">
              <div className="add-edit-movie__form-input--delete">
                <button type="button" onClick={() => deleteMovie()} style={ {visibility: editMode ? 'visible' : 'hidden'} }>Delete</button>
              </div>

              <div className="add-edit-movie__form-input--submit">
                <button type="submit">Submit</button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddEditMovie;
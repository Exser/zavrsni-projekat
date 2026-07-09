import './ViewMovie.scss';
import { useContext, useState, useEffect } from 'react';
import { CurrentUserContext } from '../common';
import { useNavigate } from 'react-router';

function ViewMovie({popupData}) {
  const currentUser = useContext(CurrentUserContext);
  const navigate = useNavigate();

  const [displayDate, setDisplayDate] = useState(null);

  useEffect(() => {
    setDisplayDate(new Date(popupData.movie.releaseDate));
  }, []);

  function editMovie(id) {
    navigate(`/filmovi/edit/${id}`);
  }

  return (
    <div className="view-movie">
      <div className="view-movie__main-content">
        <div className="view-movie__cover">
          <img src={ "data:image/png;base64, " + popupData.cover } alt="Cover image" />
        </div>

        <div className="view-movie__info">
          <div className="view-movie__info-header">
            <div className="view-movie__info-title-genre">
              <div className="view-movie__info-title">
                { popupData.movie.title }
              </div>

              <div className="view-movie__info-genre">
                { popupData.movie.genre.join(', ') }
              </div>
            </div>

            <div className="view-movie__edit-btn" style={ {visibility: currentUser.role != 'ADMIN' ? 'hidden' : 'visible'} }>
              <button onClick={() => editMovie(popupData.movie.id)}>
                <i className="fa fa-pencil"></i>
                Edit
              </button>
            </div>
          </div>

          <div className="view-movie__info-ratings">
            <div className="view-movie__info-ratings--imdb">
              <div className="view-movie__info-ratings-score">{ popupData.movie.ratings ? popupData.movie.ratings.imdb + ' / 10' : 'N/A' }</div>
              <div className="view-movie__info-ratings--label">IMBDb</div>
            </div>

            <div className="view-movie__info-ratings--rt">
              <div className="view-movie__info-ratings-score">{ popupData.movie.ratings ? popupData.movie.ratings.rotten_tomatoes + '%' : 'N/A' }</div>
              <div className="view-movie__info-ratings--label">Rotten Tomatoes</div>
            </div>

            <div className="view-movie__info-ratings--letterboxd">
              <div className="view-movie__info-ratings-score">{ popupData.movie.ratings ? popupData.movie.ratings.letterboxd + ' / 5' : 'N/A' }</div>
              <div className="view-movie__info-ratings--label">Letterboxd</div>
            </div>
          </div>

          <div className="view-movie__info-additional">
            <div className="view-movie__info-release-date">
              <div className="view-movie__info--label">Release date:</div> { displayDate?.getDate().toLocaleString('en-US', {minimumIntegerDigits: 2}) + '/' + displayDate?.getMonth().toLocaleString('en-US', {minimumIntegerDigits: 2}) + '/' + displayDate?.getFullYear() }
            </div>

            <div className="view-movie__info-cast">
              <div className="view-movie__info--label">Cast:</div> { popupData.movie.cast?.join(', ') || 'N/A' }
            </div>

            <div className="view-movie__info-director">
              <div className="view-movie__info--label">Director:</div> { popupData.movie.director }
            </div>

            <div className="view-movie__info-producers">
              <div className="view-movie__info--label">Producers:</div> { popupData.movie.producer?.join(', ') || 'N/A' }
            </div>

            <div className="view-movie__info-screenplay">
              <div className="view-movie__info--label">Screenplay:</div> { popupData.movie.screenplay?.join(', ') || 'N/A' }
            </div>

            <div className="view-movie__info-runtime">
              <div className="view-movie__info--label">Runtime:</div> { popupData.movie.runtime } minutes
            </div>
          </div>
        </div>
      </div>
      
      <div className="view-movie__description">
        { popupData.movie.description || null }
      </div>
    </div>
  );
}

export default ViewMovie;
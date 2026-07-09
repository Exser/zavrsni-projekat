import { useEffect, useState } from 'react';
import { getJSON, getText } from '../common';
import './FilmoviGrid.scss';
import ViewMovie from '../ViewMovie/ViewMovie';
import { useNavigate } from 'react-router';

function FilmoviGrid() {
  const navigate = useNavigate();

  const [gridData, setGridData] = useState([]);
  const [viewedMovie, setViewedMovie] = useState(null);
  const [displayMovieCover, setDisplayMovieCover] = useState(null);

  function openMovie(movie, cover) {
    setDisplayMovieCover(cover);
    setViewedMovie(movie);
  }

  function addMovie() {
    navigate('/filmovi/add');
  }

  function getData() {
    getJSON(`http://localhost:3000/api/filmovi`).then(res => {
      const coverReqs = [];

      for (let movieId of res.map(movie => movie.id)) {
        coverReqs.push(getText(`http://localhost:3000/api/filmovi/cover/${movieId}`));
      }

      Promise.all(coverReqs).then(covers => {
        const result = []

        for (let i = 0; i < res.length; i++) {
          result.push(
            <div className="filmovi-grid__data-item" key={i} onClick={() => openMovie(res[i], covers[i])}>
              <div className="filmovi-grid__data-item--cover">
                <img src={"data:image/png;base64, " + covers[i]} alt="Cover image" />
              </div>

              <div className="filmovi-grid__data-item--title-year">
                <div className="filmovi-grid__data-item--title">
                  { res[i].title }
                </div>

                <div className="filmovi-grid__data-item--year">
                  { '(' + new Date(res[i].releaseDate).getFullYear() + ')' }
                </div>
              </div>

              <div className="filmovi-grid__data-item--genre">
                <i>{ res[i].genre.join(', ') }</i>
              </div>

              <div className="filmovi-grid__data-item--description">
                <p>{ res[i].description }</p>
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
    const popup = document.querySelector('.filmovi-grid__popup');

    if (!popup.contains(event.target)) {
      event.stopPropagation();
      setViewedMovie(null);
    }
  }

  useEffect(() => getData(), []);

  return (
    <div className="filmovi-grid">
      <div className="filmovi-grid__top">
        <div className="filmovi-grid__filters-wrapper">
          <form className="filmovi-grid__filters-form">
            <div className="filmovi-grid__filters-search">
              <input type="text" name="search" id="filmovi-grid-search-input" placeholder="Search"/>
              <i className="fa fa-search"></i>
            </div>
          </form>
        </div>

        <div className="filmovi-grid__add-btn">
          <button onClick={() => addMovie()}>
            <i className="fa fa- fa-plus"></i>
            Add
          </button>
        </div>
      </div>
      
      <div className="filmovi-grid__data-wrapper">
        { gridData }
      </div>

      <div className="filmovi-grid__popup-wrapper" style={ {visibility: (!viewedMovie) ? 'hidden' : 'visible'} } onClick={() => handleWrapperClick(event)}>
        <div className="filmovi-grid__popup">
          { viewedMovie ? <ViewMovie popupData={ {movie: viewedMovie, cover: displayMovieCover} }></ViewMovie> : null }
        </div>
      </div>
    </div>
  );
}

export default FilmoviGrid;
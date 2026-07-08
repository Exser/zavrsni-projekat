import { useEffect, useState } from 'react';
import { getJSON, getText } from '../common';
import './FilmoviGrid.scss';

function FilmoviGrid() {
  const [gridData, setGridData] = useState([]);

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
            <div className="filmovi-grid__data-item" key={i}>
              <div className="filmovi-grid__data-item--cover">
                <img src={"data:image/png;base64," + covers[i]} alt="Cover image" />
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

  useEffect(() => getData(), []);

  return (
    <div className="filmovi-grid">
      <div className="filmovi-grid__filters-wrapper">
        <form className="filmovi-grid__filters-form">
          <div className="filmovi-grid__filters-search">
            <input type="text" name="search" id="filmovi-grid-search-input" placeholder="Search"/>
            <i className="fa fa-search"></i>
          </div>
        </form>
      </div>

      <div className="filmovi-grid__data-wrapper">
        { gridData }
      </div>
    </div>
  );
}

export default FilmoviGrid;
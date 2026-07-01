const express = require('express');
const app = express();
const Joi = require('joi');
const fs = require('fs');
const bodyParserJson = require('body-parser/raw');

const port = parseInt(process.env.PORT, 10) || 3000;
app.listen(port);

function getJSON(path) {
  return JSON.parse(fs.readFileSync(path, 'utf-8'));
}

const common = getJSON('./data/common.json');

function setJSON(path, value) {
  fs.writeFileSync(path, JSON.stringify(value), { encoding: 'utf-8' });
}

function updateCommon() {
  setJSON('./data/common.json', common); // Izdvojeno zbog cestog koriscenja
}

app.get('/', (req, res) => {
  res.send('Aplikacija radi :D');
});

// api/filmovi

app.get('/api/filmovi', (req, res) => {
  const filmovi = getJSON('./data/filmovi.json');
  res.json(filmovi);
});

app.get('/api/filmovi/:id', (req, res) => {
  const filmovi = getJSON('./data/filmovi.json');
  const film = filmovi.find(flm => flm.id === parseInt(req.params.id));

  if (film == undefined) {
    res.status(404).send('Nije moguce pronaci film');
  }

  res.json(film);
});

app.post('/api/filmovi', bodyParserJson, (req, res) => {
  console.clear();

  const schema = Joi.object({
    title: Joi.string().required(),
    releaseDate: Joi.date().required(),
    director: Joi.string().required(),
    screenplay: Joi.array().items(Joi.string()),
    genre: Joi.array().items(Joi.string().required()).required(),
    runtime: Joi.number().required(),
    producer: Joi.array().items(Joi.string()),
    cast: Joi.array().items(Joi.string()),
    description: Joi.string(),
    ratings: Joi.object({
      imdb: Joi.number(),
      rotten_tomatoes: Joi.number(),
      letterboxd: Joi.number()
    }),
    cover: Joi.string()
  });

  const result = schema.validate(req.body);
  console.log(req.body);

  if (result.error) {
    res.status(400).send(result.error.details[0].message);
  }

  const filmovi = getJSON('./data/filmovi.json');

  req.body.id = common.lastIds.movie + 1;
  common.lastIds.movie++;
  updateCommon();

  filmovi.push(req.body);
  setJSON('./data/filmovi.json', filmovi);
  res.json(filmovi);
});
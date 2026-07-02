const express = require('express');
const app = express();
const Joi = require('joi');
const fs = require('fs');
const bodyParser = require('body-parser');
const multer = require('multer');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './files/covers');
  },
  filename: (req, file, cb) => {
    cb(null, req.params.id + '.png');
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const filmovi = getJSON('./data/filmovi.json');
    const filmIndex = filmovi.findIndex(flm => flm.id == parseInt(req.params.id));

    if (filmIndex == -1) {
      cb(new Error('Nije moguce kreirati cover za nepostojeci film').message, false);
      return;
    }

    cb(null, true);
  }
});

const port = parseInt(process.env.PORT, 10) || 3000;

app.use(bodyParser.json());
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

// api/filmovi

app.get('/api/filmovi', (req, res) => {
  const filmovi = getJSON('./data/filmovi.json');
  res.json(filmovi);
});

app.get('/api/filmovi/:id', (req, res) => {
  const filmovi = getJSON('./data/filmovi.json');
  const film = filmovi.find(flm => flm.id == parseInt(req.params.id));

  if (film == undefined) {
    res.status(404).send('Nije moguce pronaci film');
    return;
  }

  res.json(film);
});

app.post('/api/filmovi', (req, res) => {
  const schema = Joi.object({
    title: Joi.string().required().disallow(null).disallow(""),
    releaseDate: Joi.date().required().disallow(null).disallow(""),
    director: Joi.string().required().disallow(null).disallow(""),
    screenplay: Joi.array().items(Joi.string()),
    genre: Joi.array().items(Joi.string().required().disallow(null).disallow("")).required().disallow(null),
    runtime: Joi.number().required().disallow(null),
    producer: Joi.array().items(Joi.string()),
    cast: Joi.array().items(Joi.string()),
    description: Joi.string(),
    ratings: Joi.object({
      imdb: Joi.number(),
      rotten_tomatoes: Joi.number(),
      letterboxd: Joi.number()
    })
  });

  const result = schema.validate(req.body);

  if (result.error) {
    res.status(400).send(result.error.details[0].message);
    return;
  }

  const filmovi = getJSON('./data/filmovi.json');

  req.body.id = common.lastIds.movie + 1;
  common.lastIds.movie++;
  updateCommon();

  filmovi.push(req.body);
  setJSON('./data/filmovi.json', filmovi);
  res.send('Film uspjesno dodat');
});

app.put('/api/filmovi/:id', (req, res) => {
  const filmovi = getJSON('./data/filmovi.json');
  const filmIndex = filmovi.findIndex(flm => flm.id == parseInt(req.params.id));

  if (filmIndex == -1) {
    res.status(404).send('Nije moguce pronaci film');
    return;
  }

  const schema = Joi.object({
    title: Joi.string().required().disallow(null).disallow(""),
    releaseDate: Joi.date().required().disallow(null).disallow(""),
    director: Joi.string().required().disallow(null).disallow(""),
    screenplay: Joi.array().items(Joi.string()),
    genre: Joi.array().items(Joi.string().required().disallow(null).disallow("")).required().disallow(null),
    runtime: Joi.number().required().disallow(null),
    producer: Joi.array().items(Joi.string()),
    cast: Joi.array().items(Joi.string()),
    description: Joi.string(),
    ratings: Joi.object({
      imdb: Joi.number(),
      rotten_tomatoes: Joi.number(),
      letterboxd: Joi.number()
    })
  });

  const result = schema.validate(req.body);

  if (result.error) {
    res.status(400).send(result.error.details[0].message);
    return;
  }

  req.body.id = parseInt(req.params.id);

  filmovi[filmIndex] = req.body;
  setJSON('./data/filmovi.json', filmovi);
  res.send('Film uspjesno izmijenjen');
});

app.delete('/api/filmovi/:id', (req, res) => {
  const filmovi = getJSON('./data/filmovi.json');
  const filmIndex = filmovi.findIndex(flm => flm.id == parseInt(req.params.id));

  if (filmIndex == -1) {
    res.status(404).send('Nije moguce pronaci film');
    return;
  }

  filmovi.splice(filmIndex, 1);
  setJSON('./data/filmovi.json', filmovi);
  res.send('Film uspjesno izbrisan');
});

app.get('/api/filmovi/cover/:id', (req, res) => {
  const filmovi = getJSON('./data/filmovi.json');

  if (filmovi.findIndex(flm => flm.id == parseInt(req.params.id)) == -1) {
    res.status(404).send('Nije moguce pronaci film');
    return;
  }

  const coverFile = fs.readFileSync(`./files/covers/${req.params.id}.png`);
  const base64 = Buffer.from(coverFile).toString('base64');

  res.send(base64);
});

app.post('/api/filmovi/cover/:id', upload.single('cover'), (req, res) => {
  const filmovi = getJSON('./data/filmovi.json');

  if (filmovi.findIndex(flm => flm.id == parseInt(req.params.id)) == -1) {
    res.status(404).send('Nije moguce pronaci film');
    return;
  }

  res.send('Cover uspjesno postavljen');
});

app.delete('/api/filmovi/cover/:id', (req, res) => {
  const filmovi = getJSON('./data/filmovi.json');

  if (filmovi.findIndex(flm => flm.id == parseInt(req.params.id)) == -1) {
    res.status(404).send('Nije moguce pronaci film');
    return;
  }

  fs.rm(`./files/covers/${req.params.id}.png`, () => {
    res.send('Cover uspjesno izbrisan');
  });
});
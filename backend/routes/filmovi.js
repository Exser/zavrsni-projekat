const express = require('express');
const router = express.Router();
const multer = require('multer');
const Joi = require('joi');
const fs = require('fs');
const http = require('http');

const common = require('./common.js');
router.use(express.json());

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, './files/covers');
    },
    filename: (req, file, cb) => {
      cb(null, req.params.id + '.png');
    }
  }),
  fileFilter: (req, file, cb) => {
    const filmovi = common.getJSON('./data/filmovi.json');
    const filmIndex = filmovi.findIndex(flm => flm.id == parseInt(req.params.id));

    if (filmIndex == -1) {
      cb(new Error('Nije moguce kreirati cover za nepostojeci film').message, false);
      return;
    }

    cb(null, true);
  }
});

router.route('/')
  .get((req, res) => {
    const filmovi = common.getJSON('./data/filmovi.json');
    res.json(filmovi);
  })
  .post((req, res) => {
    if (common.data.currentUser == null || common.data.currentUser.role != 'ADMIN') {
      res.status(400).send('Samo admin moze da dodaje ili mijenja filmove');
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

    const filmovi = common.getJSON('./data/filmovi.json');

    req.body.id = common.data.lastIds.movie + 1;
    common.data.lastIds.movie++;
    common.update();

    filmovi.push(req.body);
    common.setJSON('./data/filmovi.json', filmovi);
    res.json(req.body);
  });

router.route('/:id')
  .get((req, res) => {
    const filmovi = common.getJSON('./data/filmovi.json');
    const film = filmovi.find(flm => flm.id == parseInt(req.params.id));

    if (film == undefined) {
      res.status(404).send('Nije moguce pronaci film');
      return;
    }

    res.json(film);
  })
  .put((req, res) => {
    if (common.data.currentUser == null || common.data.currentUser.role != 'ADMIN') {
      res.status(400).send('Samo admin moze da dodaje ili mijenja filmove');
      return;
    }
    
    const filmovi = common.getJSON('./data/filmovi.json');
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
    common.setJSON('./data/filmovi.json', filmovi);
    res.json(req.body);
  })
  .delete((req, res) => {
    if (common.data.currentUser == null || common.data.currentUser.role != 'ADMIN') {
      res.status(400).send('Samo admin moze da dodaje ili mijenja filmove');
      return;
    }
    
    const filmovi = common.getJSON('./data/filmovi.json');
    const filmIndex = filmovi.findIndex(flm => flm.id == parseInt(req.params.id));

    if (filmIndex == -1) {
      res.status(404).send('Nije moguce pronaci film');
      return;
    }

    const deleteCover = http.request(`http://localhost:${common.port}/api/filmovi/cover/${req.params.id}`, { method: 'DELETE' }, () => {
      filmovi.splice(filmIndex, 1);
      common.setJSON('./data/filmovi.json', filmovi);
      res.send('Film uspjesno izbrisan');
    });

    deleteCover.end();
  });

router.route('/cover/:id')
  .get((req, res) => {
    const filmovi = common.getJSON('./data/filmovi.json');
    let coverFile;

    if (filmovi.findIndex(flm => flm.id == parseInt(req.params.id)) == -1) {
      res.status(404).send('Nije moguce pronaci film');
      return;
    }
    
    if (fs.existsSync(`./files/covers/${req.params.id}.png`)) {
      coverFile = fs.readFileSync(`./files/covers/${req.params.id}.png`);
    }
  
    else {
      coverFile = fs.readFileSync(`./files/covers/default.png`);
    }

    const base64 = Buffer.from(coverFile).toString('base64');
    res.send(base64);
  })
  .post(upload.single('cover'), (req, res) => {
    if (common.data.currentUser == null || common.data.currentUser.role != 'ADMIN') {
      res.status(400).send('Samo admin moze da dodaje ili mijenja filmove');
      return;
    }
    
    const filmovi = common.getJSON('./data/filmovi.json');

    if (filmovi.findIndex(flm => flm.id == parseInt(req.params.id)) == -1) {
      res.status(404).send('Nije moguce pronaci film');
      return;
    }

    res.send('Cover uspjesno postavljen');
  })
  .delete((req, res) => {
    if (common.data.currentUser == null || common.data.currentUser.role != 'ADMIN') {
      res.status(400).send('Samo admin moze da dodaje ili mijenja filmove');
      return;
    }
    
    const filmovi = common.getJSON('./data/filmovi.json');

    if (filmovi.findIndex(flm => flm.id == parseInt(req.params.id)) == -1) {
      res.status(404).send('Nije moguce pronaci film');
      return;
    }
    
    if (!fs.existsSync(`./files/covers/${req.params.id}.png`)) {
      res.status(404).send('Ovaj film nema cover');
      return;
    }

    fs.rm(`./files/covers/${req.params.id}.png`, () => {
      res.send('Cover uspjesno izbrisan');
    });
  });

module.exports = router;
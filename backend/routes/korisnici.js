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
      cb(null, './files/avatars');
    },
    filename: (req, file, cb) => {
      cb(null, req.params.id + '.png');
    }
  }),
  fileFilter: (req, file, cb) => {
    const korisnici = common.getJSON('./data/korisnici.json');
    const userIndex = korisnici.findIndex(user => user.id == parseInt(req.params.id));

    if (userIndex == -1) {
      cb(new Error('Nije moguce kreirati avatar za nepostojeceg korisnika').message, false);
      return;
    }

    cb(null, true);
  }
});

function getUsernames() {
  return common.getJSON('./data/korisnici.json').map(user => user.username);
}

router.route('/')
  .get((req, res) => {
    const korisnici = common.getJSON('./data/korisnici.json');
    res.json(korisnici);
  })
  .post((req, res) => {
    if (common.data.currentUser == null || common.data.currentUser.role != 'ADMIN') {
      res.status(400).send('Samo admin moze da dodaje ili mijenja korisnike');
      return;
    }

    const schema = Joi.object({
      username: Joi.string().required().min(5).max(15),
      password: Joi.string().required().min(8),
      role: Joi.string().required().valid('ADMIN', 'USER'),
      joinDate: Joi.date().required().disallow(null).disallow("")
    });

    const result = schema.validate(req.body);

    if (result.error) {
      res.status(400).send(result.error.details[0].message);
      return;
    }

    if (getUsernames().includes(req.body.username)) {
      res.status(400).send('Korisnicko ime je zauzeto');
      return;
    }

    const korisnici = common.getJSON('./data/korisnici.json');

    req.body.id = common.data.lastIds.user + 1;
    common.data.lastIds.user++;
    common.update();

    korisnici.push(req.body);
    common.setJSON('./data/korisnici.json', korisnici);
    res.json(req.body);
  });

router.route('/:id')
  .get((req, res) => {
    const korisnici = common.getJSON('./data/korisnici.json');
    const korisnik = korisnici.find(user => user.id == parseInt(req.params.id));

    if (korisnik == undefined) {
      res.status(404).send('Nije moguce pronaci korisnika');
      return;
    }

    res.json(korisnik);
  })
  .put((req, res) => {
    if (common.data.currentUser == null || common.data.currentUser.role != 'ADMIN') {
      res.status(400).send('Samo admin moze da dodaje ili mijenja korisnike');
      return;
    }

    const korisnici = common.getJSON('./data/korisnici.json');
    const userIndex = korisnici.findIndex(user => user.id == parseInt(req.params.id));

    if (userIndex == -1) {
      res.status(404).send('Nije moguce pronaci korisnika');
      return;
    }

    const schema = Joi.object({
      username: Joi.string().required().min(5).max(15),
      password: Joi.string().required().min(8),
      role: Joi.string().required().valid('ADMIN', 'USER'),
      joinDate: Joi.date().required().disallow(null).disallow("")
    });

    const result = schema.validate(req.body);

    if (result.error) {
      res.status(400).send(result.error.details[0].message);
      return;
    }

    const availableUsernames = getUsernames();
    availableUsernames.splice(userIndex, 1);

    if (availableUsernames.includes(req.body.username)) {
      res.status(400).send('Korisnicko ime je zauzeto');
      return;
    }

    req.body.id = parseInt(req.params.id);

    korisnici[userIndex] = req.body;
    common.setJSON('./data/korisnici.json', korisnici);
    res.json(req.body);
  })
  .delete((req, res) => {
    if (common.data.currentUser == null || common.data.currentUser.role != 'ADMIN') {
      res.status(400).send('Samo admin moze da dodaje ili mijenja korisnike');
      return;
    }

    const korisnici = common.getJSON('./data/korisnici.json');
    const userIndex = korisnici.findIndex(user => user.id == parseInt(req.params.id));

    if (userIndex == -1) {
      res.status(404).send('Nije moguce pronaci korisnika');
      return;
    }

    const deleteAvatar = http.request(`http://localhost:${common.port}/api/korisnici/avatar/${req.params.id}`, { method: 'DELETE' }, () => {
      korisnici.splice(userIndex, 1);
      common.setJSON('./data/korisnici.json', korisnici);
      res.send('Korisnik uspjesno izbrisan');
    });

    deleteAvatar.end();
  });

router.route('/avatar/:id')
  .get((req, res) => {
    const korisnici = common.getJSON('./data/korisnici.json');
    let avatarFile;

    if (korisnici.findIndex(user => user.id == parseInt(req.params.id)) == -1) {
      res.status(404).send('Nije moguce pronaci korisnika');
      return;
    }

    if (fs.existsSync(`./files/avatars/${req.params.id}.png`)) {
      avatarFile = fs.readFileSync(`./files/avatars/${req.params.id}.png`);
    }

    else {
      avatarFile = fs.readFileSync(`./files/avatars/default.png`);
    }

    const base64 = Buffer.from(avatarFile).toString('base64');
    res.send(base64);
  })
  .post(upload.single('avatar'), (req, res) => {
    if (common.data.currentUser == null || common.data.currentUser.role != 'ADMIN') {
      res.status(400).send('Samo admin moze da dodaje ili mijenja korisnike');
      return;
    }

    const korisnici = common.getJSON('./data/korisnici.json');

    if (korisnici.findIndex(user => user.id == parseInt(req.params.id)) == -1) {
      res.status(404).send('Nije moguce pronaci korisnika');
      return;
    }

    res.send('Avatar uspjesno kreiran');
  })
  .delete((req, res) => {
    if (common.data.currentUser == null || common.data.currentUser.role != 'ADMIN') {
      res.status(400).send('Samo admin moze da dodaje ili mijenja korisnike');
      return;
    }

    const korisnici = common.getJSON('./data/korisnici.json');

    if (korisnici.findIndex(user => user.id == parseInt(req.params.id)) == -1) {
      res.status(404).send('Nije moguce pronaci korisnika');
      return;
    }

    if (!fs.existsSync(`./files/avatars/${req.params.id}.png`)) {
      res.status(404).send('Ovaj korisnik nema avatar');
      return;
    }

    fs.rm(`./files/avatars/${req.params.id}.png`, () => {
      res.send('Avatar uspjesno izbrisan');
    });
  });

module.exports = router;
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const request = require('request');

const common = require('./common.js');
router.use(express.json());

router.get('/current', (req, res) => {
  res.json(common.getJSON('./data/common.json').currentUser);
});

router.post('/register', (req, res) => {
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

  if (common.data.currentUser != null) {
    res.status(400).send('Vec postoji ulogovani korsinik');
    return;
  }

  request.get(`http://localhost:${common.port}/api/korisnici`, (err, result) => {
    const korisnici = JSON.parse(result.body);

    if (korisnici.find(user => user.username == req.body.username) != undefined) {
      res.status(400).send('Korisnicko ime je zauzeto');
      return;
    }

    request.post(`http://localhost:${common.port}/api/korisnici`, {
      body: JSON.stringify(req.body),
      headers: {'content-type': 'application/json'}
    }, (err, userRes, body) => {
      if (userRes.statusCode != 200) {
        res.status(400).send(userRes.body);
        return;
      }

      userRes.body = JSON.parse(userRes.body); // Fix za duplu JSON notaciju
      common.data.currentUser = userRes.body;
      common.update();
      res.send(userRes.body);
    });
  });
});

router.post('/login', (req, res) => {
  const schema = Joi.object({
    username: Joi.string().required().min(5).max(15),
    password: Joi.string().required().min(8)
  });

  const result = schema.validate(req.body);

  if (result.error) {
    res.status(400).send(result.error.details[0].message);
    return;
  }

  if (common.data.currentUser != null) {
    res.status(400).send('Vec postoji ulogovani korsinik');
    return;
  }

  request.get(`http://localhost:${common.port}/api/korisnici`, (err, userRes) => {
    const korisnici = JSON.parse(userRes.body);
    const korisnik = korisnici.find(user => user.username == req.body.username);

    if (korisnik == undefined) {
      res.status(404).send('Korisnik ne postoji');
      return;
    }

    if (korisnik.password != req.body.password) {
      res.status(400).send('Username ili password nije ispravan');
      return;
    }

    common.data.currentUser = korisnik;
    common.update();
    res.json(korisnik);
  });
});

router.post('/logout', (req, res) => {
  if (common.data.currentUser == null) {
    res.status(400).send('Ne postoji ulogovani korsinik');
    return;
  }

  common.data.currentUser = null;
  common.update();
  res.send('Korisnik uspjesno izlogovan');
});

module.exports = router;
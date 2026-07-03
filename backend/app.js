const express = require('express');
const app = express();
const common = require('./routes/common.js');

const router_filmovi = require('./routes/filmovi.js');
const router_korisnici = require('./routes/korisnici.js');

app.use('/api/filmovi', router_filmovi);
app.use('/api/korisnici', router_korisnici);

app.use(express.json());
app.listen(common.port);
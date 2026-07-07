const express = require('express');
const app = express();
const common = require('./routes/common.js');
const cors = require('cors');

app.use(express.json());
app.use(cors());

const router_filmovi = require('./routes/filmovi.js');
const router_korisnici = require('./routes/korisnici.js');
const router_auth = require('./routes/auth.js');

app.use('/api/filmovi', router_filmovi);
app.use('/api/korisnici', router_korisnici);
app.use('/api/auth', router_auth);

app.listen(common.port);
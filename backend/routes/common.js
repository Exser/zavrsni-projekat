const fs = require('fs');
const port = parseInt(process.env.PORT, 10) || 3000;

function getJSON(path) {
  return JSON.parse(fs.readFileSync(path, 'utf-8'));
}

function setJSON(path, value) {
  fs.writeFileSync(path, JSON.stringify(value), { encoding: 'utf-8' });
}

const data = getJSON('./data/common.json');

function update() {
  setJSON('./data/common.json', data); // Izdvojeno zbog cestog koriscenja
}

module.exports = {
  port,
  data,
  getJSON,
  setJSON,
  update
};
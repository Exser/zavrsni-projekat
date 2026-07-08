import { createContext } from "react";

function getJSON(url) {
  return fetch(url, { method: 'get' }).then(res => {
    return res.json().then(result => {
      return result;
    });
  }, err => {
    console.error('Dobavljanje resursa nije uspjelo');

    err.text().then(error => {
      console.error(error);
    });
  });
}

function setJSON(url, method, body) {
  return fetch(url, { method: method, body: body != undefined ? body : null }).then(res => {
    return res.json().then(result => {
      return result;
    });
  }, err => {
    console.error('Dobavljanje resursa nije uspjelo');

    err.text().then(error => {
      console.error(error);
    });
  });
}

function getText(url) {
  return fetch(url, { method: 'get' }).then(res => {
    return res.text().then(result => {
      return result;
    });
  }, err => {
    console.error('Dobavljanje resursa nije uspjelo');

    err.text().then(error => {
      console.error(error);
    });
  });
}

function setText(url, method, body) {
  return fetch(url, { method: method, body: body != undefined ? body : null }).then(res => {
    return res.text().then(result => {
      return result;
    });
  }, err => {
    console.error('Dobavljanje resursa nije uspjelo');

    err.text().then(error => {
      console.error(error);
    });
  });
}

function getCurrentUser() {
  return getJSON(`http://localhost:3000/api/auth/current`).then(res => {
    return res;
  });
}

function logout() {
  return setText(`http://localhost:3000/api/auth/logout`, 'post').then(res => {
    return res;
  });
}

const currentUser = await getCurrentUser();
const CurrentUserContext = createContext(currentUser);

export {
  getJSON,
  setJSON,
  getText,
  setText,
  getCurrentUser,
  logout,
  CurrentUserContext
};
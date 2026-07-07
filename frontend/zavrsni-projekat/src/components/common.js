import { createContext } from "react";

async function getJSON(url) {
  const req = await fetch(url, { method: 'get' });

  if (!req.ok) {
    console.error('Dobavljanje resursa nije uspjelo');
    const err = await req.text();
    console.error (err);
    return;
  }

  const res = await req.json();
  return res;
}

async function setJSON(url, method, body) {
  const req = await fetch(url, { method: method, body: body != undefined ? body : null });

  if (!req.ok) {
    console.error('Dobavljanje resursa nije uspjelo');
    const err = await req.text();
    console.error (err);
    return;
  }

  const res = await req.json();
  return res;
}

async function getText(url) {
  const req = await fetch(url, { method: 'get' });

  if (!req.ok) {
    console.error('Dobavljanje resursa nije uspjelo');
    const err = await req.text();
    console.error (err);
    return;
  }

  const res = await req.text();
  return res;
}

async function setText(url, method, body) {
  const req = await fetch(url, { method: method, body: body != undefined ? body : null });

  if (!req.ok) {
    console.error('Dobavljanje resursa nije uspjelo');
    const err = await req.text();
    console.error (err);
    return;
  }

  const res = await req.text();
  return res;
}

function logout() {
  setText(`http://localhost:3000/api/auth/logout`, 'post');
}

let currentUser = await getJSON(`http://localhost:3000/api/auth/current`);

const CurrentUserContext = createContext(currentUser);
const UserAvatarContext = createContext(await getText(`http://localhost:3000/api/korisnici/avatar/${currentUser.id}`));

export {
  getJSON,
  setJSON,
  getText,
  setText,
  logout,
  CurrentUserContext,
  UserAvatarContext
};
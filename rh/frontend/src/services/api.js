import axios from 'axios';

// O backend do RH é uma aplicação própria (rh/backend), servida na porta 8001.
// O RH não usa JWT: o perfil (recrutador/candidato) vai no corpo da requisição.
const api = axios.create({
  baseURL: 'http://localhost:8001',
});

export default api;

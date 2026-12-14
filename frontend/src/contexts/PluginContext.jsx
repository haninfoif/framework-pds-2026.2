import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { FALLBACK_MANIFESTO, montarPlugin } from './pluginConfig';

// Contexto único do plugin ativo (GET /config/plugin). Entrega vocabulário, flags,
// nome e tema para todo o front, para que um único build sirva a qualquer nível.
const PluginContext = createContext(montarPlugin(FALLBACK_MANIFESTO));

export function PluginProvider({ children }) {
  const [manifesto, setManifesto] = useState(FALLBACK_MANIFESTO);

  useEffect(() => {
    let ativo = true;
    api
      .get('/config/plugin')
      .then((res) => {
        if (ativo && res.data) setManifesto(res.data);
      })
      .catch((err) => {
        // Sem backend/config: segue com o fallback do Ensino Médio sem travar a tela.
        console.error('Não foi possível carregar o manifesto do plugin:', err);
      });
    return () => {
      ativo = false;
    };
  }, []);

  const value = useMemo(() => montarPlugin(manifesto), [manifesto]);

  useEffect(() => {
    document.title = `SAEI — ${value.nome}`;
  }, [value.nome]);

  // Publica o tema no <html>: os tokens visuais (cores, raios, tipografia) do
  // nível ativo são aplicados por CSS, sem recompilar nada.
  useEffect(() => {
    const raiz = document.documentElement;
    raiz.dataset.tema = value.tema;
    raiz.dataset.aparencia = value.aparencia;
  }, [value.tema, value.aparencia]);

  return <PluginContext.Provider value={value}>{children}</PluginContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlugin() {
  return useContext(PluginContext);
}

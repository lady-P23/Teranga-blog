import { useEffect, useState } from "react";
import { API_URL } from "../constants.js";
import EtatRequete from "../components/EtatRequete.jsx";

export default function Auteur({ id }) {
  const [auteur, setAuteur] = useState(null);
  const [articles, setArticles] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    const controleur = new AbortController();
    setAuteur(null);
    setArticles([]);
    setErreur(null);
    setChargement(true);

    Promise.all([
      fetch(`${API_URL}/users/${id}`, { signal: controleur.signal }),
      fetch(`${API_URL}/posts?userId=${id}`, { signal: controleur.signal }),
    ])
      .then(([repAuteur, repArticles]) => {
        if (!repAuteur.ok) {
          throw new Error(`Erreur ${repAuteur.status}`);
        }
        if (!repArticles.ok) {
          throw new Error(`Erreur ${repArticles.status}`);
        }
        return Promise.all([repAuteur.json(), repArticles.json()]);
      })
      .then(([donneesAuteur, donneesArticles]) => {
        setAuteur(donneesAuteur);
        setArticles(donneesArticles);
        setChargement(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setErreur(`Impossible de charger l'auteur (${err.message}).`);
        setChargement(false);
      });

    return () => controleur.abort();
  }, [id]);

  return (
    <section>
      <EtatRequete chargement={chargement} erreur={erreur}>
        {auteur && (
          <>
            <h2>{auteur.name}</h2>
            <p>@{auteur.username}</p>
            <p>{auteur.email}</p>
            <p>{auteur.phone}</p>
            <p>{auteur.company.name}</p>
            <h3>Articles ({articles.length})</h3>
            <ul>
              {articles.map((article) => (
                <li key={article.id}>{article.title}</li>
              ))}
            </ul>
          </>
        )}
      </EtatRequete>
    </section>
  );
}
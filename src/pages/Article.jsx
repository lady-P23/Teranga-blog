import { useEffect, useState } from "react";
import { API_URL } from "../constants.js";
import EtatRequete from "../components/EtatRequete.jsx";
import ListeCommentaires from "../components/ListeCommentaires.jsx";
import CommentaireForm from "../components/CommentaireForm.jsx";

export default function Article({ id }) {
  const [article, setArticle] = useState(null);
  const [commentaires, setCommentaires] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    const controleur = new AbortController();
    setArticle(null);
    setErreur(null);
    setChargement(true);

    Promise.all([
      fetch(`${API_URL}/posts/${id}`, { signal: controleur.signal }),
      fetch(`${API_URL}/posts/${id}/comments`, { signal: controleur.signal }),
    ])
      .then(([repArticle, repCommentaires]) => {
        if (!repArticle.ok) {
          throw new Error(`Erreur ${repArticle.status}`);
        }
        if (!repCommentaires.ok) {
          throw new Error(`Erreur ${repCommentaires.status}`);
        }
        return Promise.all([repArticle.json(), repCommentaires.json()]);
      })
      .then(([donneesArticle, donneesCommentaires]) => {
        setArticle(donneesArticle);
        setCommentaires(donneesCommentaires);
        setChargement(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setErreur(`Impossible de charger l'article (${err.message}).`);
        setChargement(false);
      });

    return () => controleur.abort();
  }, [id]);

  function ajouterCommentaire(nouveau) {
    setCommentaires([...commentaires, nouveau]);
  }

  return (
    <section>
      <EtatRequete chargement={chargement} erreur={erreur}>
        {article && (
          <>
            <h2>{article.title}</h2>
            <p>{article.body}</p>
            <h3>Commentaires ({commentaires.length})</h3>
            <ListeCommentaires commentaires={commentaires} />
            <CommentaireForm onAjouter={ajouterCommentaire} />
          </>
        )}
      </EtatRequete>
    </section>
  );
}
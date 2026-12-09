import { useEffect, useState } from "react";
import { API_URL } from "../constants.js";
import EtatRequete from "../components/EtatRequete.jsx";
import BarreRecherche from "../components/BarreRecherche.jsx";
import ListeArticles from "../components/ListeArticles.jsx";

export default function Articles() {
  const [articles, setArticles] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);
  const [texteRecherche, setTexteRecherche] = useState("");
  const [favorisIds, setFavorisIds] = useState([]);

  useEffect(() => {
    const controleur = new AbortController();

    fetch(`${API_URL}/posts?_limit=12`, { signal: controleur.signal })
      .then((reponse) => {
        if (!reponse.ok) {
          throw new Error(`Erreur ${reponse.status}`);
        }
        return reponse.json();
      })
      .then((donnees) => {
        setArticles(donnees);
        setChargement(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setErreur(`Impossible de charger les articles (${err.message}).`);
        setChargement(false);
      });

    return () => controleur.abort();
  }, []);

  function basculerFavori(id) {
    if (favorisIds.includes(id)) {
      setFavorisIds(favorisIds.filter((itemId) => itemId !== id));
    } else {
      setFavorisIds([...favorisIds, id]);
    }
  }

  const recherche = texteRecherche.trim().toLowerCase();
  const articlesFiltres = (articles ?? []).filter((article) =>
    article.title.toLowerCase().includes(recherche)
  );

  return (
    <section>
      <h2>Articles</h2>
      <p>Favoris : {favorisIds.length}</p>
      <BarreRecherche valeur={texteRecherche} onChangement={setTexteRecherche} />
      <EtatRequete chargement={chargement} erreur={erreur}>
        <ListeArticles
          articles={articlesFiltres}
          favorisIds={favorisIds}
          onBasculerFavori={basculerFavori}
        />
      </EtatRequete>
    </section>
  );
}
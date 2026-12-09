import { useEffect, useState } from "react";
import { API_URL } from "../constants.js";
import EtatRequete from "../components/EtatRequete.jsx";

export default function Auteurs() {
  const [auteurs, setAuteurs] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    const controleur = new AbortController();

    fetch(`${API_URL}/users`, { signal: controleur.signal })
      .then((reponse) => {
        if (!reponse.ok) {
          throw new Error(`Erreur ${reponse.status}`);
        }
        return reponse.json();
      })
      .then((donnees) => {
        setAuteurs(donnees);
        setChargement(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setErreur(`Impossible de charger les auteurs (${err.message}).`);
        setChargement(false);
      });

    return () => controleur.abort();
  }, []);

  return (
    <section>
      <h2>Auteurs</h2>
      <EtatRequete chargement={chargement} erreur={erreur}>
        <ul>
          {(auteurs ?? []).map((auteur) => (
            <li key={auteur.id}>
              <strong>{auteur.name}</strong> (@{auteur.username}) —{" "}
              {auteur.company.name}
            </li>
          ))}
        </ul>
      </EtatRequete>
    </section>
  );
}
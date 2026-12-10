# Sécurité

Ce dépôt contient le portfolio de Mathéo Guéant : un site **statique** (HTML, CSS, JavaScript), sans serveur ni base de données à lui.

## Signaler un problème

Si tu trouves une faille, merci de **ne pas ouvrir de ticket public**. Utilise plutôt le bouton
**« Report a vulnerability »** de l'onglet *Security* du dépôt, ou écris à cont.math.pro@gmail.com.

## Mesures en place

- **Politique de sécurité du contenu (CSP)** sur chaque page : seuls les scripts du site (et Firebase pour les classements des jeux) peuvent s'exécuter, aucun script écrit dans la page n'est autorisé.
- **Applis (`apps/`)** : CSP stricte sans aucun style ni script en ligne, *Trusted Types* (injection de HTML impossible), validation de toutes les données relues ou importées, exports CSV protégés contre l'injection de formules.
- **Anti-clickjacking** : les pages refusent d'être affichées dans un cadre par un autre site (`js/securite.js`).
- **Aucun secret dans le code** : la clé Firebase visible dans les jeux est une clé publique d'identification du projet, pas un mot de passe ; la sécurité des classements repose sur les règles Firestore publiées dans la console Firebase (chaque joueur ne modifie que sa fiche, champs et valeurs vérifiés, progression limitée à chaque enregistrement contre la triche, tout le reste interdit).
- **Liens externes** ouverts avec `rel="noopener noreferrer"`, référent limité.

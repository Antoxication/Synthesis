# Exercice de synthèse — SAÉ 1.4

Courriel professionnel rédigé pour la séance 2, année 2026-2027. Le sujet
figure à la dernière page du PDF de cours « Séance 2 rédac.pdf ».

Le texte se trouve dans `Synthesis.html`. La mise en page A4, l’en-tête et
le pied de page sont définis dans `Synthesis.css`.

Avec Node.js et Chromium installé, lancer `npm run build` pour produire
`Synthesis.pdf` à la racine, ou `npm run watch` pour le régénérer après
chaque modification du HTML, du CSS ou du logo. Si Chromium n’est pas
accessible sous le nom `chromium`, définir `CHROMIUM_PATH` avec le chemin
de l’exécutable. Utiliser une version récente de Chromium qui prend en
charge les zones de marge CSS de `@page` (Chromium 131 ou ultérieur).

Le logo UPVD–IUT est repris du PDF du cours. Cette variante figure dans la
[charte graphique officielle de l’UPVD](https://www.univ-perp.fr/decouvrir-lupvd/kit-de-communication/charte-graphique-logos).

Le PDF livré a été composé à partir du texte HTML avec Cairo, car Chromium
ne démarrait pas dans l’environnement de création. Le script ci-dessus
permet de régénérer le document avec la feuille de style sur une machine
où Chromium peut démarrer.

# EDT_Univ_model

## Comment ça fonctionne ?

**Toutes les 30 minutes en semaine**, un `workflow` (_bot automatisé, voir_ `.github/workflows/calendar.yml`) va s'exécuter pour mettre à jour les sources indiquées dans le fichier `config.json`.

3 sources sont configurées :

- **Celcat** => Emploi du temps du Collège ST
- **Examen** => Planning d'Examen
- **Moodle** => Rendus, visios…

**Un fichier `CHANGELOG.md` dans le dossier `data/` contiendra** :

- Le statut des sources à la dernière exécution
- La liste des changements par rapport à l'exécution précédente dans chaque source (_ajout, modification, suppression_)

## Ressources nécessaires avant de configurer le workflow…

Pour éviter d'être perdu lors de la configuration…

### Celcat

#### Si Licence 1

1. Ouvre l'URL : https://celcat.u-bordeaux.fr/ICalFeed/
2. Écris ton adresse mail Universitaire (_en général `<prénom>.<nom>@etu.u-bordeaux.fr`_) et clique sur `Envoyer`
3. Tu recevras à cette adresse mail une URL, elle te sera demandée lors de la configuration du workflow

#### Sinon (autres licences/masters)

1. Ouvre l'URL : https://celcat.u-bordeaux.fr/ICalFeed/Groups.aspx
2. Dans `Groupes:`, pour chaque Semestre, saisis ton groupe et clique sur `Ajouter groupe`
   > Par exemple, L2 Informatique dans le groupe A4, j'vais écrire `IN301A4` et `INF401A4`
3. En bas, clique sur `Afficher URL` et clique sur `Copier URL[…]`. Cette URL te sera demandée lors de la configuration du workflow

### Examen

1. Ouvre l'URL : https://mescalendriers.u-bordeaux.fr/
2. Clique sur `Ajouter`, donne un nom au calendrier (_par exemple `Examem`_) et clique sur `Ajouter`
3. Clique sur `Ajouter des évènements` => `Examens` (_avec ton prénom/nom à côté_) et clique sur `Enregistrer`
4. Clique sur l'icône Partager => `ICS` et copie l'URL. Cette URL te sera demandée lors de la configuration du workflow

### Moodle

1. Ouvre l'URL : https://moodle.u-bordeaux.fr/calendar/export.php
2. Sélectionne `Tous les événements` et `Intervalle personnalisé`
3. Clique sur `URL du calendrier` et après un certain temps, clique sur `Copier l'URL`. Cette URL te sera demandée lors de la configuration du workflow

### GitHub

#### Gist

1. Ouvre l'URL : https://gist.github.com/
2. Dans `Filename including extension…`, écris à l'exact : `global.ics`
3. Écris un contenu (_par exemple "Test"_) et clique sur `Create secret gist`
4. Copie l'ID du Gist que tu trouveras dans l'URL. L'URL est au format `https://gist.github.com/<user>/<id>`, copie la partie `<id>`. Cet ID te sera demandé lors de la configuration du workflow

#### Jeton

1. Ouvre l'URL : https://github.com/settings/tokens/new
2. Dans `Note`, écris un nom (_par exemple `Workflow`_)
3. Choisis une date d'expiration dans `Expiration` (_pour faire simple, choisis `No expiration`_)
4. Descends jusqu'à trouver `gist`, coche la case
5. En bas, clique sur `Generate token`
6. Copie le jeton généré. Ce jeton te sera demandé lors de la configuration du workflow

## Comment configurer le workflow ?

1. En haut à droite, clique sur le bouton `Fork`
   > Le Fork permettra de rester connecter au repo principal et de recevoir des commits (_nouveauté, maintenance…_)
2. Dans `Repository name`, mets un nom (_par exemple `EDT_Univ`_) et clique sur le bouton `Create Fork`
3. Clique sur le fichier `config.json`
4. Clic droit sur l'onglet `Settings` -> "Ouvrir dans un nouvel onglet"
5. Dans l'onglet "Settings", clique dans `Secrets and variables` => `Actions`
6. Clique sur `New repository secret`, dans `Name`, écris `GIST_ID` et dans `Secret`, écris l'ID copié lors de l'étape précédente. Enfin, clique sur `Add Secret`
7. Clique sur `New repository secret`, dans `Name`, écris `GIST_TOKEN` et dans `Secret`, écris le jeton copié lors de l'étape précédente. Enfin, clique sur `Add Secret`
8. **Pour chaque source dans `config.json`** :
   1. Clique sur `New repository secret`
   2. Dans `Name`, mets le texte exact contenu dans `envName` de ta source dans le fichier `config.json`
   3. Dans `Secret`, mets l'URL du fichier ICS (_récupéré dans l'étape précédente_). **Assure-toi de remplacer au début de l'URL `webcal://` par `https://` pour éviter des bugs !**
   4. Clique sur `Add Secret`
9. Ferme l'onglet "Settings" et dans l'onglet `config.json`, clique sur l'onglet `Actions`
10. Clique sur "I understand[…]" et à gauche, clique sur "🗓️ EDT Université" et clique sur `Enable workflow`
11. **Et voilà, le workflow se lancera automatiquement** ! Si tu veux le lancer dès maintenant, clique sur `Run workflow`

## Celcat nécessite des modifications

1. Va dans l'onglet `Code` et ouvre le fichier `config.json`
2. Clique sur l'icône Crayon pour éditer le fichier

### Si Licence 1

3. Sur la ligne Celcat, tu verras `"filterUEs": []`, il faut le supprimer pour que le workflow fonctionne
4. Clique sur `Commit changes...` et sur `Commit changes`

#### Sinon (autres licences/masters)

> Il faut renseigner tes UEs à toi pour éviter de voir des UEs que tu n'as pas

3. Dans un nouvel onglet, ouvre Celcat et consulte ton EDT
4. **Pour chaque UE que t'as sur ton EDT** :
   1. Copie le code de l'UE (_par exemple `4TIN310U`_)
   2. Retourne dans l'onglet où tu modifies le fichier `config.json`
   3. Dans `"filterUEs"` :
      - Si `[]` est vide, ajoute le code de l'UE entre guillemets (_par exemple `["4TIN310U"]`_)
      - Sinon, ajoute une virgule après le guillemet de la dernière UE et refais comme d'habitude (_par exemple `["4TIN310U", "4TIN403U"]`_)
5. À la fin, vérifie que `filterUEs` est correct : **chaque code d'UE est entre guillemets et est séparée par une virgule** (_du genre `"filterUEs": ["4TIN310U", "4TIN403U"]`_)
6. Clique sur `Commit changes...` et sur `Commit changes`

---

## Mettre à jour le fork

Comme dit au dessus :

> Le Fork permettra de rester connecter au repo principal et de recevoir des commits (_nouveauté, maintenance…_)

Pour recevoir les nouveaux commits :

1. Dans l'onglet `Code`, tu verras le bouton `Sync fork`
2. Cela indiquera le statut du fork avec des actions à faire si nécessaire

---

## Faire des suggestions

Je suis prenneur de toute suggestion ! Pour ça :

1. Ouvre le repo original : https://github.com/Kgeek33/EDT_Univ_model
2. Clique sur l'onglet `Issues`
3. Clique sur `New issue` et explique ta suggestion

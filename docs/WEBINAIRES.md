# Créer et partager un webinaire

## En bref

1. Ajoute une ligne dans ta base Notion des événements.
2. Attends 5 minutes au plus : la page apparaît sur le site.
3. Partage le lien `https://donerick.vercel.app/fr/webinars/<slug>`.

Les inscrits reçoivent un e-mail de confirmation, avec le lien de la session et un bouton « Ajouter à mon agenda ». Ils reçoivent ensuite trois rappels : la veille, 1 h avant, et au démarrage.

## Les colonnes Notion

Les colonnes en gras sont indispensables. Les noms doivent être écrits exactement ainsi. Le code accepte aussi l'équivalent anglais (Title, Time, Duration, Link…).

| Colonne | Type Notion | À quoi elle sert |
|---|---|---|
| **Name** | Titre | Titre de la session. |
| **Type** | Sélection | `Webinaire` ou `Masterclass`. Ça décide du lien : `/webinars/…` ou `/masterclass/…`. |
| **Date** | Date | Le jour, sans l'heure : l'heure se met dans la colonne Heure. Si tu actives « Inclure l'heure », c'est l'heure de la Date qui l'emporte : vérifie alors l'heure affichée sur la page. |
| **Slug** | Texte | Le lien public, par exemple `rag-en-production` (minuscules, chiffres et tirets). **Colonne à créer.** Si tu la laisses vide, le lien est fabriqué à partir du titre. |
| **Lien** | Texte | Le lien Meet ou Zoom. Il n'est envoyé que par e-mail, aux inscrits, et n'apparaît jamais sur le site. |
| Status | Sélection | `Active` (publié), `Brouillon` (caché du site) ou `Annulé` (inscriptions fermées, page marquée « Annulé »). |
| Heure | Texte | Heure de début à Cotonou, par exemple `20h00` ou `12:30`. 20:00 si elle est vide. |
| Durée | Texte | Par exemple `1h`, `1h30` ou `90 min`. Sert à l'entrée d'agenda. |
| Subtitle | Texte | Une phrase d'accroche, affichée sous le titre et dans l'aperçu de partage. |
| Description | Texte | Le paragraphe de présentation. Les sauts de ligne sont conservés. |
| Objectifs | Texte | Un objectif par ligne. |
| Programme | Texte | Une étape par ligne, au format `20h00: Introduction`. |
| Prérequis | Texte | Un prérequis par ligne : chacun devient une case à cocher dans le formulaire. Laisse vide pour un webinaire ouvert à tous. |
| Places | Nombre | Nombre maximal d'inscrits. `0` ou vide = illimité. |
| Prix | Texte | `Gratuit` par défaut. |
| Theme, Format | Sélection | Par exemple « IA / Machine Learning », « En ligne ». |
| Intervenant, Titre_Intervenant, Avatar_Intervenant | Texte | L'intervenant. Par défaut : toi, avec ta photo. |
| Email_Objet, Email_Bienvenue, Email_Rappel, Contact | Texte | Personnalisent l'e-mail de confirmation. |

## Gagner du temps avec un modèle Notion

À faire une fois :

1. Dans ta base, clique sur la flèche ▾ à côté de « Nouveau », puis sur « + Nouveau modèle ».
2. Appelle-le « Webinaire du jour ».
3. Pré-remplis ce qui ne change pas : Type = Webinaire, Status = Brouillon, Heure = 20h00, Durée = 1h, Prix = Gratuit, Format = En ligne, Intervenant, Contact.

Ensuite, pour chaque webinaire :

1. « Nouveau » → « Webinaire du jour ».
2. Remplis Name, Date, Slug, Lien et Description.
3. Passe le Status de `Brouillon` à `Active` quand tout est prêt.

Créer la page en brouillon te laisse la préparer à l'avance sans qu'elle soit visible.

## Le déroulé d'un webinaire

- **Publication** : la page est en ligne dans les 5 minutes, sur `/fr/webinars` et sur sa propre adresse. Elle a sa propre image de partage, qui affiche le titre, la date et l'heure.
- **Inscriptions** : elles restent ouvertes jusqu'à l'heure de début. Plusieurs webinaires peuvent être ouverts en même temps, donc tu peux programmer toute ta semaine d'un coup.
- **Rappels** :
  - la veille, 24 h avant (sauf pour les personnes inscrites dans les 3 dernières heures) ;
  - 1 h avant ;
  - au démarrage.
- **Après la session** : la page affiche « Terminé ». La session passe dans « Passées » et dans le bilan des événements de la page Écrits.

## Rendre les rappels fiables (à faire une fois)

Sur l'offre gratuite, Render met le serveur en veille après 15 minutes sans visite. Pendant la veille, les rappels programmés ne partent pas. La solution est un appel externe toutes les 5 minutes, qui garde le serveur éveillé et déclenche les rappels dus.

1. **Sur Render**, dans Environment, ajoute la variable `CRON_SECRET` avec une longue chaîne aléatoire.
2. **Sur [cron-job.org](https://cron-job.org)** (gratuit), crée une tâche :
   - URL : `https://dona-eric.onrender.com/api/send-reminders?secret=<ta valeur de CRON_SECRET>`
   - Fréquence : toutes les 5 minutes.
3. Dans l'historique de cron-job.org, chaque appel doit répondre `202`.

Les appels en trop ne posent aucun problème : chaque rappel est noté en base et n'est jamais envoyé deux fois. En cas d'échec d'envoi, il est retenté jusqu'à 3 fois.

Un service gratuit maintenu éveillé en permanence consomme environ 744 h par mois, sur les 750 h gratuites que Render accorde. Ça passe si c'est ton seul service gratuit sur Render.

## Les liens à connaître

| Page | Lien |
|---|---|
| Toutes les sessions | `https://donerick.vercel.app/fr/webinars` |
| Un webinaire | `https://donerick.vercel.app/fr/webinars/<slug>` |
| Une masterclass | `https://donerick.vercel.app/fr/masterclass/<slug>` |

Les anciens liens `/masterclass/<identifiant-notion>` redirigent automatiquement vers la bonne adresse.

## En cas de problème

- **Le webinaire n'apparaît pas.** Vérifie que le Status n'est pas `Brouillon` et que la Date est remplie, puis attends 5 minutes.
- **Un lien partagé ne marche plus.** Le Slug a probablement été modifié. Ne change plus le Slug d'un webinaire une fois son lien partagé.
- **Deux webinaires ont le même titre.** Le plus ancien garde le lien simple. Les suivants reçoivent la date à la fin, par exemple `live-du-jeudi-2027-01-14`. Pour un lien plus court, remplis le Slug.
- **Les rappels ne partent pas.** Regarde l'historique de cron-job.org, puis les journaux Render. Une ligne commençant par `📧` apparaît pour chaque envoi.

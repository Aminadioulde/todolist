$(document).on('pagecontainershow', function () {
    chargerTaches();
});

// ─── Données (localStorage) ────────────────────────────
function getTaches() {
    return JSON.parse(localStorage.getItem('taches') || '[]');
}

function sauvegarderTaches(taches) {
    localStorage.setItem('taches', JSON.stringify(taches));
}

// ─── Ajouter une tâche ─────────────────────────────────
function ajouterTache() {
    var texte = $('#task').val().trim();
    if (texte === '') return;

    var taches = getTaches();
    taches.push({ texte: texte, terminee: false });
    sauvegarderTaches(taches);

    $('#task').val('');
    afficherTaches();
}

// ─── Réinitialiser SANS confirmation ──────────────────
function reinitialiser() {
    sauvegarderTaches([]);
    afficherTaches();
}

// ─── Affichage ─────────────────────────────────────────
function afficherTaches() {
    var taches = getTaches();

    var enCours   = taches.filter(function(t) { return !t.terminee; });
    var terminees = taches.filter(function(t) { return t.terminee; });

    var $listeEnCours   = $('#listeEnCours');
    var $listeTerminees = $('#listeTerminees');
    var $headerEnCours   = $('#headerEnCours');
    var $headerTerminees = $('#headerTerminees');

    $listeEnCours.empty();
    $listeTerminees.empty();

    // Afficher/masquer les headers selon si la liste est vide
    if (enCours.length > 0) {
        $headerEnCours.show();
        enCours.forEach(function(tache) {
            var index = taches.indexOf(tache);
            creerItem(tache, index, $listeEnCours, false);
        });
    } else {
        $headerEnCours.hide();
    }

    if (terminees.length > 0) {
        $headerTerminees.show();
        terminees.forEach(function(tache) {
            var index = taches.indexOf(tache);
            creerItem(tache, index, $listeTerminees, true);
        });
    } else {
        $headerTerminees.hide();
    }

    $listeEnCours.listview('refresh');
    $listeTerminees.listview('refresh');
}

function chargerTaches() {
    afficherTaches();
}

// ─── Créer un élément li avec swipes ──────────────────
function creerItem(tache, index, $liste, estTerminee) {
    var contenu = estTerminee
        ? '<s>' + tache.texte + '</s>'
        : tache.texte;

    var $li = $('<li>')
        .attr('data-index', index)
        .addClass(estTerminee ? 'tache-terminee' : 'tache-en-cours')
        .html('<a href="#">' + contenu + '</a>');

    // Swipe LEFT → supprimer (sans confirmation)
    $li.on('swipeleft', function(e) {
        e.stopPropagation();
        var idx = parseInt($(this).attr('data-index'));
        var taches = getTaches();
        taches.splice(idx, 1);
        sauvegarderTaches(taches);
        $(this).hide('fast', function() {
            afficherTaches();
        });
    });

    // Swipe RIGHT → basculer entre En cours / Terminées
    $li.on('swiperight', function(e) {
        e.stopPropagation();
        var idx = parseInt($(this).attr('data-index'));
        var taches = getTaches();
        taches[idx].terminee = !taches[idx].terminee;
        sauvegarderTaches(taches);
        afficherTaches();
    });

    $liste.append($li);
}
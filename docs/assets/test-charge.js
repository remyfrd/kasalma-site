/* Test de charge mentale (FR /fr/test-charge-mentale/, EN /en/mental-load-test/).
   Tout se calcule ici, dans le navigateur : rien n'est envoyé ni gardé. */
(function () {
  'use strict';

  var form = document.getElementById('test');
  if (!form) return;
  var en = document.documentElement.lang === 'en';

  var T = en ? {
    options: [['me', 'Me', 1], ['mostly-me', 'Mostly me', 0.75], ['both', 'Both equally', 0.5],
              ['mostly-other', 'Mostly the other', 0.25], ['other', 'The other', 0], ['na', 'Not relevant', null]],
    progress: function (n, t) { return n + (n === 1 ? ' answer' : ' answers') + ' out of ' + t; },
    tooFew: function (min) { return 'Answer at least ' + min + ' questions to see a result.'; },
    score: function (p) { return 'You think of about ' + p + '% of what keeps the household running.'; },
    bands: [
      [75, 'You carry almost all of the mental load',
        'That is a lot for one head. It is not about goodwill: what nobody sees cannot be shared. Making it visible is the first step.'],
      [60, 'You carry the biggest share',
        'The load is shared, but more of it rests on you. The list below shows where to start handing things over.'],
      [40, 'The load is fairly shared',
        'Each of you thinks of a good part of the household. Do the test with the other adult to check you both see it the same way.'],
      [0, 'The other adult carries the biggest share',
        'The other adult thinks of most of the household. Ask them which topics they would like to hand over, and thank them.']
    ],
    shareText: function (p) { return 'I took Kasalma\'s mental load test: I think of ' + p + '% of what keeps our home running. What about you?'; },
    copied: 'Link copied, ready to paste.',
    copyFail: 'Copy this link: '
  } : {
    options: [['moi', 'Moi', 1], ['surtout-moi', 'Surtout moi', 0.75], ['les-deux', 'Les deux autant', 0.5],
              ['surtout-autre', "Surtout l'autre", 0.25], ['autre', "L'autre", 0], ['na', 'Pas concerné', null]],
    progress: function (n, t) { return n + (n > 1 ? ' réponses' : ' réponse') + ' sur ' + t; },
    tooFew: function (min) { return 'Réponds au moins à ' + min + ' questions pour voir un résultat.'; },
    score: function (p) { return 'Tu penses à environ ' + p + ' % de ce qui fait tourner la maison.'; },
    bands: [
      [75, 'Tu portes presque toute la charge mentale',
        "C'est beaucoup pour une seule tête. Ce n'est pas une question de bonne volonté : ce qui ne se voit pas ne peut pas se partager. La rendre visible, c'est le premier pas."],
      [60, "Tu en portes la plus grosse part",
        "La charge est partagée, mais elle repose davantage sur toi. La liste ci-dessous montre par où commencer à confier."],
      [40, 'La charge est plutôt partagée',
        "Chacun pense à une bonne partie de la maison. Faites le test chacun de votre côté pour vérifier que vous le voyez pareil."],
      [0, "L'autre en porte la plus grosse part",
        "L'autre adulte pense à l'essentiel de la maison. Demande-lui quels sujets il ou elle aimerait te confier, et dis-lui merci."]
    ],
    shareText: function (p) { return "J'ai fait le test de charge mentale de Kasalma : je pense à " + p + ' % de ce qui fait tourner la maison. Et toi ?'; },
    copied: 'Lien copié, prêt à coller.',
    copyFail: 'Copie ce lien : '
  };
  var MIN = 8;

  var questions = Array.prototype.slice.call(form.querySelectorAll('fieldset.q'));
  questions.forEach(function (fs, i) {
    var box = fs.querySelector('.opts');
    T.options.forEach(function (o) {
      var id = 'q' + (i + 1) + '-' + o[0];
      var label = document.createElement('label');
      label.className = 'opt' + (o[2] === null ? ' opt-na' : '');
      label.setAttribute('for', id);
      var input = document.createElement('input');
      input.type = 'radio';
      input.name = 'q' + (i + 1);
      input.id = id;
      input.value = o[0];
      label.appendChild(input);
      label.appendChild(document.createTextNode(o[1]));
      box.appendChild(label);
    });
  });

  var progress = document.getElementById(en ? 'progress' : 'avancement');
  var error = document.getElementById(en ? 'error' : 'erreur');
  var result = document.getElementById(en ? 'result' : 'resultat');
  var weight = {};
  T.options.forEach(function (o) { weight[o[0]] = o[2]; });

  function answers() {
    return questions.map(function (fs) {
      var checked = fs.querySelector('input:checked');
      return checked ? checked.value : null;
    });
  }

  form.addEventListener('change', function () {
    var n = answers().filter(Boolean).length;
    progress.textContent = T.progress(n, questions.length);
    if (n >= MIN) error.textContent = '';
  });

  var lastScore = null;
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var a = answers();
    if (a.filter(Boolean).length < MIN) {
      error.textContent = T.tooFew(MIN);
      var first = questions.filter(function (fs) { return !fs.querySelector('input:checked'); })[0];
      if (first) first.querySelector('input').focus();
      return;
    }
    var sum = 0, count = 0, mine = [];
    a.forEach(function (v, i) {
      if (!v || weight[v] === null) return;
      sum += weight[v];
      count += 1;
      if (weight[v] >= 0.75) mine.push(questions[i].querySelector('legend').lastChild.textContent.trim());
    });
    var pct = count ? Math.round((sum / count) * 100) : 50;
    lastScore = pct;
    var band = T.bands.filter(function (b) { return pct >= b[0]; })[0];
    document.getElementById(en ? 'result-title' : 'resultat-titre').textContent = band[1];
    document.getElementById('score').textContent = T.score(pct);
    document.getElementById(en ? 'bar-me' : 'barre-moi').style.width = pct + '%';
    document.getElementById('message').textContent = band[2];
    var list = document.getElementById(en ? 'list-you' : 'liste-toi');
    list.textContent = '';
    mine.forEach(function (text) {
      var li = document.createElement('li');
      li.textContent = text;
      list.appendChild(li);
    });
    document.getElementById(en ? 'on-you' : 'sur-toi').hidden = mine.length === 0;
    result.hidden = false;
    result.focus();
    result.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  document.getElementById(en ? 'restart' : 'recommencer').addEventListener('click', function () {
    form.reset();
    result.hidden = true;
    progress.textContent = T.progress(0, questions.length);
    questions[0].querySelector('input').focus();
  });

  var status = document.getElementById(en ? 'share-status' : 'partage-statut');
  document.getElementById(en ? 'share' : 'partager').addEventListener('click', function () {
    var url = location.origin + location.pathname;
    var text = lastScore === null ? '' : T.shareText(lastScore);
    if (navigator.share) {
      navigator.share({ title: document.title, text: text, url: url }).catch(function () {});
      return;
    }
    var full = (text ? text + ' ' : '') + url;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(full).then(function () { status.textContent = T.copied; },
        function () { status.textContent = T.copyFail + url; });
    } else {
      status.textContent = T.copyFail + url;
    }
  });
})();

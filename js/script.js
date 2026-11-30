'use strict';

document.documentElement.classList.add('js');

function initMenu() {
  var button = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');

  if (!button || !menu) {
    return;
  }

  button.addEventListener('click', function () {
    var isOpen = menu.classList.toggle('open');
    button.setAttribute('aria-expanded', String(isOpen));
  });
}

function initRoutes() {
  var form = document.getElementById('filters');
  var list = document.getElementById('route-list');

  if (!form || !list) {
    return;
  }

  var cards = Array.prototype.slice.call(list.querySelectorAll('.route'));
  var count = document.getElementById('count');
  var empty = document.getElementById('empty');

  var sorters = {
    'name': function (a, b) { return a.dataset.name.localeCompare(b.dataset.name, 'bg'); },
    'km-asc': function (a, b) { return a.dataset.km - b.dataset.km; },
    'km-desc': function (a, b) { return b.dataset.km - a.dataset.km; },
    'gain-desc': function (a, b) { return b.dataset.gain - a.dataset.gain; }
  };

  function update() {
    var query = form.elements['q'].value.trim().toLowerCase();
    var difficulty = form.elements['difficulty'].value;
    var visible = 0;

    cards.slice().sort(sorters[form.elements['sort'].value]).forEach(function (card) {
      var matches = (difficulty === 'all' || card.dataset.difficulty === difficulty) &&
        card.dataset.name.toLowerCase().indexOf(query) !== -1;

      card.hidden = !matches;
      if (matches) {
        visible += 1;
      }
      list.appendChild(card);
    });

    count.textContent = 'Показани: ' + visible + ' от ' + cards.length;
    empty.hidden = visible !== 0;
  }

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', function (event) { event.preventDefault(); });
  form.addEventListener('reset', function () { window.setTimeout(update, 0); });
  update();
}

/* Калкулатор за време, пристигане и вода */
function initPlanner() {
  var form = document.getElementById('hike-form');

  if (!form) {
    return;
  }

  var fields = form.elements;
  var speeds = { leisure: 3.5, standard: 4.5, fast: 5.5 };
  var placeholder = document.getElementById('placeholder');
  var errorBox = document.getElementById('form-error');
  var resultBox = document.getElementById('result-box');
  var note = document.getElementById('out-note');

  function bg(number) {
    return String(number).replace('.', ',');
  }

  function pad(number) {
    return (number < 10 ? '0' : '') + number;
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
    resultBox.hidden = true;
    placeholder.hidden = true;
    note.textContent = '';
  }

  fields['preset'].addEventListener('change', function () {
    var option = fields['preset'].selectedOptions[0];

    if (option && option.dataset.km) {
      fields['distance'].value = option.dataset.km;
      fields['elevation'].value = option.dataset.gain;
    }
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    errorBox.hidden = true;

    // Границите се четат от атрибутите min и max на полетата,
    // така че HTML и JavaScript проверяват едни и същи стойности.
    var checks = [
      [fields['distance'], 'Разстоянието', 'км'],
      [fields['elevation'], 'Денивелацията', 'м'],
      [fields['temperature'], 'Температурата', '°C']
    ];

    for (var i = 0; i < checks.length; i += 1) {
      var input = checks[i][0];
      var value = parseFloat(input.value);
      var min = parseFloat(input.min);
      var max = parseFloat(input.max);

      if (Number.isNaN(value) || value < min || value > max) {
        showError(checks[i][1] + ' трябва да е между ' + bg(min) + ' и ' + bg(max) + ' ' + checks[i][2] + '.');
        return;
      }
    }

    var startParts = fields['start'].value.split(':');
    if (startParts.length !== 2) {
      showError('Въведете час на тръгване.');
      return;
    }

    var distance = parseFloat(fields['distance'].value);
    var elevation = parseFloat(fields['elevation'].value);
    var temperature = parseFloat(fields['temperature'].value);

    // Модел, вдъхновен от правилото на Найсмит: време за разстоянието
    // при избраната скорост плюс един час на всеки 600 м изкачване.
    var hours = distance / speeds[fields['pace'].value] + elevation / 600;
    var minutes = Math.round(hours * 60);

    var factor = 1;
    if (temperature >= 28) {
      factor = 1.35;
    } else if (temperature >= 22) {
      factor = 1.15;
    } else if (temperature <= 5) {
      factor = 0.85;
    }
    var water = (Math.round(Math.max(0.5, hours * 0.35 * factor) * 10) / 10).toFixed(1);

    var arrival = Number(startParts[0]) * 60 + Number(startParts[1]) + minutes;
    var nextDay = arrival >= 1440;
    arrival = arrival % 1440;

    var duration = Math.floor(minutes / 60) > 0
      ? Math.floor(minutes / 60) + ' ч ' + (minutes % 60) + ' мин'
      : minutes + ' мин';

    document.getElementById('out-time').textContent = duration;
    document.getElementById('out-arrival').textContent =
      pad(Math.floor(arrival / 60)) + ':' + pad(arrival % 60) + (nextDay ? ' (на следващия ден)' : '');
    document.getElementById('out-water').textContent = bg(water) + ' л';

    note.textContent = (nextDay || arrival >= 19 * 60)
      ? 'Пристигането е късно вечерта. Тръгнете по-рано или изберете по-кратък маршрут.'
      : 'Моделът е вдъхновен от правилото на Найсмит. Стойностите са примерни и не включват почивки.';

    placeholder.hidden = true;
    resultBox.hidden = false;
  });

  form.addEventListener('reset', function () {
    errorBox.hidden = true;
    resultBox.hidden = true;
    placeholder.hidden = false;
    note.textContent = '';
  });
}

document.addEventListener('DOMContentLoaded', function () {
  initMenu();
  initRoutes();
  initPlanner();
});

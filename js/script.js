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

  var slugByName = {
    'белоградчишки скали': 'belogradchik',
    'черни връх, витоша': 'chernivrah',
    'седемте рилски езера': 'ezera',
    'мальовица, рила': 'malyovitsa',
    'вихрен, пирин': 'vihren',
    'мусала, рила': 'musala'
  };

  var diffRank = {
    'easy': 1,
    'medium': 2,
    'hard': 3
  };

  function resolveCardSlug(card, index) {
    var link = card.querySelector('a[href*="route.html?id="]');
    var targetHref = link ? link.getAttribute('href') : '';
    if (targetHref && targetHref.indexOf('id=') !== -1) {
      return targetHref.split('id=')[1].split('&')[0].trim();
    }
    var nameKey = (card.dataset.name || '').trim().toLowerCase();
    if (slugByName[nameKey]) {
      return slugByName[nameKey];
    }
    var fallbackSlugs = ['chernivrah', 'belogradchik', 'ezera', 'malyovitsa', 'vihren', 'musala'];
    return fallbackSlugs[index] || '';
  }

  function applyCardBackground(card, slug) {
    if (!slug) {
      return;
    }
    var base = 'images/' + slug;
    var candidates = [
      base + '.jpg',
      base + '.jpeg',
      base + '.webp',
      base + '.png',
      base
    ];
    var i = 0;

    function testNext() {
      if (i >= candidates.length) {
        return;
      }
      var candidate = candidates[i];
      i += 1;
      var probe = new Image();
      probe.onload = function () {
        card.style.setProperty('--route-bg', 'url("' + candidate + '")');
      };
      probe.onerror = testNext;
      probe.src = candidate;
    }

    testNext();
  }

  cards.forEach(function (card, index) {
    card.dataset.initialIndex = String(index);
    var slug = resolveCardSlug(card, index);
    applyCardBackground(card, slug);
  });

  var sorters = {
    'default': function (a, b) {
      var ra = diffRank[a.dataset.difficulty] || 99;
      var rb = diffRank[b.dataset.difficulty] || 99;
      if (ra !== rb) {
        return ra - rb;
      }
      return Number(a.dataset.initialIndex) - Number(b.dataset.initialIndex);
    },
    'name': function (a, b) { return a.dataset.name.localeCompare(b.dataset.name, 'bg'); },
    'km-asc': function (a, b) { return a.dataset.km - b.dataset.km; },
    'km-desc': function (a, b) { return b.dataset.km - a.dataset.km; },
    'gain-desc': function (a, b) { return b.dataset.gain - a.dataset.gain; }
  };

  function update() {
    var query = form.elements['q'].value.trim().toLowerCase();
    var difficulty = form.elements['difficulty'].value;
    var sortKey = form.elements['sort'] ? form.elements['sort'].value : 'default';
    var sorter = sorters[sortKey] || sorters['default'];
    var visible = 0;

    cards.slice().sort(sorter).forEach(function (card) {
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

function initRouteGuide() {
  var content = document.getElementById('guide-content');
  var loading = document.getElementById('guide-loading');

  if (!content || !loading) {
    return;
  }

  var guides = {
    belogradchik: {
      title: 'Белоградчишки скали',
      subtitle: 'Разказ на екскурзовода за скалните фигури, крепостта Калето и местните предания.',
      stats: 'Дължина: ~5 км • Изкачване: ~150 м • Надморска височина около 630 м • Трудност: Лесен',
      slug: 'belogradchik',
      caption: 'Червените пясъчникови скали край Белоградчик и крепостните стени.',
      story: 'Добре дошли при Белоградчишките скали! Пред нас са скални форми, оформяни в продължение на стотици милиони години от утайки, споени с железни оксиди — именно те дават характерния червеникав оттенък. Когато вървиш между тях, бързо разбираш защо древните строители са използвали скалите като естествена стена за крепостта Калето и защо всяко образувание си има своя история.',
      facts: [
        'Популярните фигури носят образни имена като Адам и Ева, Мадоната, Ученичката, Конника и Монасите.',
        'Крепостта Калето съчетава природните скални масиви с доизградени каменни стени и бастиони.',
        'Маршрутът е кратък и приятен, но по откритите скали при мокро време може да бъде хлъзгаво.'
      ],
      tip: 'Подходящо е за спокойна разходка и снимки — вземи удобни обувки с добро сцепление и вода.',
      lat: 43.624,
      lon: 22.683,
      elev: 630,
      preset: 'belogradchik'
    },
    chernivrah: {
      title: 'Черни връх, Витоша',
      subtitle: 'Разказ на екскурзовода за най-високия връх на Витоша и метеорологичната станция.',
      stats: 'Дължина: ~12 км • Изкачване: ~500 м • Височина: 2290 м • Трудност: Лесен към среден',
      slug: 'chernivrah',
      caption: 'Високопланинското плато на Витоша и върхът на 2290 м.',
      story: 'Намираме се на Черни връх — най-високата точка на Витоша (2290 м). Оттук в ясен ден се вижда огромна част от Софийското поле, Стара планина и Рила. На върха още от 1935 г. работи метеорологична станция, а мястото е част от Стоте национални туристически обекта.',
      facts: [
        'Времето горе се сменя рязко — дори в слънчев ден на билото често духа хладен вятър.',
        'Маршрутът е широк и добре познат, но изисква внимание в участъците с каменни морени и сняг.',
        'На върха има възможност за подслон и топъл чай според сезона.'
      ],
      tip: 'Вземи ветровка или полар дори през по-топлите месеци, защото на 2290 м винаги е по-хладно от града.',
      lat: 42.565,
      lon: 23.279,
      elev: 2290,
      preset: 'chernivrah'
    },
    ezera: {
      title: 'Седемте рилски езера',
      subtitle: 'Разказ на екскурзовода за ледниковия циркус и стъпаловидно разположените езера.',
      stats: 'Дължина: ~10 км • Изкачване: ~450 м • Височина до ~2535 м • Трудност: Среден',
      slug: 'ezera',
      caption: 'Ледников циркус в Северозападна Рила с гледки към езерата.',
      story: 'Добре дошли в циркуса на Седемте рилски езера! Всяко езеро носи име, свързано с формата или особеността му — Сълзата, Окото, Бъбрека, Близнака, Трилистника, Рибното и Долното езеро. Водата им се прелива от по-високите към по-ниските чрез малки потоци.',
      facts: [
        'Най-дълбоко е Окото, а най-популярната панорамна гледка често е от района над Бъбрека.',
        'Циркусът е силно открит — слънцето пече силно, а вятърът по ръбовете може да е осезаем.',
        'Важно е да се спазва маркираната пътека, за да се пази крехката високопланинска растителност.'
      ],
      tip: 'Тръгни по-рано през деня и носи слънцезащита, шапка и достатъчно вода.',
      lat: 42.203,
      lon: 23.318,
      elev: 2535,
      preset: 'ezera'
    },
    malyovitsa: {
      title: 'Мальовица, Рила',
      subtitle: 'Разказ на екскурзовода за алпийския дух на Северозападна Рила.',
      stats: 'Дължина: ~11 км • Изкачване: ~800 м • Височина: 2729 м • Трудност: Среден към труден',
      slug: 'malyovitsa',
      caption: 'Скалистият масив на Мальовица в Северозападна Рила.',
      story: 'Мальовица (2729 м) е един от най-емблематичните върхове в българския планинарски свят. Районът е свързан с историята на българския алпинизъм и планинското спасяване, а самият връх има характерен, стръмен и запомнящ се силует.',
      facts: [
        'Изкачването е по-стръмно от класическа разходка и изисква добра физическа форма.',
        'От района се откриват силни гледки към Урдиния циркус и съседните рилски върхове.',
        'При мъгла или силен вятър ориентацията по скалните участъци изисква повишено внимание.'
      ],
      tip: 'Следи прогнозата за вятър и облачност и не подценявай времето за слизане.',
      lat: 42.172,
      lon: 23.374,
      elev: 2729,
      preset: 'malyovitsa'
    },
    vihren: {
      title: 'Вихрен, Пирин',
      subtitle: 'Разказ на екскурзовода за мраморния първенец на Северен Пирин.',
      stats: 'Дължина: ~14 км • Изкачване: ~1100 м • Височина: 2914 м • Трудност: Труден',
      slug: 'vihren',
      caption: 'Връх Вихрен (2914 м) — суров и величествен мраморен връх в Пирин.',
      story: 'Вихрен (2914 м) е вторият по височина връх в България и най-високият в Пирин. Мраморният му релеф, оформен от ледници, създава усещане за истинска високопланинска експедиция още от подножието.',
      facts: [
        'Сериозната денивелация и скалистият терен правят маршрута подходящ за подготвени туристи.',
        'От върха се вижда характерното било към Кончето и дълбоките циркуси на Пирин.',
        'Ранното тръгване помага да избегнеш следобедните промени на времето и превалявания.'
      ],
      tip: 'Предвиди повече вода, стабилни обувки и ранен час на тръгване.',
      lat: 41.768,
      lon: 23.496,
      elev: 2914,
      preset: 'vihren'
    },
    musala: {
      title: 'Мусала, Рила',
      subtitle: 'Разказ на екскурзовода за най-високия връх на Балканския полуостров.',
      stats: 'Дължина: ~17 км • Изкачване: ~1000 м • Височина: 2925 м • Трудност: Труден',
      slug: 'musala',
      caption: 'Връх Мусала (2925 м) — най-високата точка на Балканите.',
      story: 'Добре дошли на Мусала — 2925 метра над морското равнище, най-високият връх на Балканския полуостров. Горе се намира високопланинска метеорологична станция, а в ясно време хоризонтът обхваща огромна част от България.',
      facts: [
        'Заради височината и дължината на прехода маршрутът изисква добра кондиция и разчет на времето.',
        'Температурите на близо 3000 м често са значително по-ниски, отколкото в низините.',
        'На връщане коленете и мускулите понасят сериозно натоварване при дългото спускане.'
      ],
      tip: 'Тръгни рано, следи часа за връщане и дръж топла дреха винаги под ръка.',
      lat: 42.179,
      lon: 23.585,
      elev: 2925,
      preset: 'musala'
    }
  };

  var params = new URLSearchParams(window.location.search);
  var id = params.get('id');
  var data = guides[id] || guides.belogradchik;
  var slug = data.slug || 'belogradchik';

  document.title = 'Планински пътеки: ' + data.title;
  document.getElementById('guide-title').textContent = data.title;
  document.getElementById('guide-subtitle').textContent = data.subtitle;
  document.getElementById('guide-stats').textContent = data.stats;
  document.getElementById('guide-story').textContent = data.story;
  document.getElementById('guide-tip').textContent = data.tip;
  document.getElementById('guide-caption').textContent = data.caption;
  document.getElementById('guide-art-label').textContent = data.title;
  document.getElementById('guide-art-sub').textContent = data.caption;
  document.getElementById('guide-plan-link').href = 'planner.html?preset=' + encodeURIComponent(data.preset);

  var factsList = document.getElementById('guide-facts');
  factsList.innerHTML = '';
  data.facts.forEach(function (fact) {
    var li = document.createElement('li');
    li.textContent = fact;
    factsList.appendChild(li);
  });

  var photoEl = document.getElementById('guide-photo');
  var fallbackEl = document.getElementById('guide-fallback-art');
  var basePath = 'images/' + slug;
  var candidates = [
    basePath + '.jpg',
    basePath + '.jpeg',
    basePath + '.webp',
    basePath + '.png',
    basePath
  ];

  if (photoEl && fallbackEl) {
    var idx = 0;
    photoEl.alt = data.title;

    function tryNextCandidate() {
      if (idx >= candidates.length) {
        photoEl.hidden = true;
        fallbackEl.hidden = false;
        return;
      }
      var currentSrc = candidates[idx];
      idx += 1;
      photoEl.src = currentSrc;
    }

    photoEl.addEventListener('load', function () {
      photoEl.hidden = false;
      fallbackEl.hidden = true;
    });

    photoEl.addEventListener('error', function () {
      tryNextCandidate();
    });

    tryNextCandidate();
  }

  var weatherBtn = document.getElementById('guide-weather-btn');
  var weatherOut = document.getElementById('guide-weather');
  if (weatherBtn && weatherOut) {
    weatherBtn.addEventListener('click', function () {
      weatherBtn.disabled = true;
      weatherOut.textContent = 'Зареждам времето за ' + data.title + '...';

      var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + data.lat +
        '&longitude=' + data.lon +
        '&elevation=' + data.elev +
        '&current=temperature_2m,apparent_temperature,wind_speed_10m';

      fetch(url)
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (resData) {
          var c = resData && resData.current;
          if (!c || typeof c.temperature_2m !== 'number') throw new Error('No data');
          var t = String(Math.round(c.temperature_2m)).replace('.', ',');
          var f = typeof c.apparent_temperature === 'number'
            ? String(Math.round(c.apparent_temperature)).replace('.', ',')
            : null;
          var w = typeof c.wind_speed_10m === 'number' ? Math.round(c.wind_speed_10m) : null;
          weatherOut.textContent = 'Сега (' + data.elev + ' м): ' + t + ' °C' +
            (f !== null ? ' (усеща се ' + f + ' °C)' : '') +
            (w !== null ? ', вятър ~' + w + ' км/ч.' : '.');
        })
        .catch(function () {
          weatherOut.textContent = 'Не успях да заредя времето в момента.';
        })
        .finally(function () {
          weatherBtn.disabled = false;
        });
    });
  }

  window.setTimeout(function () {
    loading.hidden = true;
    content.hidden = false;
  }, 180);
}

function initWeatherTicker() {
  var track = document.getElementById('weather-ticker-track');
  if (!track) {
    return;
  }

  var places = [
    { name: 'Черни връх (2290 м)', lat: 42.565, lon: 23.279, elev: 2290 },
    { name: 'Белоградчик (630 м)', lat: 43.624, lon: 22.683, elev: 630 },
    { name: 'Седемте рилски езера (2535 м)', lat: 42.203, lon: 23.318, elev: 2535 },
    { name: 'Мальовица (2729 м)', lat: 42.172, lon: 23.374, elev: 2729 },
    { name: 'Вихрен (2914 м)', lat: 41.768, lon: 23.496, elev: 2914 },
    { name: 'Мусала (2925 м)', lat: 42.179, lon: 23.585, elev: 2925 }
  ];

  Promise.all(
    places.map(function (place) {
      var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + place.lat +
        '&longitude=' + place.lon +
        '&elevation=' + place.elev +
        '&current=temperature_2m,wind_speed_10m';

      return fetch(url)
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (data) {
          var c = data && data.current;
          if (!c || typeof c.temperature_2m !== 'number') {
            return place.name + ': н/д';
          }
          var temp = String(Math.round(c.temperature_2m)).replace('.', ',');
          var wind = typeof c.wind_speed_10m === 'number'
            ? ' • вятър ~' + Math.round(c.wind_speed_10m) + ' км/ч'
            : '';
          return place.name + ': ' + temp + ' °C' + wind;
        })
        .catch(function () {
          return place.name + ': няма връзка';
        });
    })
  ).then(function (items) {
    var combined = items.concat(items);
    track.innerHTML = '';
    combined.forEach(function (text) {
      var span = document.createElement('span');
      span.className = 'ticker-item';
      span.textContent = text;
      track.appendChild(span);
    });
  });
}

/* Калкулатор за време, пристигане, вода, планинска прогноза и съветник */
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
  var adviceBox = document.getElementById('out-advice');
  var weatherBtn = document.getElementById('fetch-weather');
  var weatherStatus = document.getElementById('weather-status');

  /* Координати и реална надморска височина за районите */
  var coordsByPreset = {
    chernivrah: { lat: 42.565, lon: 23.279, elev: 2290, label: 'Черни връх, Витоша (2290 м)' },
    belogradchik: { lat: 43.624, lon: 22.683, elev: 630, label: 'Белоградчик (630 м)' },
    ezera: { lat: 42.203, lon: 23.318, elev: 2535, label: 'Седемте рилски езера (2535 м)' },
    malyovitsa: { lat: 42.172, lon: 23.374, elev: 2729, label: 'Мальовица, Рила (2729 м)' },
    vihren: { lat: 41.768, lon: 23.496, elev: 2914, label: 'Вихрен, Пирин (2914 м)' },
    musala: { lat: 42.179, lon: 23.585, elev: 2925, label: 'Мусала, Рила (2925 м)' }
  };

  var lastWindKmh = null;

  function bg(number) {
    return String(number).replace('.', ',');
  }

  function pad(number) {
    return (number < 10 ? '0' : '') + number;
  }

  function describeWeather(code) {
    if (code === 0) return 'ясно';
    if (code === 1 || code === 2) return 'предимно слънчево / разкъсана облачност';
    if (code === 3) return 'облачно';
    if (code === 45 || code === 48) return 'мъгла / ниска облачност';
    if (code >= 51 && code <= 67) return 'дъжд / ръмеж';
    if (code >= 71 && code <= 77) return 'сняг';
    if (code >= 80 && code <= 82) return 'краткотрайни превалявания';
    if (code >= 85 && code <= 86) return 'снеговалежи';
    if (code >= 95) return 'гръмотевична дейност';
    return 'променливо';
  }

  function getHourIndexForTime(times, hhmm) {
    if (!Array.isArray(times) || !hhmm || hhmm.indexOf(':') === -1) {
      return -1;
    }
    var targetHour = pad(parseInt(hhmm.split(':')[0], 10));
    var nowIsoPrefix = new Date().toISOString().slice(0, 10);

    for (var i = 0; i < times.length; i += 1) {
      var item = times[i];
      if (item.indexOf(nowIsoPrefix) === 0 && item.slice(11, 13) === targetHour) {
        return i;
      }
    }
    for (var j = 0; j < times.length; j += 1) {
      if (times[j].slice(11, 13) === targetHour) {
        return j;
      }
    }
    return -1;
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
    resultBox.hidden = true;
    placeholder.hidden = true;
    note.textContent = '';
    if (adviceBox) {
      adviceBox.textContent = '';
    }
  }

  fields['preset'].addEventListener('change', function () {
    var option = fields['preset'].selectedOptions[0];

    if (option && option.dataset.km) {
      fields['distance'].value = option.dataset.km;
      fields['elevation'].value = option.dataset.gain;
    }
  });

  var params = new URLSearchParams(window.location.search);
  var initialPreset = params.get('preset');
  if (initialPreset && fields['preset']) {
    fields['preset'].value = initialPreset;
    fields['preset'].dispatchEvent(new Event('change'));
  }

  if (weatherBtn && weatherStatus) {
    weatherBtn.addEventListener('click', function () {
      var place = coordsByPreset[fields['preset'].value] || {
        lat: 42.6977,
        lon: 23.3219,
        elev: 550,
        label: 'София / общ район (550 м)'
      };

      weatherBtn.disabled = true;
      weatherStatus.textContent = 'Зареждам прогноза за ' + place.label + '...';

      var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + place.lat +
        '&longitude=' + place.lon +
        '&elevation=' + place.elev +
        '&current=temperature_2m,apparent_temperature,wind_speed_10m,weather_code' +
        '&hourly=temperature_2m,wind_speed_10m,weather_code' +
        '&timezone=auto';

      fetch(url)
        .then(function (response) {
          if (!response.ok) {
            throw new Error('HTTP ' + response.status);
          }
          return response.json();
        })
        .then(function (data) {
          var current = data && data.current;
          if (!current || typeof current.temperature_2m !== 'number') {
            throw new Error('Липсват данни');
          }

          var tempRounded = Math.round(current.temperature_2m);
          var feelsRounded = typeof current.apparent_temperature === 'number'
            ? Math.round(current.apparent_temperature)
            : null;
          var windRounded = typeof current.wind_speed_10m === 'number'
            ? Math.round(current.wind_speed_10m)
            : null;
          var condition = describeWeather(current.weather_code);

          lastWindKmh = windRounded;
          fields['temperature'].value = tempRounded;

          var summary = place.label + ': ' + bg(tempRounded) + ' °C' +
            (feelsRounded !== null ? ' (усеща се ' + bg(feelsRounded) + ' °C)' : '') +
            ', ' + condition +
            (windRounded !== null ? ', вятър ~' + windRounded + ' км/ч' : '') +
            '. Попълнено в температурата.';

          var hourly = data && data.hourly;
          var startIdx = hourly ? getHourIndexForTime(hourly.time, fields['start'].value) : -1;
          if (startIdx !== -1 && hourly.temperature_2m && typeof hourly.temperature_2m[startIdx] === 'number') {
            var hTemp = Math.round(hourly.temperature_2m[startIdx]);
            var hWind = (hourly.wind_speed_10m && typeof hourly.wind_speed_10m[startIdx] === 'number')
              ? Math.round(hourly.wind_speed_10m[startIdx])
              : null;
            summary += ' Около ' + fields['start'].value.slice(0, 5) + ' ч: ~' + bg(hTemp) + ' °C' +
              (hWind !== null ? ', вятър ~' + hWind + ' км/ч.' : '.');
          }

          weatherStatus.textContent = summary;
        })
        .catch(function () {
          weatherStatus.textContent = 'Няма връзка с прогнозата в момента. Можеш да въведеш температурата ръчно.';
        })
        .finally(function () {
          weatherBtn.disabled = false;
        });
    });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    errorBox.hidden = true;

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
      : 'Моделът е вдъхновен от правилото на Найсмит. Стойностите са ориентировъчни и не включват почивки.';

    if (adviceBox) {
      var tips = [];
      if (temperature >= 26) {
        tips.push('По-топло време — носи повече вода и избягвай най-горещите часове.');
      } else if (temperature <= 5) {
        tips.push('Ниски температури — предвиди топли слоеве, шапка и ръкавици.');
      }
      if (lastWindKmh !== null && lastWindKmh >= 35) {
        tips.push('Силен вятър в района (~' + bg(lastWindKmh) + ' км/ч) — внимавай по откритите била и върховете.');
      }
      if (elevation >= 800) {
        tips.push('По-голяма денивелация — пази равномерно темпо по изкачването.');
      }
      if (nextDay || arrival >= 18 * 60) {
        tips.push('Връщането е късно — съобрази го с дневната светлина и фенерче.');
      }
      adviceBox.textContent = tips.length > 0 ? 'Съвет: ' + tips.join(' ') : '';
    }

    placeholder.hidden = true;
    resultBox.hidden = false;
  });

  form.addEventListener('reset', function () {
    lastWindKmh = null;
    errorBox.hidden = true;
    resultBox.hidden = true;
    placeholder.hidden = false;
    note.textContent = '';
    if (adviceBox) {
      adviceBox.textContent = '';
    }
    if (weatherStatus) {
      weatherStatus.textContent = 'Избери готов маршрут и натисни бутона за прогноза.';
    }
  });
}

document.addEventListener('DOMContentLoaded', function () {
  initMenu();
  initWeatherTicker();
  initRoutes();
  initRouteGuide();
  initPlanner();
});
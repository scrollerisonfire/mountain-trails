document.addEventListener("DOMContentLoaded", function () {
  initDifficultyFilter();
  initHikeCalculator();
});

function initDifficultyFilter() {
  var buttons = document.querySelectorAll(".filter-btn");
  var cards = document.querySelectorAll(".route-card");
  var countEl = document.getElementById("routes-count");

  if (!buttons.length || !cards.length) {
    return;
  }

  if (countEl) {
    countEl.setAttribute("aria-live", "polite");
  }

  function setPressed(activeButton) {
    buttons.forEach(function (btn) {
      var isActive = btn === activeButton;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
  }

  function applyFilter(selectedDifficulty) {
    var visibleCount = 0;

    cards.forEach(function (card) {
      var cardDifficulty = card.getAttribute("data-difficulty");
      var matches = selectedDifficulty === "all" || cardDifficulty === selectedDifficulty;

      if (matches) {
        card.classList.remove("hidden");
        visibleCount += 1;
      } else {
        card.classList.add("hidden");
      }
    });

    if (countEl) {
      countEl.textContent = "Показани маршрути: " + visibleCount + " от " + cards.length;
    }
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      setPressed(button);
      applyFilter(button.getAttribute("data-difficulty"));
    });
  });

  var initialButton = document.querySelector(".filter-btn.active") || buttons[0];
  setPressed(initialButton);
  applyFilter(initialButton.getAttribute("data-difficulty") || "all");
}

function initHikeCalculator() {
  var form = document.getElementById("hike-form");
  var resetBtn = document.getElementById("reset-btn");

  if (!form) {
    return;
  }

  var distanceInput = document.getElementById("distance-km");
  var elevationInput = document.getElementById("elevation-m");
  var paceSelect = document.getElementById("pace-level");
  var tempInput = document.getElementById("temperature-c");

  var placeholderEl = document.getElementById("result-placeholder");
  var resultBox = document.getElementById("result-box");
  var timeOutput = document.getElementById("estimated-time");
  var waterOutput = document.getElementById("recommended-water");
  var notesOutput = document.getElementById("result-notes");
  var errorEl = document.getElementById("form-error");

  var paceSpeeds = {
    leisure: 3.5,
    standard: 4.5,
    fast: 5.5
  };

  // Границите се четат от атрибутите min и max на полетата във формата,
  // така че HTML и JavaScript винаги проверяват едни и същи стойности.
  function readLimits(input) {
    return { min: parseFloat(input.min), max: parseFloat(input.max) };
  }

  function inRange(value, limits) {
    return !Number.isNaN(value) && value >= limits.min && value <= limits.max;
  }

  function bg(number) {
    return String(number).replace(".", ",");
  }

  function formatDuration(totalHours) {
    var totalMinutes = Math.round(totalHours * 60);
    var hours = Math.floor(totalMinutes / 60);
    var minutes = totalMinutes % 60;

    if (hours === 0) {
      return minutes + " мин";
    }
    return hours + " ч " + minutes + " мин";
  }

  function showError(message) {
    errorEl.textContent = message;
    errorEl.classList.remove("hidden");
    resultBox.classList.add("hidden");
    placeholderEl.classList.add("hidden");
  }

  function clearError() {
    errorEl.textContent = "";
    errorEl.classList.add("hidden");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearError();

    var distance = parseFloat(distanceInput.value);
    var elevation = parseFloat(elevationInput.value);
    var temperature = parseFloat(tempInput.value);
    var paceKey = paceSelect.value;
    var baseSpeed = paceSpeeds[paceKey] || 4.5;

    var distanceLimits = readLimits(distanceInput);
    var elevationLimits = readLimits(elevationInput);
    var temperatureLimits = readLimits(tempInput);

    if (!inRange(distance, distanceLimits)) {
      showError("Разстоянието трябва да е между " + bg(distanceLimits.min) +
        " и " + bg(distanceLimits.max) + " км.");
      return;
    }

    if (!inRange(elevation, elevationLimits)) {
      showError("Денивелацията трябва да е между " + bg(elevationLimits.min) +
        " и " + bg(elevationLimits.max) + " м.");
      return;
    }

    if (!inRange(temperature, temperatureLimits)) {
      showError("Температурата трябва да е между " + bg(temperatureLimits.min) +
        "°C и " + bg(temperatureLimits.max) + "°C.");
      return;
    }

    // Модел, вдъхновен от правилото на Найсмит: време за разстоянието при избраната
    // базова скорост плюс един час на всеки 600 м изкачване.
    var totalHours = (distance / baseSpeed) + (elevation / 600);

    var tempFactor = 1.0;
    if (temperature >= 28) {
      tempFactor = 1.35;
    } else if (temperature >= 22) {
      tempFactor = 1.15;
    } else if (temperature <= 5) {
      tempFactor = 0.85;
    }

    var liters = Math.max(0.5, totalHours * 0.35 * tempFactor);
    var roundedLiters = (Math.round(liters * 10) / 10).toFixed(1);

    placeholderEl.classList.add("hidden");
    resultBox.classList.remove("hidden");

    timeOutput.textContent = formatDuration(totalHours);
    waterOutput.textContent = roundedLiters + " л";
    notesOutput.textContent =
      "Моделът е вдъхновен от правилото на Найсмит. Стойностите са примерни и не включват " +
      "по-дълги почивки, пресечен терен или индивидуални нужди.";
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      clearError();
      resultBox.classList.add("hidden");
      placeholderEl.classList.remove("hidden");
    });
  }
}

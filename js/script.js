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
      var difficulty = button.getAttribute("data-difficulty");

      buttons.forEach(function (btn) {
        btn.classList.remove("active");
      });
      button.classList.add("active");

      applyFilter(difficulty);
    });
  });

  applyFilter("all");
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

    if (Number.isNaN(distance) || distance <= 0) {
      showError("Моля, въведете валидно разстояние, по-голямо от 0 км.");
      return;
    }

    if (Number.isNaN(elevation) || elevation < 0) {
      showError("Моля, въведете валидна положителна денивелация (0 или повече метра).");
      return;
    }

    if (Number.isNaN(temperature) || temperature < -25 || temperature > 50) {
      showError("Моля, въведете реалистична температура между -25°C и 50°C.");
      return;
    }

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
      "Стойностите са примерни и не включват по-дълги почивки, пресечен терен или индивидуални нужди.";
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      clearError();
      resultBox.classList.add("hidden");
      placeholderEl.classList.remove("hidden");
    });
  }
}

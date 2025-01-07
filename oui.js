// Gestion du toggle
const toggle = document.getElementById("spider-toggle");
const toggleLabel = document.getElementById("toggle-label");
const spiderChartContainer = document.getElementById("spider-chart-container");
const spiderChartCompare = document.getElementById("spider-chart-compare");

// Variables pour suivre les utilisateurs sélectionnés
let selectedUsers = [];

// Bascule du mode comparatif
toggle.addEventListener("change", () => {
  if (toggle.checked) {
    toggleLabel.textContent = "Mode Comparaison activé";
    spiderChartCompare.style.display = "block";
    selectedUsers = [];
  } else {
    toggleLabel.textContent = "Mode Comparaison désactivé";
    spiderChartCompare.style.display = "none";
    selectedUsers = [];
    d3.select("#spider-chart").selectAll("*").remove();
  }
});

// Gestion de la sélection des utilisateurs
document.querySelectorAll(".circle").forEach((circle) => {
  circle.addEventListener("click", function () {
    const userId = this.id;

    if (toggle.checked) {
      // Mode comparaison : sélectionner deux utilisateurs max
      if (!selectedUsers.includes(userId)) {
        selectedUsers.push(userId);
      }
      if (selectedUsers.length > 2) {
        alert("Vous ne pouvez sélectionner que deux utilisateurs.");
        selectedUsers.pop();
      }

      if (selectedUsers.length === 2) {
        loadSpiderCharts(selectedUsers);
      }
    } else {
      // Mode par défaut : un seul utilisateur
      selectedUsers = [userId];
      loadSpiderChart(userId, "#spider-chart");
    }
  });
});

// Chargement d'un seul Spider Chart
function loadSpiderChart(userId, container) {
  const filePath = `Data/${userId}/Enriched_Streaming_History.json`;

  d3.json(filePath)
    .then((data) => {
      const genreCounts = calculateGenreCounts(data);
      const percentageData = calculatePercentageByPeriod(genreCounts);

      d3.select(container).selectAll("*").remove();
      createSpiderChart(percentageData, container);
    })
    .catch((error) => console.error("Erreur chargement des données:", error));
}

// Chargement de deux Spider Charts
function loadSpiderCharts(userIds) {
  d3.select("#spider-chart").selectAll("*").remove();
  d3.select("#spider-chart-compare").selectAll("*").remove();

  userIds.forEach((userId, index) => {
    const container = index === 0 ? "#spider-chart" : "#spider-chart-compare";
    loadSpiderChart(userId, container);
  });
}

// Calcul des genres et périodes
function calculateGenreCounts(data) {
  const genreCounts = {};

  data.forEach((entry) => {
    if (entry.genres && entry.ts) {
      const period = getPeriod(entry.ts);
      if (period !== "unknown") {
        entry.genres.forEach((genre) => {
          if (!genreCounts[genre]) genreCounts[genre] = {};
          genreCounts[genre][period] =
            (genreCounts[genre][period] || 0) + 1;
        });
      }
    }
  });

  return genreCounts;
}

// Création des Spider Charts
function createSpiderChart(data, container) {
  const width = 800;
  const height = 400;
  const radius = Math.min(width, height) / 2;
  const levels = 5;

  const max = maxValue(data);

  const svg = d3
    .select(container)
    .append("svg")
    .attr("width", width + 100)
    .attr("height", height + 100)
    .append("g")
    .attr(
      "transform",
      `translate(${(width + 100) / 2}, ${(height + 100) / 2})`
    );

  const angleSlice = (Math.PI * 2) / data[0].values.length;

  const radialScale = d3.scaleLinear().domain([0, max]).range([0, radius]);

  // Dessin des grilles
  for (let level = 1; level <= levels; level++) {
    const levelFactor = (radius / levels) * level;
    svg
      .append("circle")
      .attr("r", levelFactor)
      .attr("fill", "none")
      .attr("stroke", "#ccc");
  }

  // Dessin des axes
  data[0].values.forEach((d, i) => {
    const angle = angleSlice * i;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    svg
      .append("line")
      .attr("x1", 0)
      .attr("y1", 0)
      .attr("x2", x)
      .attr("y2", y)
      .attr("stroke", "#ccc");
  });

  // Création des zones
  data.forEach((d) => {
    const pathData = d.values
      .map((v, i) => {
        const angle = angleSlice * i;
        const x = Math.cos(angle) * radialScale(v.value);
        const y = Math.sin(angle) * radialScale(v.value);
        return [x, y];
      })
      .join(" L ");

    svg
      .append("path")
      .attr("d", `M ${pathData} Z`)
      .attr("fill", "rgba(74, 20, 140, 0.3)")
      .attr("stroke", "#4a148c")
      .attr("stroke-width", 2);
  });
}

// Obtenir la période
function getPeriod(date) {
  // Logique de détermination de période
  return "period"; // Exemple
}

// Calcul de la valeur maximale
function maxValue(data) {
  return Math.max(...data.map((d) => Math.max(...d.values.map((v) => v.value))));
}

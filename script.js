d3.json("").then(function(data) {
    const genreCounts = {};

    data.forEach(entry => {
      if (entry.genres) {
        entry.genres.forEach(genre => {
          genreCounts[genre] = (genreCounts[genre] || 0) + 1;
        });
      }
    });
  
    
    const donutData = Object.entries(genreCounts).map(([category, value]) => ({
      category,
      value
    }));
      

  });
  
  

const donutData = [
    { category: "Pop", value: 30 },
    { category: "Rock", value: 20 },
    { category: "Jazz", value: 15 },
    { category: "Hip-hop", value: 35 }
  ];
  
  
  function createDonutChart(data) {
    const width = 300; // Largeur du graphique
    const height = Math.min(500, width / 2);
    const outerRadius = height / 2 - 10;
    const innerRadius = outerRadius * 0.75;
    const color = d3.scaleOrdinal(d3.schemeCategory10); // Palette de couleurs
  
  
    const svg = d3.select("#donut")
      .attr("viewBox", [-width / 2, -height / 2, width, height]);
  
  
    const arc = d3.arc()
      .innerRadius(innerRadius)
      .outerRadius(outerRadius);
  
    const pie = d3.pie()
      .sort(null)
      .value((d) => d.value);
  
  
    const path = svg.datum(data).selectAll("path")
      .data(pie)
      .join("path")
      .attr("fill", (d, i) => color(d.data.category))
      .attr("d", arc)
      .each(function(d) { this._current = d; }); // Stocker les angles initiaux
  
  
    function change(newDataKey) {
      pie.value((d) => d[newDataKey]);
      path.data(pie); // Calcul des nouveaux angles
      path.transition().duration(750).attrTween("d", arcTween); // Mise à jour des arcs
    }
  
  
    function arcTween(a) {
      const i = d3.interpolate(this._current, a);
      this._current = i(0);
      return (t) => arc(i(t));
    }
  
  
    return Object.assign(svg.node(), { change });
  }
  
  
  createDonutChart(donutData);
 
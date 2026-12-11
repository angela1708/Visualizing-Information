/* global d3 */

var allData = [];

var width = 600,
    height = 600,
    radius = 250;

var color = d3.scale.category10();

var svg = d3.select("#chart")
    .append("svg")
    .attr("width", width)
    .attr("height", height)
    .append("g")
    .attr("transform", "translate(300,300)");

var arc = d3.svg.arc()
    .innerRadius(120)
    .outerRadius(radius);

var pie = d3.layout.pie()
    .sort(null)
    .value(function(d) {
        return d.count;
    });

d3.csv("Global_Music_Streaming_Listener_Preferences.csv",
    function(error, data) {

    if (error) {
        console.log("Error loading CSV:", error);
        d3.select("#result").text("Error loading dataset.");
        return;
    }

    allData = data;

    var countries = d3.set(data.map(function(d) {
        return d["Country"];
    })).values().sort();

    d3.select("#country")
        .selectAll("option.country-option")
        .data(countries)
        .enter()
        .append("option")
        .attr("class", "country-option")
        .attr("value", function(d) {
            return d;
        })
        .text(function(d) {
            return d;
        });


    var platforms = d3.set(data.map(function(d) {
        return d["Streaming Platform"];
    })).values().sort();

    color.domain(platforms);

    var legend = d3.select("#legend")
        .selectAll(".legend-item")
        .data(platforms)
        .enter()
        .append("div")
        .attr("class", "legend-item");

    legend.append("span")
        .attr("class", "legend-color")
        .style("background", function(d) {
            return color(d);
        });

    legend.append("span")
        .text(function(d) {
            return d;
        });

    drawChart();

});


function drawChart() {

    svg.selectAll("*").remove();

    var subscription = d3.select("#subscription").property("value");
    var country = d3.select("#country").property("value");

    var filtered = allData.filter(function(d) {

        return (subscription === "All" ||
            d["Subscription Type"] === subscription) &&

            (country === "All" ||
            d["Country"] === country);

    });

    var nested = d3.nest()
        .key(function(d) {
            return d["Streaming Platform"];
        })
        .rollup(function(v) {
            return v.length;
        })
        .entries(filtered);

    var chartData = nested.map(function(d) {
        return {
            name: d.key,
            count: d.values
        };
    });

    chartData.sort(function(a, b) {
        return b.count - a.count;
    });

    var total = d3.sum(chartData, function(d) {
        return d.count;
    });

    if (total === 0) {
        svg.append("text")
            .attr("text-anchor", "middle")
            .text("No data available");

        d3.select("#result").text("No users found.");
        return;
    }

    svg.selectAll(".slice")
        .data(pie(chartData))
        .enter()
        .append("path")
        .attr("class", "slice")
        .attr("d", arc)
        .style("fill", function(d) {
            return color(d.data.name);
        })
        .on("mouseover", function(d) {

            svg.select("#center")
                .text(d.data.name + ": " +
                      d.data.count + " users");

        })
        .on("mouseout", function() {

            svg.select("#center")
                .text("");

        });

    svg.selectAll(".percentage")
        .data(pie(chartData))
        .enter()
        .append("text")
        .attr("transform", function(d) {
            return "translate(" + arc.centroid(d) + ")";
        })
        .style("text-anchor", "middle")
        .style("fill", "white")
        .style("pointer-events", "none")
        .text(function(d) {

            return ((d.data.count / total) * 100).toFixed(1) + "%";

        });

    svg.append("text")
        .attr("id", "center")
        .attr("text-anchor", "middle")
        .attr("font-size", "16px")
        .text("");

    d3.select("#result")
        .text("Most Popular App: " + chartData[0].name + " (" + chartData[0].count + " users)");

}

d3.select("#subscription")
    .on("change", drawChart);

d3.select("#country")
    .on("change", drawChart);

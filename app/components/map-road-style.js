/*
 * The location map's roads, identical to the Eden House The Park site so
 * the two maps match: the whole network as fine hairlines in one soft
 * tone (the treatment first used on the Mövenpick site, same Mapbox
 * account and Studio style).
 * Seen at city scale, the network reads as a calm texture rather than a
 * diagram, and the destination callouts carry the information.
 *
 * Applied over the Studio style once it loads:
 * - the main and connector roads (motorway to tertiary, with their
 *   links), without the small inner streets, drawn on the ground and
 *   bridge layers alike, so flyovers and canal crossings do not leave gaps;
 * - one opaque tone, so crossing roads do not darken where they overlap;
 * - widths that stay hairline at city zoom and grow when zoomed in;
 * - tunnels, paths and bridge casings hidden.
 *
 * Everything else (land, water) still comes from the Studio style. A
 * layer the style does not have is skipped, so a Studio change cannot
 * break the map.
 */

// Pale roads on sand, as in the brochure's location map
const ROAD_TONE = "#fbf6ef";

// Which road classes show at each zoom (Mapbox's standard steps, without
// the small inner streets: street, street_limited and service roads are
// never drawn, so neighbourhoods read as calm blocks)
const ROADS = ["motorway", "motorway_link", "trunk", "trunk_link", "primary", "primary_link", "secondary", "secondary_link", "tertiary", "tertiary_link"];
const CLASSES_BY_ZOOM = [
  "step", ["zoom"],
  ["match", ["get", "class"], ["motorway", "trunk"], true, false],
  6, ["match", ["get", "class"], ["motorway", "trunk", "primary"], true, false],
  8, ["match", ["get", "class"], ["motorway", "trunk", "primary", "secondary"], true, false],
  10, ["match", ["get", "class"], ROADS, true, false],
];

const STRUCTURES = {
  "road-simple": ["match", ["get", "structure"], ["none", "ford"], true, false],
  "bridge-simple": ["==", ["get", "structure"], "bridge"],
};

const HIDDEN = [
  "tunnel-simple", "tunnel-path-trail", "tunnel-path-cycleway-piste", "tunnel-path", "tunnel-steps", "tunnel-pedestrian",
  "bridge-case-simple",
];

const byClass = (main, mid, minor) => [
  "match", ["get", "class"],
  ["motorway", "trunk", "primary"], main,
  ["secondary", "tertiary"], mid,
  minor,
];

// Hairlines at city zoom (about 10-11), growing as you zoom in
export const ROAD_WIDTH = [
  "interpolate", ["exponential", 1.99], ["zoom"],
  5, byClass(0.45, 0.06, 0),
  13, byClass(2.4, 1.5, 0.45),
  18, byClass(19.2, 15.6, 7),
];

export function roadFilter(layerId) {
  return ["all", STRUCTURES[layerId], CLASSES_BY_ZOOM, ["==", ["geometry-type"], "LineString"]];
}

export function applyRoadStyle(map) {
  for (const id of HIDDEN) {
    if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", "none");
  }
  for (const id of Object.keys(STRUCTURES)) {
    if (!map.getLayer(id)) continue;
    map.setFilter(id, roadFilter(id));
    map.setPaintProperty(id, "line-color", ROAD_TONE);
    map.setPaintProperty(id, "line-width", ROAD_WIDTH);
    map.setLayoutProperty(id, "line-cap", "round");
    map.setLayoutProperty(id, "line-join", "round");
    map.setLayoutProperty(id, "visibility", "visible");
    map.setLayerZoomRange(id, 0, 24);
  }
}

/*
 * The brochure's location map look, applied over any Mapbox style:
 * sand land, white sea, no buildings, place or POI names, and only the
 * main roads named, in dark brown. Layers are matched by type and name,
 * so a different Studio style still works.
 */
export const BROCHURE = {
  land: "#efe1cf",
  landAlt: "#ead9c3",
  water: "#ffffff",
  roadLabel: "#3d3128",
};

export function applyBrochureStyle(map) {
  for (const layer of map.getStyle().layers) {
    const { id, type } = layer;
    const isWater = /water|ocean|sea|bathymetry/.test(id);
    if (type === "background") {
      map.setPaintProperty(id, "background-color", BROCHURE.land);
    } else if (type === "fill") {
      if (isWater) map.setPaintProperty(id, "fill-color", BROCHURE.water);
      else if (/building/.test(id)) map.setLayoutProperty(id, "visibility", "none");
      else {
        map.setPaintProperty(id, "fill-color", /park|landuse|landcover|national|pitch|golf|grass|wood/.test(id) ? BROCHURE.landAlt : BROCHURE.land);
        map.setPaintProperty(id, "fill-opacity", 1);
      }
    } else if (type === "fill-extrusion" || type === "hillshade" || type === "raster") {
      map.setLayoutProperty(id, "visibility", "none");
    } else if (type === "line") {
      if (isWater) map.setPaintProperty(id, "line-color", BROCHURE.water);
      else if (/admin|boundary|ferry|aerialway|rail|transit/.test(id)) map.setLayoutProperty(id, "visibility", "none");
    } else if (type === "symbol") {
      if (/^road-label/.test(id) || id === "road-label-simple") {
        map.setFilter(id, ["all", ["match", ["get", "class"], ["motorway", "trunk"], true, false], ["has", "name"]]);
        map.setPaintProperty(id, "text-color", BROCHURE.roadLabel);
        map.setPaintProperty(id, "text-halo-color", BROCHURE.land);
        map.setPaintProperty(id, "text-halo-width", 1.5);
        map.setLayoutProperty(id, "text-size", 11);
        map.setLayoutProperty(id, "visibility", "visible");
        // Mapbox names roads only when zoomed in; the brochure names the
        // main roads at city scale
        map.setLayerZoomRange(id, 9, 24);
      } else {
        map.setLayoutProperty(id, "visibility", "none");
      }
    }
  }
}

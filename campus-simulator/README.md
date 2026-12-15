# Queen’s University Campus Walk

Open [dist/index.html](dist/index.html) in a browser with WebGL 2. Everything the simulator needs is in this single file. It works offline.

The walk starts on University Avenue in Kingston, Ontario. Head toward the clock tower to visit Grant Hall. The gold dot on the minimap points to the current tour stop. You can visit the nine stops in any order and check your progress under **Campus tour**.

| Control | Action |
| --- | --- |
| W A S D | Walk forward, left, back or right |
| Left and right arrows | Turn |
| Drag | Look around |
| Scroll | Change camera distance |
| Hold Shift | Run |
| M or minimap | Jump to one of 16 destinations or choose open ground |
| Escape or gear | Settings |
| Time display | Choose morning, afternoon, sunset or night |
| Speaker | Toggle wind ambience and visit chimes |

Touch devices have a joystick, drag to look, and a Run toggle. Tour progress and preferences are stored in browser local storage where available.

## Scope

This unofficial outdoor reconstruction covers Main Campus and nearby neighbourhoods down to Lake Ontario. It uses local metres relative to Grant Hall. The terrain comes from a smoothed 20 m elevation grid. Building heights use map tags when available and estimates elsewhere. The main tour stops have custom façades. The surrounding buildings use style profiles for their masonry, glazing, roof forms, and window layouts. Dimensions, secondary elevations, landscaping, student traffic, and lighting remain artistic approximations. Buildings have exterior collision only. Courtyards and construction changes may differ from reality. West Campus and interiors are outside the model. Use the [official visitor map](https://www.queensu.ca/visit) for navigation.

## Architecture

[Compare four landmarks in the simulator](landmarks.jpg). The principal entrances and rooflines were modelled using public photographs as visual references. Some examples are [Goodes Hall](https://smith.queensu.ca/brand/downloads-templates/photo-downloads.php), [Stauffer Library](https://www.queensu.ca/history/undergraduate), [Douglas Library](https://commons.wikimedia.org/wiki/File:Douglas_Library_at_Dusk,_Queen%27s_University,_Kingston,_Canada.jpg), [Mitchell Hall](https://www.queensu.ca/alumnireview/articles/2013-11-09/a-new-campus-hub-of-innovation), [Theological Hall](https://www.queensu.ca/encyclopedia/t/theological-hall), [Summerhill](https://www.queensu.ca/alumni/events/summerhill-sendoff), [Victoria Hall](https://commons.wikimedia.org/wiki/File:Vic_Hall_11.jpg), [the JDUC](https://www.architecturalrecord.com/articles/18036-mjma-and-hdr-rejuvenate-queens-universitys-john-deutsch-centre-in-ontario) and [other residences](https://www.queensu.ca/residences/buildings). No photos are embedded in the 3D models.

[See the updated buildings and fields](updates.jpg). Press **M** to jump to the ARC, Mitchell Hall, Biosciences Complex, Victoria Hall, Goodwin Hall or either field. Field arrivals start above the turf and ease down to walking height when you move, turn or zoom.

The models in `src/fronts.js` use [Goodwin Hall](https://www.queensu.ca/encyclopedia/g/goodwin-hall), [BioSci’s Barrie Street entrance](https://www.classfind.com/queens/room/BIO1101), [Victoria Hall](https://www.queensu.ca/encyclopedia/v/victoria-hall) and the [Queen’s Centre](https://www.queensu.ca/encyclopedia/q/queens-centre) as references. The model brings the ARC’s indoor sign into view above the courtyard doors. The turf, athletics lettering and goal structures in `src/fields.js` are drawn from [Queen’s field photos](https://rec.gogaelsgo.com/sports/2013/7/29/Fac-Serv_0729130949.aspx) and the [Gaels mark](https://gogaelsgo.com/sports/2008/10/2/faq-brand.aspx?path=alumni). Logo sizes and placement are approximate, including the midfield Q at Tindall. The university retains its rights in the marks.

Run `node tools/review.js 9 14 15 10 5 11 6` and `node tools/gallery.js --updates` after a build to regenerate these views.

The procedural window atlas and oriented façade tools live in `src/facade.js`. Building profiles and repeated elements are in `src/buildings.js`. Custom structures are in `src/landmarks.js` and `src/architecture.js`, with vines and hedges in `src/planting.js`. Run `node tools/review.js 1 2 3 4` after a build and then `node tools/gallery.js` to refresh the comparison.

## Development

Use Node.js 22 or newer with npm. The baked map is included.

- `npm ci` installs the pinned dependencies.
- `npm start` starts a local development server at http://127.0.0.1:4173 and rebuilds on refresh.
- `npm run build` generates the standalone page.
- `npm test` checks offline startup, input, controls, saved progress, all travel points and mobile layout in installed Chrome.
- `npm run test:touch` checks touch movement and fast travel in mobile emulation.
- `npm run test:tour` walks to all nine markers from the nearby arrival points, checks tour reset and samples rendering cadence.

To refresh the map, run `python3 tools/bake.py` with Pillow and NumPy installed and rebuild. Source downloads are cached under `.cache`. If you update the geometry, check the handcrafted landmarks and rerun the tests. The controls and rendering loop are in `src/game.js`.

## Credits

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The derived database in [src/data.json](src/data.json) is provided under ODbL 1.0. Elevation from [Mapzen terrain tiles](https://registry.opendata.aws/terrain-tiles/) in Terrarium format via AWS Open Data. Terrain [source attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

The [Queen’s building directory](https://www.queensu.ca/facilities/accessibility/building-directory) and [University Avenue history](https://www.queensu.ca/encyclopedia/u/university-avenue) informed the layout. Visual references included [Grant Hall in Maclean’s](https://macleans.ca/education/how-canadian-universities-are-evaluating-students-during-the-coronavirus-pandemic/) and [Ontario Hall from Queen’s Alumni](https://www.queensu.ca/alumni/events/fine-arts-55th-anniversary-weekend). All scene geometry and graphics were generated for this walk.

Three.js is used under MIT and DM Sans under SIL OFL. Their license texts are embedded in the standalone HTML.

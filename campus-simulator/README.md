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
| M or minimap | Jump to one of 15 destinations or choose open ground |
| Escape or gear | Settings |
| Time display | Choose morning, afternoon, sunset or night |
| Speaker | Toggle wind ambience and visit chimes |

Touch devices have a joystick, drag to look, and a Run toggle. Tour progress and preferences are stored in browser local storage where available.

## Scope

This unofficial outdoor reconstruction covers Main Campus and nearby neighbourhoods down to Lake Ontario. It uses local metres relative to Grant Hall. The terrain comes from a smoothed 20 m elevation grid. Building heights use map tags when available and estimates elsewhere. Grant Hall, Ontario Hall and selected other landmarks have custom architectural elements. The other façades, landscaping, student traffic, and lighting are artistic approximations. Buildings have exterior collision only. Courtyards and construction changes may differ from reality. West Campus and interiors are outside the model. Use the [official visitor map](https://www.queensu.ca/visit) for navigation.

## Development

Use Node.js 22 or newer with npm. The baked map is included.

- `npm ci` installs the pinned dependencies.
- `npm start` starts a local development server at http://127.0.0.1:4173 and rebuilds on refresh.
- `npm run build` generates the standalone page.
- `npm test` checks offline startup, input, controls, saved progress, all travel points and mobile layout in installed Chrome.
- `npm run test:touch` checks touch movement and fast travel in mobile emulation.
- `npm run test:tour` walks to all nine markers from the nearby arrival points, checks tour reset and samples rendering cadence.

To refresh the map, run `python3 tools/bake.py` with Pillow and NumPy installed and rebuild. Source downloads are cached under `.cache`. If you update the geometry, check the handcrafted landmarks and rerun both tests. The controls and rendering loop are in `src/game.js`.

## Credits

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The derived database in [src/data.json](src/data.json) is provided under ODbL 1.0. Elevation from [Mapzen terrain tiles](https://registry.opendata.aws/terrain-tiles/) in Terrarium format via AWS Open Data. Terrain [source attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

The [Queen’s building directory](https://www.queensu.ca/facilities/accessibility/building-directory) and [University Avenue history](https://www.queensu.ca/encyclopedia/u/university-avenue) informed the layout. Visual references included [Grant Hall in Maclean’s](https://macleans.ca/education/how-canadian-universities-are-evaluating-students-during-the-coronavirus-pandemic/) and [Ontario Hall from Queen’s Alumni](https://www.queensu.ca/alumni/events/fine-art-55th-anniversary-weekend). All scene geometry and graphics were generated for this walk.

Three.js is used under MIT and DM Sans under SIL OFL. Their license texts are embedded in the standalone HTML.

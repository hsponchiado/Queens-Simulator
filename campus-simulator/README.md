# Queen’s University Campus Walk

Open [dist/index.html](dist/index.html) in a browser with WebGL 2. Everything the simulator needs is in this single file. It works offline.

Choose **Customize character** to save an outfit on this device, or select **Play** to start. You can change outfits in Settings.

The walk starts on University Avenue in Kingston, Ontario. Head toward the clock tower to visit Grant Hall. The gold dot on the minimap points to the current tour stop. You can visit the nine stops in any order and check your progress under **Campus tour**.

| Control | Action |
| --- | --- |
| W A S D | Walk forward, left, back or right |
| Left and right arrows | Turn |
| Drag | Look around |
| Scroll | Change camera distance |
| Space or Jump | Jump on foot or hop on the bike |
| E or Bike | Mount or dismount the bike |
| Hold Shift | Run on foot or sprint on the bike |
| M or minimap | Switch campuses and search destinations by name or number, or choose open ground |
| Escape or gear | Settings |
| Time display | Choose morning, afternoon, sunset or night |
| Speaker | Toggle wind ambience and visit chimes |

Touch devices have a joystick, drag to look, and a Run toggle. Tour progress and preferences are stored in browser local storage where available.

## Queen’s Daily

Press **Daily** for three pictures of campus, Easy, Medium and Hard, the same for everyone and new at midnight in Kingston. Walk or cycle to where each was taken and press **I’m here**. You have three guesses. Finishing any level keeps your streak, and one missed day in seven is forgiven. Streaks, Hard places and the campus tours earn clothes and a gold bike for the character. Everything is saved on the device only.

The places are in `src/daily/` and come back in new combinations after 60 days. The launch date is `LAUNCH` in `src/daily/rules.js`. After changing places run `node tools/test-places.js`, and look at the new pictures.

## Visit counts

The hosted site counts visits with [Vercel Web Analytics](https://vercel.com/docs/analytics), without names, accounts or cookies of its own. Offline copies and local builds count nothing, and browsers that ask not to be tracked are left out. Turn it on once under **Analytics** in the Vercel project, then deploy. The **Pages** list there shows:

| Page | Counts |
| --- | --- |
| `/` | Every time the site opens |
| `/new` | First visit on a device |
| `/back/next-day`, `/back/same-week`, `/back/later` | First visit of a day, by time since the last one |
| `/daily` | Devices that finished a daily level that day |

After `node tools/build.js --hosted`, run `node tools/test-visits.js`.

## West Campus

Open the map with **M** or tap the minimap. Select **West Campus** to browse ten destinations, then choose a pin, a search result or open ground to travel. Use **Main Campus** to return to the original 86 destinations. The two tours save progress separately.

West Campus follows OpenStreetMap outlines, turned 4° so the stadium sits square, with façades modelled on photographs. Heights and details are approximate. Explore both phases of [Jean Royce Hall](https://www.queensu.ca/residences/buildings/jean-royce), Duncan McArthur Hall, John Orr Tower, the old penitentiary water tower, the practice fields and Richardson Stadium. Richardson Stadium is modelled on photographs of the 2016 rebuild and Lang Pavilion. Enter at the top of the east stand and follow the centre aisle down to the turf, an estimated 6.5 metres below the concourse. The midfield and south end zone pins take you directly to field level, and the Lang Pavilion pin to the terrace above the north end zone. Run `node tools/test-west.js` after building to check travel between campuses.

## Cycling

Press E or tap Bike to ride at 12 metres per second. Hold Shift or tap Sprint to reach 25 metres per second. Running speed is 8.2 metres per second. Map travel dismounts the rider.

## Offline flight edition

The public build excludes flight controls. Run `node tools/build.js --local-flight` to generate a separate offline copy in `.cache/local-flight/index.html`. Flight references below apply to that edition.


Press **F** or choose **Fly**. Use the movement controls and drag to look around. You can also change altitude by scrolling or holding the on-screen arrows. Flight speed is 32 metres per second and rises to 72 with Shift or Boost. The altitude indicator shows metres above local terrain. The camera rises automatically near tall roofs. The header names a nearby map destination when one is within 85 metres.

Press **F** again or choose **Land** to walk. When the ground directly below is blocked or underwater, the simulator finds a nearby clear spot. Choosing a map destination also brings you back to walking. Flyovers leave walking tour progress unchanged.

## Scope

This unofficial outdoor reconstruction covers Main Campus and nearby neighbourhoods down to Lake Ontario. It uses local metres relative to Grant Hall. The terrain comes from a smoothed 5 m elevation grid on Main Campus. Building heights use map tags when available and estimates elsewhere. The main tour stops have custom façades. The surrounding buildings use style profiles for their masonry, glazing, roof forms, and window layouts. Dimensions, secondary elevations, landscaping, student traffic, and lighting remain artistic approximations. Buildings have exterior collision only. Courtyards and construction changes may differ from reality. Interiors are outside the model. Use the [official visitor map](https://www.queensu.ca/visit) for navigation.

## Campus activity and landscaping

[Preview campus activity](campus-life.jpg). Parking bays and stationary cars populate all 46 mapped lot areas, using available surface space around buildings and sports fields. The existing Division Street lot is retained. Moving traffic follows the road polylines in two lanes, yields near the player and other cars, and fades at the ends of its routes. This is ambient traffic with simplified movement.

More students walk along verified open path segments across campus. Grass combines fine blade texture, irregular colour patches and subtle mowing bands. The field logos and line markings remain in place.

## Mitchell Hall and Kinesiology from Division Street

Press **M** and search for **86** to view both buildings from the sidewalk. Compare the [street view](division.jpg) with the [65 m flight view](division-flight.jpg). Stop **11** still faces Mitchell Hall’s old gym on Union Street. Stop **57** looks toward the Kinesiology entrance on Division Street.

The [new façades](src/division.js) and [shared parking area](src/divisionLot.js) follow the supplied street photo and existing campus footprints. Mitchell’s east side has a three-storey glazed atrium, stepped entrance, long canopy and vertical white screens. Five limestone and glass bands wrap around Kin, with taller glass sections and a line drawing of a moving figure. The drawing, roof equipment and parking layout are approximations. The cars are stationary.

The [Queen’s building directory](https://www.queensu.ca/facilities/accessibility/building-directory/school-kinesiology) identifies Kin’s east and south entrances. The supplied photos serve as visual references only. Everything renders offline.

## Phase 3 student life, services and campus facilities

[View the 17 new stops](services.jpg) or press **M** and enter a number from **69** to **85**. The original stops and nine-stop walking tour keep their numbers.

- **72** faces the canopy and steps down to the Campus Bookstore. Like the other buildings, the entrance is modeled from outside.
- **73** faces the Central Heating Plant. Fly over the limestone wing to see how the boiler hall connects to it. The flight camera clears the chimney automatically.
- **75** shows both houses of the Four Directions Indigenous Student Centre.
- **82** faces the Grad Club’s red doors. Walk toward Union Street to see the patio.
- **84** shows Yellow House’s three round dormers. **85** faces the former KCVI school entrance.

The [site checklist](building-checklist.md) includes references for the [exterior models](src/services.js). The Environmental Health & Safety Building, Physical Plant Services Shed and Community Housing Office have estimated façades based on the footprints and nearby buildings. Chimney height, secondary wings, signage and landscaping are approximate.

## Phase 2 academic buildings, arts and research

[Browse all 27 street views](academic.jpg). Open the map with **M**, select the search box and enter a number from **42** to **68**. The earlier stops retain their original numbers. The nine-stop walking tour is unchanged.

- **43** shows the curved galleries and bronze screens of the [Agnes Reimagined design](https://agnes.queensu.ca/agnes-reimagined/) next to Etherington House.
- **52** faces Fleming Hall’s Jemmett Wing. Fly over the roof to see Stewart-Pollock. The model follows [the university’s update on the bridge removal](https://www.queensu.ca/gazette/stories/queen-s-upgrades-spaces-learning-and-campus-life).
- **62** looks toward Nicol Hall’s stepped entrance and steep roof.
- **64** looks across the School of Medicine’s stone piers and glazed corner.
- **66** faces the glass stair tower at Robert Sutherland Hall.

The [checklist](building-checklist.md) links each building to a reference. These are stylized exterior models. The gallery uses published renderings, and MacGillivray-Brown Hall’s materials and window layout are estimates based on limited references. The [Phase 2 geometry](src/academic.js) uses the campus footprints and procedural architectural details. No reference photographs are needed at runtime.

## Phase 1 residences and JDUC

Press **M** and search for **41** to see the JDUC from University Avenue. This [street view](jduc.jpg) shows how eight projecting masonry bays frame a recessed lobby and meet the glass link to the older limestone building. For the Union Street entrance, choose **23**. Use **F** to see the folds from above.

[View the residence gallery](residences.jpg) or open the [building checklist](building-checklist.md). Stops **28–40** follow the checklist order. All thirteen have custom façades and entrances. Look for Adelaide’s oriel, the glazed study lounges at Brant and David C. Smith, Harkness’s brick bands and the sawtooth walls of Waldron Tower.

These stylized exteriors use the [Queen’s residence photographs](https://www.queensu.ca/residences/buildings), the [Queen’s Encyclopedia](https://www.queensu.ca/encyclopedia/), the supplied University Avenue street view and [photographs of the JDUC renovation](https://www.architecturalrecord.com/articles/18036-mjma-and-hdr-rejuvenate-queens-universitys-john-deutsch-centre-in-ontario) as visual references. Dimensions, roof details and secondary façades are estimates. The geometry is in [residences.js](src/residences.js) and [jduc.js](src/jduc.js).

## Architecture

[See the eleven new building views and flight mode](halls.jpg). Those stops are numbered 17–27 on the map. The main models are in `src/halls.js`, with flight and landing in `src/flight.js`. Roof heights, secondary wings and decorative details are approximations.

The [Queen’s interactive map at Gordon Hall](https://map.queensu.ca/?id=1955#!ct/62352?m/571372?s/) helped place the Union Street buildings. The [facilities directory](https://www.queensu.ca/facilities/accessibility/building-directory/gordon-hall) informed the entrance and stair layout. The newer JDUC exterior follows [the renovation photographs](https://www.architecturalrecord.com/articles/18036-mjma-and-hdr-rejuvenate-queens-universitys-john-deutsch-centre-in-ontario). The Queen’s Encyclopedia provides visual references for [Jeffery](https://www.queensu.ca/encyclopedia/j/jeffery-hall), [Ban Righ](https://www.queensu.ca/encyclopedia/b/ban-righ-hall), [Stirling](https://www.queensu.ca/encyclopedia/s/stirling-hall), [Chernoff](https://www.queensu.ca/encyclopedia/c/chernoff-hall), [Ellis](https://www.queensu.ca/encyclopedia/e/ellis-hall), [Mackintosh-Corry](https://www.queensu.ca/encyclopedia/m/mackintosh-corry-hall), [Walter Light](https://www.queensu.ca/encyclopedia/w/walter-light-hall), [Beamish-Munro](https://www.queensu.ca/encyclopedia/b/beamish-munro-hall), [Miller](https://www.queensu.ca/encyclopedia/m/miller-hall) and [Gordon](https://www.queensu.ca/encyclopedia/g/gordon-hall).

To regenerate the gallery after building, run `npm run test:flight`, `node tools/review.js 16 17 18 19 20 21 22 23 24 25 26` and `node tools/gallery.js --halls`.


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
- `node tools/review.js {41..67} && node tools/gallery.js --academic` regenerates the Phase 2 gallery in zsh or bash.
- `node tools/review.js {68..84} && node tools/gallery.js --services` regenerates the Phase 3 gallery in zsh or bash.
- `node tools/division.js` captures the street and flight views of Mitchell Hall and Kin at stop 86.
- `npm run test:touch` checks touch movement and fast travel in mobile emulation.
- `npm run test:flight` checks landing positions, keyboard and touch flight, altitude, travel and tour state.
- `npm run test:tour` walks to all nine markers from the nearby arrival points, checks tour reset and samples rendering cadence.
- `node tools/test-title.js` checks the title screen’s outfit, daily lines, layouts and the glide into the game.

To refresh the map, run `python3 tools/bake.py` with Pillow and NumPy installed and rebuild. Source downloads are cached under `.cache`. If you update the geometry, check the handcrafted landmarks and rerun the tests. The controls and rendering loop are in `src/game.js`.

## Credits

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The derived database in [src/data.json](src/data.json) is provided under ODbL 1.0. Main Campus elevation contains information licensed under the [Open Government Licence – Ontario](https://www.ontario.ca/page/open-government-licence-ontario). Source: [Ontario Digital Terrain Model (LiDAR-derived)](https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DTM_LidarDerived/ImageServer). The terrain bake in `tools/terrain.py` uses a 6 m Gaussian smoothing radius (standard deviation), a local vertical origin of 90.30 m and a flat lake surface at 73.94 m.

The [Queen’s building directory](https://www.queensu.ca/facilities/accessibility/building-directory) and [University Avenue history](https://www.queensu.ca/encyclopedia/u/university-avenue) informed the layout. Visual references included [Grant Hall in Maclean’s](https://macleans.ca/education/how-canadian-universities-are-evaluating-students-during-the-coronavirus-pandemic/) and [Ontario Hall from Queen’s Alumni](https://www.queensu.ca/alumni/events/fine-arts-55th-anniversary-weekend). All scene geometry and graphics were generated for this walk.

Three.js is used under MIT and DM Sans under SIL OFL. Their license texts are embedded in the standalone HTML.

# Queen’s campus simulator building checklist

This review covers all 121 distinct nonblank building names in the simulator’s [map data](src/data.json). Multiple wings under the same name count once. The 629 unnamed footprints include surrounding homes and outbuildings. They are outside this named inventory.

**Phase 1 is complete.** The 13 residence updates bring the total to 40 named buildings with custom exteriors. **44 campus updates remain** across 27 academic, arts and research sites and 17 campus services or facilities. The hospital district and other surrounding places are listed separately so you can decide whether to include them. These groups describe modeling priorities, not ownership. A checked item means a custom exterior or principal frontage exists. Secondary elevations can still be improved.

## Coverage checks before adding geometry

- [ ] Check the two Fleming Hall wings separately when modeling the building.
- [ ] Check the [Bruce Wing](https://www.queensu.ca/facilities/accessibility/building-directory) beside Miller Hall and Earl Hall within the Biosciences Complex. Neither has its own name in the baked data.
- [ ] Check the Art Centre Extension, GIDRU Wing, Queen’s Journal, Queen’s Enrichment Studies Unit, Queen’s Day Care, Palliative Medicine Building, Faculty of Health Sciences Advancement Office, 78 Barrie Street and 186 Barrie Street against unnamed footprints and adjoining buildings.
- [ ] Verify the current use and exterior of the former KCVI site and the latest design of the Agnes before modeling.
- [x] Rebuild the [JDUC University Avenue wing](jduc.jpg) at stop 41 and retain the Union Street entrance at stop 23. The residence shares the student centre footprint.
- [ ] If extending to [West Campus](https://www.queensu.ca/encyclopedia/w/west-campus), add [Jean Royce Hall](https://www.queensu.ca/residences/buildings/jean-royce), John Orr Tower, Duncan McArthur Hall and Richardson Stadium. These are outside the current map.

## Phase 1 residences (13)

[View the gallery](residences.jpg). The numbers match the campus map.

- [x] Adelaide Hall (#28)
- [x] Brant House (#29)
- [x] Chown Hall (#30)
- [x] David C. Smith House (#31)
- [x] Endaayaan – Tkanónsote (#32)
- [x] Gordon-Brockington House (#33)
- [x] Harkness Hall (#34)
- [x] Leggett Hall (#35)
- [x] Leonard Hall (#36)
- [x] McNeill House (#37)
- [x] Morris Hall (#38)
- [x] Waldron Tower (#39)
- [x] Watts Hall (#40)

## Academic buildings, arts and research (27)

- [ ] Abramsky Hall
- [ ] Agnes Etherington Art Centre / Agnes Queen’s Art Gallery
- [ ] Botterell Hall
- [ ] Sinclair Cancer Research Institute
- [ ] Carruthers Hall
- [ ] Cataraqui Building
- [ ] Clark Hall
- [ ] Craine Building
- [ ] Dupuis Hall
- [ ] Etherington Hall
- [ ] Fleming Hall (Stewart-Pollock and Jemmett wings)
- [ ] Harrison-LeCaine Hall
- [ ] Humphrey Hall
- [ ] Jackson Hall
- [ ] Kathleen Ryan Hall
- [ ] School of Kinesiology and Health Studies
- [ ] LaSalle Building
- [ ] Louise D. Acton Building
- [ ] MacGillivray-Brown Hall
- [ ] McLaughlin Hall
- [ ] Nicol Hall
- [ ] Old Medical Building
- [ ] School of Medicine (New Medical Building)
- [ ] Richardson Laboratory
- [ ] Robert Sutherland Hall
- [ ] The Law Building
- [ ] John Watson Hall

## Student life, services and campus facilities (17)

- [ ] ASUS Offices
- [ ] Abramsky House (80 Barrie Street, misspelled in the simulator)
- [ ] Ban Righ Centre
- [ ] Campus Bookstore (underground entrance)
- [ ] Central Heating Plant (Queen’s and KGH)
- [ ] Environmental Health & Safety Building
- [ ] Four Directions Indigenous Student Centre
- [ ] Geneva House
- [ ] Grey House
- [ ] Macklem House
- [ ] Physical Plant Services Shed
- [ ] Queen’s Community Housing Office
- [ ] Rideau Building
- [ ] The Grad Club
- [ ] University Club
- [ ] Yellow House
- [ ] Former Kingston Collegiate and Vocational Institute (KCVI)

## Hospital area and adjoining medical sites to review separately (18)

- [ ] Angada Building
- [ ] Ann Baillie Building
- [ ] Armstrong Wing
- [ ] Burr Wing
- [ ] Centre for Applied Urological Research
- [ ] Connell Wing
- [ ] Davies Wing
- [ ] Dietary Wing
- [ ] Doran Building
- [ ] Douglas Wing
- [ ] Emergency Department
- [ ] Empire Wing
- [ ] Kidd House
- [ ] Kidd Wing
- [ ] Nickle Wing
- [ ] Richardson House
- [ ] Victory Wing
- [ ] Watkins Wing

## Other map labels and neighbouring landmarks to review separately (19)

- [ ] Bethel Church
- [ ] Chalmers Church House
- [ ] Chalmers United Church
- [ ] Clyde Terrace
- [ ] Frontenac County Court House
- [ ] FryWay
- [ ] Hampton Court Apartments
- [ ] Hedgewood House
- [ ] Kingston Substation No. 9
- [ ] Kingston Water Treatment Plant
- [ ] Murney Tower
- [ ] Newman House
- [ ] Old Farms Fine Foods
- [ ] St. James' Anglican Church
- [ ] St. Mark's Evangelical Lutheran Church
- [ ] Sydenham Street United Church
- [ ] Tabor Hall
- [ ] The Rosemount Inn
- [ ] Wesley Terrace

## Custom exterior work already present (27)

- [x] Ban Righ Hall
- [x] Beamish-Munro Hall
- [x] Biosciences Complex
- [x] Chernoff Auditorium
- [x] Chernoff Hall
- [x] Douglas Library
- [x] Dunning Hall
- [x] Ellis Hall
- [x] Goodes Hall
- [x] Goodwin Hall
- [x] Gordon Hall
- [x] Grant Hall
- [x] Jeffery Hall
- [x] John Deutsch University Centre
- [x] Kingston Hall
- [x] Mackintosh-Corry Hall
- [x] Miller Hall
- [x] Mitchell Hall
- [x] Ontario Hall
- [x] Queen’s Centre / ARC
- [x] Richardson Hall
- [x] Stauffer Library
- [x] Stirling Hall
- [x] Summerhill
- [x] Theological Hall
- [x] Victoria Hall
- [x] Walter Light Hall

## Sources

Checked against the [Queen’s residence list](https://www.queensu.ca/residences/buildings), [facilities directory](https://www.queensu.ca/facilities/accessibility/building-directory), [Abramsky House entry](https://www.queensu.ca/encyclopedia/a/abramsky-house), and the simulator’s [building profiles](src/buildings.js), [architecture](src/architecture.js), [landmarks](src/landmarks.js), [frontages](src/fronts.js) [halls](src/halls.js), [residences](src/residences.js) and [JDUC wing](src/jduc.js).

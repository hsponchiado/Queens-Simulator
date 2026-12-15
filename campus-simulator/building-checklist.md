# Queen’s campus simulator building checklist

This review covers all 121 distinct nonblank building names in the simulator’s [map data](src/data.json). Multiple wings under the same name count once. The 629 unnamed footprints include surrounding homes and outbuildings. They are outside this named inventory.

**Phases 1 and 2 are complete.** There are 67 named sites with custom exteriors. The remaining 17 campus priorities are student life, services and facilities. The hospital district and other surrounding places are listed separately so you can decide whether to include them. These groups describe modeling priorities, not ownership. A checked item means a custom exterior or principal frontage exists. Secondary elevations can still be improved.

## Coverage checks before adding geometry

- [x] Model both Fleming Hall wings separately. The [Queen’s renovation update](https://www.queensu.ca/gazette/stories/queen-s-upgrades-spaces-learning-and-campus-life) confirms removal of the old bridge.
- [ ] Check the [Bruce Wing](https://www.queensu.ca/facilities/accessibility/building-directory) beside Miller Hall and Earl Hall within the Biosciences Complex. Neither has its own name in the baked data.
- [ ] Check the Art Centre Extension, GIDRU Wing, Queen’s Journal, Queen’s Enrichment Studies Unit, Queen’s Day Care, Palliative Medicine Building, Faculty of Health Sciences Advancement Office, 78 Barrie Street and 186 Barrie Street against unnamed footprints and adjoining buildings.
- [x] Model the [Agnes Reimagined design](https://agnes.queensu.ca/agnes-reimagined/) alongside Etherington House.
- [ ] Verify the current use and exterior of the former KCVI site before modeling.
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

## Phase 2 academic buildings, arts and research (27)

[View the numbered gallery](academic.jpg). Type a stop number into the map search to visit it.

- [x] Abramsky Hall (#42)
- [x] Agnes Etherington Art Centre / Agnes Queen’s Art Gallery (#43)
- [x] Botterell Hall (#44)
- [x] Sinclair Cancer Research Institute (#45)
- [x] Carruthers Hall (#46)
- [x] Cataraqui Building (#47)
- [x] Clark Hall (#48)
- [x] Craine Building (#49)
- [x] Dupuis Hall (#50)
- [x] Etherington Hall (#51)
- [x] Fleming Hall (Stewart-Pollock and Jemmett wings) (#52)
- [x] Harrison-LeCaine Hall (#53)
- [x] Humphrey Hall (#54)
- [x] Jackson Hall (#55)
- [x] Kathleen Ryan Hall (#56)
- [x] School of Kinesiology and Health Studies (#57)
- [x] LaSalle Building (#58)
- [x] Louise D. Acton Building (#59)
- [x] MacGillivray-Brown Hall (#60)
- [x] McLaughlin Hall (#61)
- [x] Nicol Hall (#62)
- [x] Old Medical Building (#63)
- [x] School of Medicine (New Medical Building) (#64)
- [x] Richardson Laboratory (#65)
- [x] Robert Sutherland Hall (#66)
- [x] The Law Building (#67)
- [x] John Watson Hall (#68)

## Phase 3 student life, services and campus facilities (17)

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

Checked against the [Queen’s residence list](https://www.queensu.ca/residences/buildings), [facilities directory](https://www.queensu.ca/facilities/accessibility/building-directory), [Abramsky House entry](https://www.queensu.ca/encyclopedia/a/abramsky-house), and the simulator’s [building profiles](src/buildings.js), [architecture](src/architecture.js), [landmarks](src/landmarks.js), [frontages](src/fronts.js), [halls](src/halls.js), [residences](src/residences.js) [JDUC wing](src/jduc.js) and [academic buildings](src/academic.js).

### Phase 2 references

- [Abramsky Hall](https://www.queensu.ca/encyclopedia/a/abramsky-hall)
- [Agnes Etherington Art Centre / Agnes Queen’s Art Gallery](https://agnes.queensu.ca/agnes-reimagined/)
- [Botterell Hall](https://www.queensu.ca/encyclopedia/b/botterell-hall)
- [Sinclair Cancer Research Institute](https://www.queensu.ca/encyclopedia/c/cancer-research-institute)
- [Carruthers Hall](https://www.queensu.ca/encyclopedia/c/carruthers-hall)
- [Cataraqui Building](https://www.queensu.ca/encyclopedia/c/cataraqui-building)
- [Clark Hall](https://www.queensu.ca/encyclopedia/c/clark-hall)
- [Craine Building](https://www.queensu.ca/encyclopedia/c/craine-building)
- [Dupuis Hall](https://www.queensu.ca/encyclopedia/d/dupuis-hall)
- [Etherington Hall](https://www.queensu.ca/encyclopedia/e/etherington-hall)
- [Fleming Hall (Stewart-Pollock and Jemmett wings)](https://www.queensu.ca/encyclopedia/f/fleming-hall)
- [Harrison-LeCaine Hall](https://www.queensu.ca/encyclopedia/h/harrison-lecaine-hall)
- [Humphrey Hall](https://www.queensu.ca/encyclopedia/h/humphrey-hall)
- [Jackson Hall](https://www.queensu.ca/encyclopedia/j/jackson-hall)
- [Kathleen Ryan Hall](https://www.queensu.ca/encyclopedia/k/kathleen-ryan-hall)
- [School of Kinesiology and Health Studies](https://www.queensu.ca/encyclopedia/k/kinesiology-and-health-studies-school)
- [LaSalle Building](https://www.queensu.ca/encyclopedia/l/lasalle-building)
- [Louise D. Acton Building](https://www.queensu.ca/encyclopedia/l/louise-d-acton-building)
- [MacGillivray-Brown Hall](https://www.queensu.ca/facilities/accessibility/building-directory/macgillivray-brown-hall)
- [McLaughlin Hall](https://www.queensu.ca/encyclopedia/m/mclaughlin-hall)
- [Nicol Hall](https://www.queensu.ca/encyclopedia/n/nicol-hall)
- [Old Medical Building](https://www.queensu.ca/encyclopedia/o/old-medical-building)
- [School of Medicine (New Medical Building)](https://www.szarch.com/postsecondary/school-of-medicine)
- [Richardson Laboratory](https://www.queensu.ca/encyclopedia/r/richardson-laboratory)
- [Robert Sutherland Hall](https://www.queensu.ca/encyclopedia/r/robert-sutherland-hall)
- [The Law Building](https://www.queensu.ca/encyclopedia/l/law-building)
- [John Watson Hall](https://www.queensu.ca/encyclopedia/w/watson-hall)

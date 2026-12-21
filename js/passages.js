/* Original TypingTest practice material by TaiOne, MIT. Fictional scenarios, not official exam papers. */
(function (global) {
  'use strict';
  global.TypingTest = global.TypingTest || {};

  const STORIES = [
    {
      "id": "read-the-extra-egg",
      "category": "Taiwan",
      "title": "The Extra Egg",
      "text": "At a breakfast shop in Tainan, I ordered a warm cup of soy milk and watched the cook spread a thin pancake over a sizzling egg. She rolled them together and cut the roll into six pieces. My little brother counted twice. He thought he had been given six eggs.",
      "takeaway": "A portion is the amount served to one person. To sizzle is to make a lively sound in a hot pan."
    },
    {
      "id": "read-one-stop-before-the-rain",
      "category": "Taiwan",
      "title": "One Stop Before the Rain",
      "text": "The sky over Taipei turned the color of pencil lead. On the metro, a boy traced the colored lines above the door with his finger. He found our stop just as the train slid under the river. By the time we reached the street, every umbrella in the city seemed to be open.",
      "takeaway": "A route is the path you follow. Pencil lead here describes a dark shade of gray."
    },
    {
      "id": "read-tea-with-a-wide-straw",
      "category": "Taiwan",
      "title": "Tea with a Wide Straw",
      "text": "Hana ordered bubble tea with less ice and no extra sugar. At the bottom of the cup, dark pearls crowded around the tip of her straw. She gave the cup a gentle shake and tried again. This time three pearls arrived together, followed by a very surprised laugh.",
      "takeaway": "Tapioca pearls give the drink a chewy texture. Texture describes how something feels when you bite it."
    },
    {
      "id": "read-a-window-on-the-east-coast",
      "category": "Taiwan",
      "title": "A Window on the East Coast",
      "text": "On the train to Hualien, my aunt offered me the window seat. For a while I saw only my own face in the glass. Then we left a tunnel and the Pacific filled the window. My aunt kept her eyes on me. She had seen the ocean many times, but never my first look at it.",
      "takeaway": "A glimpse is a brief look. A tunnel can turn a familiar view into a sudden surprise."
    },
    {
      "id": "read-the-last-light-in-the-rice-field",
      "category": "Taiwan",
      "title": "The Last Light in the Rice Field",
      "text": "In a village near Chishang, we stopped our bicycles beside a flooded rice field. Every young plant had a second green life in the water. A breeze crossed the field, and the reflected mountains broke into hundreds of little triangles. We waited in silence for the mountains to grow back.",
      "takeaway": "A paddy is a field used to grow rice. A ripple is a small wave on the surface of water."
    },
    {
      "id": "read-two-hands-for-one-bowl",
      "category": "Taiwan",
      "title": "Two Hands for One Bowl",
      "text": "In Yingge, a potter showed us how to lift a bowl from a wheel. My first attempt left two thumbprints in the rim. I asked if we could start over. She handed me a second lump of clay and put the first bowl on a shelf marked with my name. I still use it for keys.",
      "takeaway": "Clay holds a shape when it is soft. The rim is the edge around the opening of a bowl."
    },
    {
      "id": "read-a-ferry-ticket-home",
      "category": "Taiwan",
      "title": "A Ferry Ticket Home",
      "text": "Our ferry crossed the harbor in Kaohsiung just before sunset. A line of scooters waited behind us, their mirrors catching small orange squares of sky. When the ramp came down at Cijin, the engines started almost together. A minute later I could hear the water against the pier again.",
      "takeaway": "A ramp connects surfaces at different heights. A pier reaches out from the shore."
    },
    {
      "id": "read-a-tiny-island-on-a-chip",
      "category": "Taiwan",
      "title": "A Tiny Island on a Chip",
      "text": "In a classroom in Hsinchu, our teacher drew a square on the board and divided it into narrow streets. We guessed it was a map of Taiwan's busiest neighborhood. Then she drew a second layer of roads above the first. Her map was a model of the paths that carry signals across a chip.",
      "takeaway": "An analogy explains one idea through another. A circuit is a path that lets electric current flow."
    },
    {
      "id": "read-a-spoon-in-two-pieces",
      "category": "Science",
      "title": "A Spoon in Two Pieces",
      "text": "Set a spoon in a clear glass and slowly fill the glass with water. Seen from the side, the spoon appears to bend at the surface. Lift it out and the bend disappears. Light changes direction as it travels at an angle from water into air, shifting the apparent position of the handle below.",
      "takeaway": "Refraction is a change in the direction of light as it crosses between materials."
    },
    {
      "id": "read-the-long-way-around",
      "category": "Science",
      "title": "The Long Way Around",
      "text": "Two children marked a bicycle tire with chalk. One turned the wheel once while the other measured the distance between the marks it left on the pavement. They had measured the length around a circle without bending a ruler. Next they tried a smaller wheel and predicted where the second mark would land.",
      "takeaway": "Circumference means the distance around a circle. The wheel must roll without slipping for this measurement to work."
    },
    {
      "id": "read-the-silent-flash",
      "category": "Science",
      "title": "The Silent Flash",
      "text": "The photograph caught a bolt of lightning above a dark field. On the recording, several seconds of quiet passed before the thunder arrived. Both came from the same event, but light reached the camera far sooner than sound reached the microphone. A distant storm had given the film its own dramatic pause.",
      "takeaway": "A delay is the interval between events. Light travels much faster than sound in air."
    },
    {
      "id": "read-a-garden-above-the-street",
      "category": "Nature",
      "title": "A Garden Above the Street",
      "text": "We planted herbs in six boxes on a roof. The pots closest to the stairs dried out first, although each received the same amount of water. A ribbon tied to the railing pointed toward the answer. Wind swept through the gap beside the stairs and carried moisture away from the leaves and soil.",
      "takeaway": "Evaporation turns liquid into vapor. Moving air can carry that vapor away."
    },
    {
      "id": "read-a-borrowed-nest",
      "category": "Nature",
      "title": "A Borrowed Nest",
      "text": "The pair of birds ignored the little wooden house we had built. Instead they chose an old boot tucked into a sheltered corner of the shed. By spring the boot was full of grass and impatient voices. We moved our tools to the other wall and left the door open just a crack.",
      "takeaway": "Shelter protects against weather. A crack in a door can mean a very narrow opening."
    },
    {
      "id": "read-a-letter-with-two-dates",
      "category": "History",
      "title": "A Letter with Two Dates",
      "text": "The oldest letter in the box carried two dates. The writer had put one at the top of the page. A postal clerk had stamped the other across the envelope four days later. Nobody knew what happened in between. My cousin left a blank space on our family timeline for those missing days.",
      "takeaway": "A postmark records postal handling. Evidence can show when something happened without explaining why."
    },
    {
      "id": "read-the-baker-s-ledger",
      "category": "History",
      "title": "The Baker's Ledger",
      "text": "A museum displayed a baker's ledger beside a silver tray. The tray was bright enough to reflect the ceiling, yet most visitors stopped at the book. Between two neat columns of prices, the baker had drawn a tiny loaf beside the name of every family that paid in firewood.",
      "takeaway": "A ledger is a book of accounts. Barter is an exchange of goods or services without money."
    },
    {
      "id": "read-footsteps-in-the-stone",
      "category": "History",
      "title": "Footsteps in the Stone",
      "text": "A line of visitors climbed the steps of an old town hall. Each stone was lower in the middle than at the edges. Our guide invited us to picture a single pair of boots making that hollow. We could not. Then we imagined a market day every week for hundreds of years.",
      "takeaway": "Wear is gradual damage from repeated use. A hollow is a low place in a surface."
    },
    {
      "id": "read-the-missing-blue-door",
      "category": "Psychology",
      "title": "The Missing Blue Door",
      "text": "After our walk, I asked my brother what color the door had been. Blue, he said at once. We checked the photograph. The door was brown, but a bright blue bicycle stood beside it. His memory had kept the color and quietly moved it a few feet to the left.",
      "takeaway": "Recall means bringing something back to mind. A vivid memory can still contain a mistake."
    },
    {
      "id": "read-a-small-change-in-the-question",
      "category": "Psychology",
      "title": "A Small Change in the Question",
      "text": "Our club used to ask who wanted to give a speech. No hands went up. One evening I asked who could tell us about the best meal they had cooked that week. Five people volunteered. We had enough stories for an hour and forgot to call any of them speeches.",
      "takeaway": "Framing is the way a question or choice is presented. A specific invitation can make a task feel easier."
    },
    {
      "id": "read-a-difficult-pair-of-letters",
      "category": "Learning",
      "title": "A Difficult Pair of Letters",
      "text": "Every time I reached the letters in the middle of the word rhythm, my hands hesitated. I copied the word onto a card and practiced it between two easier words. On Friday I put the card away. The next time I typed rhythm, I noticed the pause only because it was gone.",
      "takeaway": "To hesitate is to pause before acting. Practice the transition between keys as well as each key on its own."
    },
    {
      "id": "read-the-empty-side-of-the-card",
      "category": "Learning",
      "title": "The Empty Side of the Card",
      "text": "For a week, Niko read both sides of every vocabulary card before bed. The words looked familiar, yet he could not use them at breakfast. He changed one thing. Before turning each card over, he tried to say a sentence with the missing word. Soon the pauses grew shorter.",
      "takeaway": "Retrieval means bringing information back from memory. Familiarity is the feeling that you have seen it before."
    },
    {
      "id": "read-the-price-of-an-empty-seat",
      "category": "Economics",
      "title": "The Price of an Empty Seat",
      "text": "A small theater sold its last few seats at a discount ten minutes before the curtain rose. My friend wondered why the manager did not wait for a better offer. The manager pointed to the clock. Tomorrow she could sell another ticket, but she could never sell tonight's empty seat again.",
      "takeaway": "A discount is a reduction in price. Some opportunities lose their value at a particular time."
    },
    {
      "id": "read-the-real-cost-of-jam",
      "category": "Economics",
      "title": "The Real Cost of Jam",
      "text": "We counted the price of fruit, sugar and jars before selling homemade jam at the fair. By noon every jar was gone. My sister added one more line to the bill for the hours we had spent stirring and washing up. Our impressive profit suddenly looked much smaller.",
      "takeaway": "Revenue is money from sales. Profit is what remains after costs. Labor has value even when nobody sends a bill."
    },
    {
      "id": "read-the-printer-that-remembered",
      "category": "Technology",
      "title": "The Printer That Remembered",
      "text": "The office printer fell silent just before lunch. Six people pressed the print button a second time. When a technician replaced the empty paper tray, the machine began producing copies of the same six reports in pairs. We learned to check the waiting list before sending another request.",
      "takeaway": "A queue stores jobs that are waiting their turn. Repeating a request can add a duplicate job."
    },
    {
      "id": "read-the-clock-in-the-photograph",
      "category": "Technology",
      "title": "The Clock in the Photograph",
      "text": "Two cameras recorded the same bicycle race. In one set of pictures, the winner appeared to cross the finish line before the race began. A volunteer found a clock in the background of both sets. Comparing its hands with the recorded times revealed that one camera was an hour slow.",
      "takeaway": "A timestamp records when an event occurred. To synchronize clocks is to make them agree."
    },
    {
      "id": "read-the-handle-on-the-wrong-side",
      "category": "Design",
      "title": "The Handle on the Wrong Side",
      "text": "A new glass door had a handsome brass handle on each side. Visitors kept pulling on the side that opened with a push. The shop owner replaced just one handle with a flat plate. By closing time, the only fingerprints on that side were in the middle of the plate.",
      "takeaway": "A cue is a signal that suggests an action. The shape of an object can give a cue without words."
    },
    {
      "id": "read-a-map-for-tired-eyes",
      "category": "Design",
      "title": "A Map for Tired Eyes",
      "text": "The first map of our campsite showed every tree and footpath in fine green lines. After dark, nobody could find the washroom. We printed a second map with three large landmarks and a thick line from the tents. A child with a flashlight led us straight there.",
      "takeaway": "A landmark is an easy place to recognize. The level of detail a reader needs depends on the task."
    },
    {
      "id": "read-a-rain-check",
      "category": "Work",
      "title": "A Rain Check",
      "text": "I invited a colleague to lunch on a busy afternoon. She asked for a rain check, though the sky was clear. The next morning she stopped by with a menu and two free hours on her calendar. That was when I understood that the weather had never entered the conversation.",
      "takeaway": "To take a rain check means to decline an invitation now while hoping to accept another time."
    },
    {
      "id": "read-the-number-on-the-whiteboard",
      "category": "Work",
      "title": "The Number on the Whiteboard",
      "text": "During a planning meeting, someone wrote twelve on the whiteboard. The designer meant twelve pages, the printer assumed twelve copies, and the courier expected twelve boxes. We spent the next five minutes adding units to every number. The rest of the meeting went unusually well.",
      "takeaway": "A unit tells you what a number measures. An assumption is something you accept before checking."
    },
    {
      "id": "read-the-chair-beside-the-piano",
      "category": "Music",
      "title": "The Chair Beside the Piano",
      "text": "At rehearsal, the pianist stopped in the middle of a familiar tune. The youngest singer had been rushing through a quiet passage. Instead of counting aloud, the pianist pulled up a chair and tapped a slow beat on the seat. This time the whole choir took a breath together.",
      "takeaway": "Tempo is the speed of a piece of music. A steady pulse gives performers a shared sense of time."
    },
    {
      "id": "read-a-pocket-full-of-buttons",
      "category": "Everyday Life",
      "title": "A Pocket Full of Buttons",
      "text": "Grandfather kept spare buttons in an old tea tin. One rainy Sunday we sorted them by color, size and number of holes. At the bottom was a square wooden button that matched nothing else. He sewed it to the lid of the sewing basket so we could lift it with one finger.",
      "takeaway": "A spare is an extra item kept for later. To repurpose something is to give it a new use."
    }
  ];

  const GOVT_EXAMS = [
    {
      "id": "office-public-reading-rooms",
      "title": "Public Reading Rooms",
      "text": "The district library proposes to extend evening access to its reading rooms during the examination season. A trial at the northern branch showed that demand was greatest between six and eight, particularly among students who travelled from nearby villages. Under the revised arrangement, visitors may reserve a desk in advance or request an unoccupied place at the entrance. At least one quarter of the available seats will remain open to readers without reservations. Staff will record attendance at regular intervals and invite comments on lighting, ventilation and noise. The committee will consider these observations alongside the additional cost of electricity and supervision before deciding whether the longer schedule should continue throughout the year. Quiet carrels upstairs will be reserved for individual revision, leaving the basement lounge free for group discussion."
    },
    {
      "id": "office-coastal-survey-records",
      "title": "Coastal Survey Records",
      "text": "A survey of the eastern shoreline has revealed considerable variation in the width of sandy beaches along a relatively short stretch of coast. The survey team placed permanent markers above the usual reach of the tide and measured the distance from each marker to the water at comparable stages of the tidal cycle. Photographs taken from fixed positions provide a separate record of changes in the shape of the dunes. Local fishing crews have volunteered to report unusual deposits of driftwood after severe storms. These reports will help the surveyors choose locations for additional visits. The preliminary maps are intended for research and should not be used to determine the legal boundaries of private holdings. A waterproof case containing a compass, a folding ruler and spare batteries accompanies each expedition."
    },
    {
      "id": "office-repair-of-market-roofs",
      "title": "Repair of Market Roofs",
      "text": "An inspection of the covered market identified several loose tiles above the western arcade and a blocked drain behind the vegetable stalls. Repairs will proceed in sections so that traders can continue to serve customers during normal business hours. Contractors must place protective screens around the active section and keep the central passage clear for deliveries. Temporary stalls of equal size will be offered to vendors whose regular positions fall within the enclosed area. The market supervisor will publish a weekly plan showing the order in which each row is affected. After the final inspection, representatives of the traders will join the maintenance staff for a demonstration of the new gutter cleaning equipment. Bakery proprietors may arrange early unloading of flour, yeast and perishable ingredients through the courtyard gate."
    },
    {
      "id": "office-rural-transport-connections",
      "title": "Rural Transport Connections",
      "text": "Residents of the hill settlements have requested a closer connection between the morning bus and the first train to the regional capital. At present the bus arrives shortly after the train departs, leaving passengers with a wait of nearly an hour. Moving the departure forward by twenty minutes would resolve this difficulty on most days. However, the same vehicle carries children to a primary school on its return journey. The transport office has therefore prepared two alternative timetables and asked families to indicate which arrangement would cause less inconvenience. Written replies may be left with the driver in a sealed envelope. A summary of the consultation will appear at every stop along the route. Weekend excursions to the mountain observatory and the botanical gardens are unaffected by these proposals."
    },
    {
      "id": "office-storage-of-agricultural-produce",
      "title": "Storage of Agricultural Produce",
      "text": "Several growers have formed a cooperative to share the expense of storing fresh produce before shipment. Each member will receive a numbered set of reusable crates and a weekly statement of the space occupied by those crates. Fruit arriving at the warehouse will be weighed, examined for bruising and separated according to its expected date of dispatch. A clerk will enter the lot number on both the receiving slip and the shelf label. This procedure allows a damaged consignment to be traced without disturbing unrelated stock. Members who collect their produce earlier than planned should notify the warehouse by noon so that vacant space can be assigned to another farm. Insulated curtains between adjacent chambers allow pears and peaches to mature at slightly different temperatures."
    },
    {
      "id": "office-apprenticeship-workshop",
      "title": "Apprenticeship Workshop",
      "text": "Applications are invited for a practical course in the repair of mechanical clocks. The training workshop can accommodate twelve apprentices at a time, with a separate bench and a complete set of hand tools for each participant. During the first month, instructors will demonstrate how to dismantle a simple movement, identify worn components and prepare an accurate sketch of the assembly. Later exercises will involve adjusting a pendulum and comparing the performance of several restored clocks over a full week. Candidates need no previous employment in the trade, but should be able to read a scale and follow a written sequence of instructions. Completed projects will be displayed at the annual exhibition of local crafts. A magnifying lens is essential for detecting scratches on polished brass wheels and miniature steel springs."
    },
    {
      "id": "office-preservation-of-sound-recordings",
      "title": "Preservation of Sound Recordings",
      "text": "The municipal archive has received a collection of interviews recorded on magnetic tape over four decades. Many of the labels contain only a surname and the approximate location of the conversation. Before making digital copies, the archivists will examine the accompanying notebooks for dates, spelling corrections and evidence of permission to share the material. Where a speaker requested a period of restricted access, the corresponding recording will remain unavailable until the agreed date. Volunteers familiar with local dialects may assist in preparing transcripts of the interviews cleared for public use. Uncertain expressions should be marked for further review rather than silently replaced with a more familiar phrase. The catalogue will distinguish eyewitness testimony from personal recollections of stories told by relatives."
    },
    {
      "id": "office-water-consumption-review",
      "title": "Water Consumption Review",
      "text": "A comparison of monthly meter readings at public buildings has drawn attention to an unexpected increase in water consumption at the sports complex. The number of visitors remained steady, and the swimming pool was closed for renovation during most of the period under consideration. An overnight test indicated a continuous flow through a supply pipe serving the outdoor courts. Maintenance officers subsequently discovered a defective valve beneath a paved walkway. The valve has been replaced and the surrounding surface restored. Future reports will distinguish between water used for routine cleaning, irrigation and special events. This distinction should make it easier to investigate a sudden departure from the normal pattern of use. A portable detector has been ordered to locate hidden leaks without excavating extensive trenches."
    },
    {
      "id": "office-allocation-of-exhibition-space",
      "title": "Allocation of Exhibition Space",
      "text": "The organizers of the regional science exhibition have received more proposals than the main hall can accommodate. To ensure a reasonable balance of subjects, the selection panel will first group entries by field and then assess the clarity of each proposed demonstration. Projects requiring a steady supply of power must include an estimate of their electrical load. Experiments involving delicate instruments may be assigned to a quieter room away from the main entrance. Each participating school will receive a floor plan indicating the dimensions of its stand and the nearest storage cupboard. Teachers are requested to check these details before arranging transport for models that cannot be taken apart. An illustrated booklet will introduce younger audiences to astronomy, robotics, chemistry and applied mathematics."
    },
    {
      "id": "office-courtyard-tree-inventory",
      "title": "Courtyard Tree Inventory",
      "text": "A recent inventory of trees growing in school courtyards recorded the species, approximate height and condition of each specimen. Pupils helped measure the circumference of the trunks while gardeners noted signs of decay or damage to the roots. Several mature trees provide shade for outdoor lessons and have been included in plans for future improvements to the grounds. In places where paving has restricted the movement of rainwater into the soil, the landscape team recommends replacing a narrow strip of concrete with a permeable surface. The work will begin during the summer recess. Photographs taken from the classroom windows will assist later comparisons of canopy growth and seasonal changes in foliage. The nursery has supplied native seedlings to replace the shrubs lost during last winter's frost."
    },
    {
      "id": "office-community-translation-service",
      "title": "Community Translation Service",
      "text": "The information desk at the civic centre receives frequent requests for assistance with letters written in unfamiliar languages. A small translation service will operate on Wednesday afternoons for an initial period of six months. Residents should bring a legible copy of the relevant document and indicate which sections they find difficult to understand. Interpreters will explain ordinary correspondence and help visitors prepare brief replies in their preferred language. Documents requiring a certified translation must be referred to a qualified professional outside the scheme. To protect confidentiality, no personal papers will be retained at the desk after an appointment. Only the language requested and the duration of the session will be entered in the monthly activity report. Printed glossaries of common terms relating to housing, employment and childcare can be borrowed overnight."
    },
    {
      "id": "office-festival-waste-collection",
      "title": "Festival Waste Collection",
      "text": "Preparations for the lantern festival include a separate collection system for discarded paper, food scraps and reusable serving dishes. Clearly illustrated signs will be attached to containers at the entrance to each dining area. Stall operators have agreed to accept returned bowls regardless of which kitchen originally supplied them. A washing station behind the pavilion will handle the evening rush, with clean utensils delivered to vendors on a continuous circuit. At the close of each session, the collection crew will weigh the remaining waste and record any difficulty encountered in sorting it. The results will inform the purchase of supplies for the autumn fair and the placement of additional return points. Compost from vegetable peelings will eventually enrich the flower beds surrounding the concert lawn."
    },
    {
      "id": "office-release-of-research-grants",
      "title": "Release of Research Grants",
      "text": "Recipients of the small research grant will receive an initial payment upon acceptance of the approved budget. The remaining balance will be released after the submission of a short progress statement and an itemized account of expenditure. Researchers who expect a substantial change in the cost of materials should explain the circumstances before placing an order. Requests to transfer funds between categories will be considered at the next meeting of the finance panel. Receipts for equipment must include the supplier's name and a description sufficient to identify the purchase. At the end of the project, reusable instruments will be added to a shared register so that other departments can locate them. Travel allowances cover economy fares and modest accommodation but exclude entertainment and optional sightseeing tours."
    },
    {
      "id": "office-access-to-the-museum-gallery",
      "title": "Access to the Museum Gallery",
      "text": "An independent review of the museum entrance found that visitors using wheelchairs could reach the main gallery only by passing through a delivery yard. The trustees have approved a new ramp beside the front steps and automatic doors at the inner lobby. A scale model of the proposed entrance will be available for inspection during the design exhibition. Visitors are encouraged to comment on the angle of approach, the visibility of signs and the amount of room provided for turning. The architect will also consult parents who use pushchairs and guests who rely on walking aids. Construction dates will be announced once the final drawings have been accepted. Tactile guides and raised lettering are being evaluated in partnership with blind and partially sighted visitors."
    },
    {
      "id": "office-observation-of-migrating-birds",
      "title": "Observation of Migrating Birds",
      "text": "Every spring a network of observers records the arrival of migrating birds at a chain of inland wetlands. Each group follows the same route at dawn and notes the number of individuals seen during a fixed period. Observers are asked to describe cloud cover, wind direction and any disturbance that might influence the count. A flock circling above two adjoining ponds should be reported only once. Where identification is uncertain, a distant photograph or a description of the call may be submitted for examination by an experienced member. The completed records will be compared with earlier seasons to identify sites where changes in vegetation may warrant closer study. Binoculars, field guides and lightweight telescopes can be collected from the ranger's cabin at sunrise."
    },
    {
      "id": "office-temporary-postal-arrangements",
      "title": "Temporary Postal Arrangements",
      "text": "While the central post office undergoes structural repairs, a temporary counter will operate in the former ticket hall opposite the railway station. Customers may purchase stamps, collect registered letters and send parcels weighing up to ten kilograms. Heavier packages will be accepted at the sorting depot on Mill Road. Existing collection notices remain valid and do not need to be exchanged for new forms. A separate window will serve customers who have arranged to redirect mail following a change of address. The entrance nearest the platform closes before the last afternoon collection, so visitors arriving late should use the doorway facing the public square. Normal service will resume after the building inspection. A row of secure lockers beside the staircase offers an alternative means of parcel retrieval."
    },
    {
      "id": "office-textile-training-centre",
      "title": "Textile Training Centre",
      "text": "The weaving centre intends to establish a reference collection of fabrics produced on traditional wooden looms. Experienced weavers have offered samples showing how the spacing of threads affects the weight and flexibility of the finished cloth. Each sample will be mounted on a card bearing the name of the fibre, the type of dye and a diagram of the pattern. Trainees will be permitted to handle duplicate pieces during practical lessons, while the originals will be stored in shallow drawers away from direct sunlight. The centre welcomes contributions from households that still keep records of earlier weaving methods. Contributors may request the return of family notebooks after the relevant pages have been copied. Natural pigments obtained from bark, leaves and crushed seeds occupy a prominent position in the display."
    },
    {
      "id": "office-street-lighting-assessment",
      "title": "Street Lighting Assessment",
      "text": "Complaints about glare from recently installed street lamps have prompted an evening inspection of the residential quarter. Engineers measured the brightness of the pavement at regular distances from each lamp and examined the direction of light entering nearby windows. On several corners the fittings had been tilted to illuminate a wider area than the original design required. Adjustable shields will be fitted at those locations for a trial period. Pedestrians and cyclists will be invited to describe their experience of the revised lighting on both clear and rainy evenings. The assessment will consider whether people can distinguish the edge of the pavement without facing an uncomfortable source of direct light. Astronomers have welcomed the reduction in stray reflections above the rooftops of the historic neighbourhood."
    },
    {
      "id": "office-emergency-rehearsal-at-the-theatre",
      "title": "Emergency Rehearsal at the Theatre",
      "text": "The theatre management will conduct a rehearsal of its communication procedures before the winter programme begins. Ushers, stage technicians and visiting performers will assemble in the auditorium for a briefing on their respective duties. At a signal from the stage manager, each team will receive a written description of an imaginary interruption to the performance. Participants will then explain how they would pass accurate information to colleagues working in other parts of the building. An observer will note any delay caused by unclear terminology or conflicting instructions. The exercise will conclude with a discussion of the proposed announcements and an opportunity for staff to suggest simpler wording. Participants from the orchestra, costume department and lighting booth will nominate a spokesperson for each shift."
    },
    {
      "id": "office-revision-of-the-town-directory",
      "title": "Revision of the Town Directory",
      "text": "The next edition of the town directory will include a subject index covering voluntary associations, evening classes and public facilities. Entries in the previous edition were arranged solely by the official names of the organizations, which made it difficult to locate a service without knowing its provider. Under the new system, a resident seeking a place to practise music can consult a single heading for rehearsal rooms, instrument loans and instruction. Editors will contact each organization to verify opening hours and preferred methods of enquiry. Groups that meet at different venues throughout the year should supply a permanent contact address instead of listing a location that may soon become obsolete. Audio and large print formats will be distributed through libraries, clinics and neighbourhood advice centres."
    }
  ];

  const CODE_SNIPPETS = [
    {
      "id": "sample-reading-time",
      "title": "JavaScript / Reading time",
      "text": "function readingMinutes(article, pace = 210) { const words = article.trim().match(/\\S+/g) || []; return Math.ceil(words.length / pace); } const label = readingMinutes(\"Tea on the terrace\") + \" min\";"
    },
    {
      "id": "sample-train-platforms",
      "title": "TypeScript / Train platforms",
      "text": "type StopInfo = { name: string; platform?: number }; function displayStop(stop: StopInfo): string { const track = stop.platform ?? \"pending\"; return stop.name + \" / \" + track; }"
    },
    {
      "id": "sample-library-cards",
      "title": "Python / Library cards",
      "text": "def overdue(cards, today): return sorted(card[\"title\"] for card in cards if card[\"due\"] < today and not card[\"returned\"])"
    },
    {
      "id": "sample-ferry-tickets",
      "title": "SQL / Ferry tickets",
      "text": "SELECT pier, COUNT(*) AS sailings, SUM(tickets) AS riders FROM ferry_log WHERE service_day >= '2026-04-01' GROUP BY pier HAVING SUM(tickets) > 50 ORDER BY riders DESC, pier;"
    },
    {
      "id": "sample-tea-menu",
      "title": "CSS / Tea menu",
      "text": ".tea-menu { display: flex; flex-wrap: wrap; gap: 0.75rem; padding: 1rem; } .tea-menu > article { flex: 1 1 14rem; border-inline-start: 3px solid #687d42; padding-inline: 12px; }"
    },
    {
      "id": "sample-ticket-batches",
      "title": "Go / Ticket batches",
      "text": "func batches(tickets, seats int) int { if tickets <= 0 || seats <= 0 { return 0 }; full := tickets / seats; if tickets % seats != 0 { full++ }; return full }"
    },
    {
      "id": "sample-fruit-bins",
      "title": "Rust / Fruit bins",
      "text": "fn ripe_bins(weights: &[u32], minimum: u32) -> usize { weights.iter().filter(|&&weight| weight >= minimum).count() }"
    },
    {
      "id": "sample-photo-inventory",
      "title": "Bash / Photo inventory",
      "text": "for photo in ./gallery/*.jpg; do [ -f \"$photo\" ] || continue; bytes=$(wc -c < \"$photo\"); printf '%s: %s bytes\\n' \"${photo##*/}\" \"$bytes\"; done"
    },
    {
      "id": "sample-rain-gauge",
      "title": "JavaScript / Rain gauge",
      "text": "const millimeters = [0, 7, 3, 0, 11, 5]; const wetDays = millimeters.filter(value => value > 0); const total = wetDays.reduce((sum, value) => sum + value, 0);"
    },
    {
      "id": "sample-lantern-labels",
      "title": "Python / Lantern labels",
      "text": "labels = [f\"Row {row:02d}, seat {seat}\" for row in range(1, 5) for seat in \"ABCDEF\"]; print(\" | \".join(labels[:6]))"
    },
    {
      "id": "sample-garden-plots",
      "title": "SQL / Garden plots",
      "text": "SELECT p.plot_id, p.crop FROM plots AS p LEFT JOIN visits AS v ON p.plot_id = v.plot_id AND v.visit_date = CURRENT_DATE WHERE v.plot_id IS NULL ORDER BY p.plot_id;"
    },
    {
      "id": "sample-gallery-captions",
      "title": "CSS / Gallery captions",
      "text": ".prints figure { position: relative; margin: 0; } .prints figcaption { position: absolute; inset: auto 0 0; padding: 8px 12px; color: white; background: rgb(0 0 0 / 65%); }"
    },
    {
      "id": "sample-parcel-scale",
      "title": "TypeScript / Parcel scale",
      "text": "type Parcel = { grams: number; fragile: boolean }; const needsReview = ({ grams, fragile }: Parcel): boolean => fragile || grams > 1250;"
    },
    {
      "id": "sample-market-receipts",
      "title": "Rust / Market receipts",
      "text": "fn receipt(cents: u64) -> String { let whole = cents / 100; let change = cents % 100; format!(\"Total: ${}.{:02}\", whole, change) }"
    }
  ];

  const BIZ_TEMPLATES = [
    {
      "id": "desk-replacement-parts",
      "title": "Replacement parts",
      "template": "Hello {{name}}, we have reserved {{count}} brass drawer pulls for {{company}}. Please quote {{orderId}} at the {{city}} collection desk on {{date}} after {{time}}. The sample on your original order had a different finish, so please check the color before signing."
    },
    {
      "id": "desk-conference-seating",
      "title": "Conference seating",
      "template": "Dear {{name}}, the seating plan for your {{city}} workshop now includes {{count}} chairs and two clear aisles. Could you send the final speaker list by {{time}} on {{date}}? We will keep the stage layout unchanged until we hear from you. Reference: {{ticket}}."
    },
    {
      "id": "desk-print-proof",
      "title": "Print proof",
      "template": "Proof {{orderId}} is ready for {{company}}. The fold now falls between the map and the timetable. Please ask {{name}} to approve both sides by {{time}} on {{date}} so that we can print {{count}} copies for the morning delivery."
    },
    {
      "id": "desk-return-credit",
      "title": "Return credit",
      "template": "Thank you for returning the display stands, {{name}}. We inspected the hinges and issued a credit of USD {{amount}} to {{company}} on {{date}}. The credit will appear on your next statement under reference {{ticket}}. No further action is required."
    },
    {
      "id": "desk-delivery-window",
      "title": "Delivery window",
      "template": "Our driver will reach the {{city}} warehouse at {{time}} on {{date}} with order {{orderId}}. The shipment contains {{count}} cartons of paper. Please confirm that the side entrance will be open and that {{name}} can sign for the delivery."
    },
    {
      "id": "desk-room-change",
      "title": "Room change",
      "template": "Hello {{name}}, your team briefing on {{date}} has moved from the lobby to the studio on level 3. The start time remains {{time}}. Visitors should collect a badge marked {{company}} at reception. Please use {{ticket}} if you need to amend the guest list."
    },
    {
      "id": "desk-equipment-rental",
      "title": "Equipment rental",
      "template": "We can supply {{count}} folding tables for the {{city}} event on {{date}}. The revised rental fee is USD {{amount}}, including delivery and pickup. To accept this offer, reply with the booking code {{orderId}} and the name of your site manager."
    },
    {
      "id": "desk-catalog-correction",
      "title": "Catalog correction",
      "template": "Dear {{name}}, we corrected the dimensions of the blue storage box in the {{company}} catalog. The replacement page is dated {{date}}. Please recycle the previous sheet and quote {{ticket}} if you need another set of printed labels."
    },
    {
      "id": "desk-workshop-attendance",
      "title": "Workshop attendance",
      "template": "The attendance report for {{city}} is complete. We counted {{count}} visitors at the door on {{date}}. Two groups arrived under a single reservation, which explains the difference between the register and the booking system. Please file this note with {{ticket}}."
    },
    {
      "id": "desk-missing-accessory",
      "title": "Missing accessory",
      "template": "Hello {{name}}, we found the missing lens cap in the carrying case returned by {{company}}. You may pick it up at the {{city}} service counter before {{time}} on {{date}}. Bring the receipt for {{orderId}} so that our team can match it to the correct camera."
    }
  ];

  const DYN = {
    names: ['Jo Reed', 'Ari Chen', 'Bo Lin', 'Sam Pine', 'Mia Ford', 'Lee West'],
    companies: ['Cedar Kite Studio', 'Lime Gate Press', 'Blue Pebble Works', 'Willow Loom Workshop'],
    cities: ['Taipei', 'Chiayi', 'Tainan', 'Hsinchu', 'Taichung', 'Kaohsiung'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  };

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function randRange(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function materializeBizPassage(tplObj) {
    const vars = {
      name: pick(DYN.names),
      company: pick(DYN.companies),
      city: pick(DYN.cities),
      orderId: `OR-${randRange(10400, 99850)}`,
      ticket: `SUP-${randRange(2100, 9899)}`,
      amount: `${randRange(85, 4850)}.${String(randRange(10, 95))}`,
      date: `${pick(DYN.months)} ${randRange(2, 28)}`,
      time: `${String(randRange(9, 17)).padStart(2, '0')}:${pick(['00', '15', '30', '45'])}`,
      count: String(randRange(12, 96))
    };
    const text = tplObj.template.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] || k);
    return { id: tplObj.id, title: tplObj.title, text };
  }

  global.TypingTest.passages = {
    STORIES,
    GOVT_EXAMS,
    CODE_SNIPPETS,
    BIZ_TEMPLATES,
    materializeBizPassage
  };
})(window);

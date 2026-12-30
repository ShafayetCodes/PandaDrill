'use strict';
// New, separate pools. IDs and order are persistent across releases.
// For each measure, 12 first-stage items and 9 common second-stage items
// are joined by one of two six-item sets. Keep each passage contiguous.
const mockForms = [];
(function buildForms() {
  const text = (skill, question) => Object.assign(question, {skill});
  const read = (passage, ...items) => items.map(([skill, body, answers, why, n]) =>
    Object.assign(mc(body, answers, why, n), {passage, kind:'Reading comprehension', skill}));
  const data = (caption, table, ...items) => items.map(q => Object.assign(q, {caption, table, skill:'data'}));
  function form(name, issue, verbal, quant) {
    const prefix = 'm' + mockForms.length;
    function saveSets(sets, side) {
      return sets.map((items, stage) => items.map((q, index) => {
        const id = prefix + side + stage + '_' + index;
        bank[id] = Object.assign(q, {id, form:name, topic:side==='q'?1:q.passage?3:2});
        return id;
      }));
    }
    mockForms.push({name, issue, v:saveSets(verbal,'v'), q:saveSets(quant,'q')});
  }
  form('Mock 1', 'A community benefits more from preserving public spaces than from attracting new commercial development.', [
   [
    tc('The curator’s captions were deliberately ____. She wanted visitors to form their own interpretations without a lengthy explanation.','terse|polemical|exhaustive|speculative|ornate','The contrast with a lengthy explanation calls for brevity. Terse means brief and direct.'),
    two('Although the committee’s opening statement sounded (i) ____, the exceptions in its final paragraph made the policy quite (ii) ____.','categorical|tentative|ambiguous','flexible|inviolable|concise','Exceptions soften a seemingly absolute statement. Categorical and flexible supply that contrast.'),
    tc('Because only well-preserved sites entered the sample, the apparent prevalence of stone tools may be an ____ of the selection process.','artifact|indictment|incentive|anticipation|endorsement','An artifact is a pattern introduced by the method rather than the underlying population.'),
    ...read('The city offered rebates for pale roofs to reduce summer heat. Homes receiving rebates used less electricity in July than homes without them. Yet most applicants had also installed insulation that winter. To separate the two effects, researchers compared insulated homes with and without a new pale roof. The difference narrowed but did not vanish.',
     ['ideas','Why does the author describe the second comparison?','To show an attempt to isolate the contribution of the roofs|To establish that insulation has no value|To argue for larger rebates|To explain how pale paint is made|To document a rise in electricity prices','The second comparison holds insulation more nearly constant.'],
     ['evidence','Which finding would most weaken the inference that the remaining difference was caused by the roofs?','Pale-roof homes also used more efficient cooling systems.|The city extended the rebate program.|Insulation was equally thick in the two groups.|Electricity prices were uniform.|Both groups had similar floor areas.','An additional difference in cooling efficiency could explain the remaining gap.'],
     ['evidence','Which statements does the passage support?','Most applicants had added insulation.|The second comparison found a smaller gap.|The rebate paid for all of each roof.','Both the insulation history and the narrower gap are reported. No reimbursement amount is given.',2]),
    se('The orchestra’s path to financial stability was hardly ____. Every gain in ticket revenue was followed by a new expense.','smooth|profitable|discouraging|untroubled|expensive|obscure','Smooth and untroubled both describe a path free from difficulties, which hardly negates.'),
    se('To keep the study manageable, the team had to ____ the scope of its inquiry.','curtail|clarify|publicize|narrow|duplicate|justify','Curtail and narrow both reduce the scope. Clarifying it need not reduce it.'),
    se('Her interviews reveal a notably ____ administrator, one who regularly changed procedures in response to local concerns.','responsive|reticent|arbitrary|receptive|rigid|impartial','Responsive and receptive both fit an administrator open to feedback.'),
    ...read('A diary may record a journey in a few lines while devoting pages to an ordinary meal. Critics sometimes read such disparities as a ranking of what the diarist valued. But a traveler who expects to recount the journey in lectures may use the diary mainly to capture details unlikely to survive in memory. The space given to an event may therefore reflect the writer’s intended use of the document.',
     ['ideas','Which claim best states the main point?','The purpose of a diary can affect how much attention it gives an event.|Most journeys matter less than meals.|Diaries are more reliable than lectures.|Writers usually forget their journeys.|A diary should give equal space to each event.','The lecturer illustrates how intended use can explain the unequal space.'],
     ['ideas','The example of lectures primarily serves to do what?','Supply an alternative explanation for an observation|Disprove the reliability of all travel writing|Contrast two methods of transportation|Describe how to organize a speech|Identify a contradiction in a diary','A lecture plan can explain a short entry without implying indifference.'],
     ['evidence','What would most help decide between the critics’ account and the author’s alternative in this case?','A letter in which the traveler explains the choice of details|The exact length of the route|The number of meals on the journey|A list of popular lecture halls|The price of paper a century later','A contemporary account of the writer’s intentions directly bears on the rival explanations.'])
   ],[
    tc('For a thinker usually hostile to grand theories, her willingness to propose one here is ____.','anomalous|characteristic|predictable|obligatory|irrelevant','Her usual opposition makes this departure unusual.'),
    two('The map appears (i) ____ because its boundaries are crisp, but the surveyors themselves (ii) ____ the positions of several markers.','precise|provisional|illegible','disputed|certified|publicized','Crisp boundaries imply precision. Disagreement about markers undercuts it.'),
    tc('In a debate dominated by abstractions, the shopkeeper’s detailed account provided a welcome ____ to sweeping generalizations.','corrective|tribute|prelude|incentive|supplementary generalization','A concrete case can check or correct overly broad claims.'),
    ...read('When asked to rank twelve paintings, students favored works they had previously glimpsed during a lecture. The effect disappeared when the same students were asked which paintings should enter a museum collection. Familiarity, it seems, need not influence advice in the same way it influences taste.',
     ['ideas','The passage hinges on a distinction between which two things?','Personal preference and institutional recommendation|New paintings and old paintings|Art and scientific illustration|Museums and private galleries|Memory and recognition','Students distinguished their favorites from their choices for a collection.'],
     ['evidence','What evidence would most directly challenge the suggested distinction?','In a larger replication, prior exposure equally increased both rankings and museum recommendations.|Students remembered the lecture well.|Few participants had visited galleries.|Twelve works were shown again.|Students disagreed about color.','Equal effects in both tasks would undermine the proposed difference.']),
    se('The new index makes a once ____ collection of letters easy for nonspecialists to navigate.','inaccessible|priceless|coherent|impenetrable|scattered|pristine','Inaccessible and impenetrable describe what readers previously struggled to use.'),
    se('The field notes ____ the idea that the island was uninhabited, for they record several occupied houses.','refute|illustrate|anticipate|disprove|reinforce|complicate','Occupied houses directly contradict the assertion of no inhabitants.'),
    ...read('A railway company advertises a shorter average delay after revising its timetable. Trains now leave as before but are scheduled to arrive ten minutes later. A passenger interested only in time spent aboard has little reason to celebrate.',
     ['ideas','What is the author’s attitude toward the advertised improvement?','Skeptical about its practical value|Enthusiastic about new equipment|Indifferent to travel time|Certain that departures are earlier|Puzzled by passenger demand','The author questions whether the new metric benefits travelers.'],
     ['evidence','Which fact is needed to determine whether typical journeys got faster?','Actual elapsed travel times before and after the revision|The number of stations with clocks|The advertised delay alone|The railway’s annual wage bill|The price of a return ticket','Elapsed times measure the experience of a passenger aboard.'])
   ],[
    tc('Rather than conceal the flaw, the engineer was ____ about it in her report.','candid|evasive|forgetful|indifferent|silent','The contrast with concealment signals openness.'),
    se('A second review was ____ because it covered exactly the same material and revealed nothing new.','redundant|valuable|timely|superfluous|thorough|novel','Redundant and superfluous both mean unnecessary.'),
    se('By the end of the drought the reservoir’s supply was ____, with scarcely enough water for a week.','meager|stable|ample|scant|growing|contaminated','Meager and scant describe an inadequate amount.'),
    ...read('River otters disappeared from a park long before its water was cleaned. They returned only after the park built a wildlife corridor connecting the river to a nearby reserve. Biologists think clean water helped the otters survive but that access was the immediate obstacle to their return.',
     ['ideas','What explanation do the biologists favor?','A route into the park was missing.|The otters disliked clean water.|Water quality never mattered.|The reserve kept all its otters indoors.|Otters returned before the corridor existed.','The corridor removed the access obstacle.'],
     ['evidence','Which observation would support this explanation?','Tracking collars show otters entering through the corridor.|All otters in the reserve disappeared decades earlier.|The river was inaccessible even after construction.|Visitors disliked the new signs.|The park shortened its hours.','Direct tracking would demonstrate use of the new route.'],
     ['ideas','In context, “immediate” most nearly means what?','Most directly relevant|Extremely rapid|Very temporary|Imaginary|Unimportant','Access was the direct obstacle, regardless of how long it lasted.'])
   ],[
    two('The theorist’s reputation for (i) ____ is peculiar since what looks like repeated recantation is usually a (ii) ____ of claims she has held for decades.','vacillation|dogmatism|brevity','refinement|repudiation|concealment','Apparent reversals suggest wavering, but refining a long-held claim preserves its core.'),
    se('Far from rendering the objection moot, the discovery merely ____ it, giving the critics a more precise target.','sharpened|obviated|forestalled|crystallized|discredited|rehearsed','Both verbs mean bringing the objection into clearer focus.'),
    se('The witness was ____ about dates, qualifying even recollections that independent records later confirmed.','circumspect|mendacious|emphatic|guarded|prescient|voluble','Circumspect and guarded both signal caution, even when the witness was right.'),
    ...read('A coastal settlement’s pottery changes abruptly at a sediment layer once associated with an invasion. Nearby pollen records now suggest a shift to salt-tolerant crops around the same time. Since the new pots are particularly suited to brining, some archaeologists prefer an explanation involving local innovation. The pollen chronologies, however, were calibrated by assigning the pottery transition a date inferred from the alleged invasion.',
     ['evidence','What difficulty does the last sentence raise?','The timing evidence may depend on the interpretation being questioned.|The new vessels cannot hold liquid.|Pollen always travels too far to be useful.|Invaders never use salt.|The settlement lacked a coast.','The crop chronology relies on a date borrowed from the invasion account.'],
     ['evidence','Which discovery would most directly strengthen the case for local development?','Independently dated local workshops with successive prototypes preceding the supposed invasion|A distant coast with similar pollen|Salt residue on only imported pots|A second chronology using the same calibration|A census of modern residents','A sequence of local prototypes before the event supplies an independent line of evidence.'],
     ['ideas','Which best characterizes the author’s position?','A plausible alternative has a weakness in its supporting evidence.|The invasion is conclusively documented.|The pollen record makes chronology irrelevant.|Both explanations are impossible.|Only vessel shape can reveal migration.','The author presents the innovation hypothesis and then qualifies its evidentiary basis.'])
   ]
  ],[
   [
    text('numbers',qc('The positive integer n has exactly two positive divisors.','The number of positive divisors of n²','3',2,'n must be prime. The divisors of its square are 1, n and n².')),
    text('algebra',qc('x is real and x² = 5x.','x','2',3,'The equation factors as x(x − 5) = 0. Both 0 and 5 are possible.')),
    text('geometry',qc('A circle has circumference 10π.','Its area','24π',0,'The radius is 5, so the area is 25π.')),
    text('data',qc('A data set is 1, 4, 4, 5, 16.','The median','The mean',1,'The median is 4 and the sum is 30, giving a mean of 6.')),
    text('ratios',mc('After two successive discounts of 10% and 20%, a bag costs 54. What was its original price?','75|70|72|76|80','The final price is 0.9 × 0.8 = 0.72 times the original. Divide 54 by 0.72.')),
    text('algebra',num('If 3x + 2y = 19 and x − y = 3, what is x?',5,'Substitute y = x − 3 to obtain 5x − 6 = 19.')),
    text('chance',mc('Two cards are drawn without replacement from five red and three blue cards. What is the probability both are blue?','3/28|9/64|1/8|3/14|5/14','Multiply 3/8 by 2/7 and reduce.')),
    text('geometry',mc('Which values could be the third side of a triangle with sides 7 and 11?','5|15|4|18|20','The third side is strictly between 4 and 18.',2)),
    ...data('Daily trips by bicycle',['Route|May|June','West|80|100','East|50|75','North|70|65'].map(r=>r.split('|')),
      mc('Which route recorded the largest percentage increase from May to June?','East|North|West|East and West tied|All three tied','East rose 25/50 = 50%, West rose 20/80 = 25% and North fell.'),
      num('By what percent did the total number of trips increase from May to June? Enter the number without the percent sign.',20,'Totals rose from 200 to 240. The change is 40/200 = 20%.')),
    text('numbers',mc('What is the remainder when 2¹⁷ is divided by 7?','4|0|1|2|6','Powers of 2 repeat remainders 2, 4, 1 every three steps. The exponent 17 leaves 2 after division by 3.')),
    text('ratios',num('Two identical taps together fill a tank in 9 hours. How many hours would three such taps need?',6,'Each tank takes 18 tap-hours, so three taps take 18/3 hours.'))
   ],[
    text('algebra',qc('a < b < 0.','1/a','1/b',0,'The difference is (b − a)/(ab), which is positive.')),
    text('geometry',qc('Two sides of a rectangle are x and 12 − x, where 0 < x < 12.','Area of the rectangle','37',1,'The area equals 36 − (x − 6)² and cannot exceed 36.')),
    text('chance',qc('Events E and F have probabilities 0.4 and 0.5.','Probability of both events','0.2',3,'Their overlap can range from 0 to 0.4. Independence is not given.')),
    text('numbers',mc('What is the smallest positive integer k for which 72k is a perfect square?','2|3|4|6|8','72 is 2³ × 3². Multiply by 2 to make both exponents even.')),
    text('algebra',num('A sequence starts at 2. Each term after the first is 3 times the preceding term minus 1. What is the fourth term?',41,'The terms are 2, 5, 14 and 41.')),
    text('geometry',mc('A line through (1, 5) and (4, 11) crosses the x-axis at which x-coordinate?','−3/2|−3|−1/2|3/2|3','The slope is 2 and the intercept is 3. Set 2x + 3 to zero.')),
    text('data',mc('A group of 12 has mean 68 and a group of 8 has mean 83. What is the combined mean?','74|73|75|75.5|76','The total is 12 × 68 + 8 × 83 = 1,480. Divide by 20.')),
    text('ratios',num('A solution containing 12% salt by mass is mixed with 30 g of pure water. The mixture is 9% salt. How many grams of solution were present at first?',90,'Salt mass stays fixed. Solve 0.12x = 0.09(x + 30).')),
    text('chance',mc('A team picks a chair and a different secretary from six members. How many assignments are possible?','30|12|15|24|36','Choose the chair in 6 ways and the secretary in 5. Roles matter.'))
   ],[
    text('numbers',qc('Integer k is divisible by 12.','The remainder when k is divided by 6','1',1,'All multiples of 12 are divisible by 6, so the remainder is zero.')),
    text('geometry',num('A triangle has base 15 and perpendicular height 8. What is its area?',60,'Multiply the base by the height and halve the product.')),
    text('ratios',mc('A printer makes 75 copies in 3 minutes. At this rate how many does it make in 8 minutes?','200|150|180|225|250','The rate is 25 per minute. Multiply by 8.')),
    text('algebra',mc('If 2x − 3 > 7, which values could be x?','6|8|3|4|5','Adding 3 and dividing by 2 gives x > 5.',2)),
    text('data',num('The mean of 4, 8, 11 and y is 9. What is y?',13,'The four values total 36, of which 23 is known.')),
    text('chance',mc('A fair die is rolled once. What is the probability of a prime result?','1/2|1/6|1/3|2/3|5/6','There are three primes from 1 through 6, namely 2, 3 and 5.'))
   ],[
    text('numbers',qc('n is a positive integer and the product of the integers 1 through n ends in exactly three zeros.','n','15',3,'15! through 19! each have three factors of 5. Equality and greater values are possible.')),
    text('geometry',num('A right triangle has legs 9 and 12. What is the radius of its inscribed circle?',3,'Its area is 54, the hypotenuse is 15 and the semiperimeter is 18. Divide area by semiperimeter.')),
    text('ratios',mc('A train covers one third of the distance at 30 km/h and the rest at 60 km/h. What is the average speed in km/h?','45|40|42|48|50','For 90 km the first 30 km take one hour and the last 60 take one hour. Divide 90 by 2.')),
    text('algebra',mc('For x ≠ 2, which values satisfy (x² − 9)/(x − 2) < 0?','−4|5/2|−2|2|3|4','The sign is negative for x < −3 or 2 < x < 3. The roots and the pole are excluded.',2)),
    text('data',num('Five distinct positive integers have median 8 and mean 10. What is the greatest possible largest value?',30,'Minimize the other four as 1, 2, 8 and 9. Their sum is 20, leaving 30.')),
    text('chance',mc('In a random arrangement of the letters A, A, B, C, D, what is the probability that the two As are separated by exactly one letter?','3/10|1/5|1/4|2/5|1/2','Choose two positions out of five in 10 ways. The favorable pairs are (1,3), (2,4) and (3,5).'))
   ]
  ]);
  form('Mock 2', 'Universities should give students as much responsibility for designing their education as the faculty have.', [
   [
    tc('The physician’s confidence was ____ by the small number of patients in the trial, which made a firm conclusion premature.','tempered|vindicated|inflated|confirmed|engendered','A small sample moderates confidence. Tempered expresses that restraint.'),
    tc('Although celebrated as an iconoclast, the designer was surprisingly ____ in her choice of building materials, relying on brick and timber.','conventional|profligate|audacious|capricious|experimental','Familiar materials contrast with her reputation for breaking conventions.'),
    two('The debate was (i) ____ only on the surface. Beneath the courteous exchanges lay a (ii) ____ disagreement over who should pay.','amicable|acrimonious|chaotic','bitter|minor|settled','Courtesy makes the surface friendly, while the hidden disagreement must be sharp.'),
    ...read('A bookshop began arranging novels by the places in which they are set. Sales rose the following month, when a nearby theater also began a festival of literary adaptations. The owner credited the new arrangement. A clerk pointed out that nearly all the additional sales were of novels featured at the festival.',
     ['ideas','What is the main function of the clerk’s observation?','It offers grounds for a competing explanation.|It disproves the sales records.|It shows that the novels were mislabeled.|It explains the origins of the festival.|It establishes that customers disliked the arrangement.','The concentration of new sales suggests an effect of the festival.'],
     ['evidence','Which finding would best support the owner’s explanation over the alternative?','Stores outside the festival area using the same new arrangement also saw a similar rise, unlike matched stores retaining the old layout.|Most customers kept their receipts.|The theater sold out every show.|The shop displayed festival posters.|Most extra books were purchased by theater patrons.','The comparison removes festival exposure and contrasts the two layouts.'],
     ['evidence','Which facts are supplied in the passage?','Sales increased after the change.|Most extra sales involved festival titles.|The shop cut prices on novels.','The first and second statements are explicit. No price change is described.',2]),
    se('Her willingness to return repeatedly to the abandoned problem was evidence of extraordinary ____.','tenacity|eloquence|hesitation|persistence|discretion|ingenuity','Repeatedly returning to a difficult task shows persistence or tenacity.'),
    se('The schedule was ____, allowing the organizers to move a lecture without disrupting the rest of the program.','adaptable|rigorous|ambitious|flexible|tentative|intricate','Adaptable and flexible both indicate the schedule easily accommodated change.'),
    se('The apprentices initially found the notation ____, but after a week they could read it effortlessly.','opaque|familiar|tedious|inscrutable|redundant|primitive','The contrast with easy reading points to notation that was hard to understand.'),
    ...read('Some early radio dramas sound implausibly formal to modern listeners. One explanation is that actors borrowed stage conventions. Another is that early microphones rewarded careful enunciation. Recordings made by the same actors in two studios with different microphones display strikingly different diction even when the script is unchanged.',
     ['ideas','What is the passage mainly concerned with?','Explaining a feature of early radio performance|Defending the quality of modern drama|Tracing the invention of radio|Cataloging famous stage actors|Disputing the accuracy of scripts','The formality of delivery is the phenomenon both accounts address.'],
     ['evidence','The last sentence lends particular support to which idea?','Equipment may have influenced delivery.|The scripts were frequently rewritten.|The actors had no stage training.|All microphones produced identical effects.|Early actors avoided formal language.','Holding actors and script constant makes the different equipment a plausible explanation.'],
     ['evidence','Which additional information would most complicate the comparison?','One studio’s director instructed actors to speak much more formally.|The recordings lasted the same length of time.|The cast was identical.|Both studios operated in the same city.|The actors recorded the script twice.','The director’s instructions would provide another reason for the diction to change.'])
   ],[
    tc('The essay’s ostensible subject is navigation, but a recurrent interest in family loyalties makes it an ____ meditation on kinship.','implicit|irrelevant|exhaustive|overt|unrelated','The underlying theme is indirectly expressed and therefore implicit.'),
    two('Because reports of the bird were (i) ____, the team postponed any announcement until a clear photograph could (ii) ____ them.','unsubstantiated|definitive|fabricated','corroborate|supplant|obscure','Reports lacking evidence need confirmation. Calling them fabricated goes beyond the information given.'),
    se('The bylaws remained ____ for years. No one invoked them, yet no vote was taken to repeal them.','dormant|contentious|invalid|inactive|popular|binding','Dormant and inactive both capture existence without use.'),
    ...read('The first edition of the atlas omits several inhabited islands. The publisher’s correspondence reveals that captains supplied coordinates for each one. The engraver, however, was paid by the sheet and charged extra for revisions after the plates were prepared.',
     ['ideas','What assumption does the correspondence most directly challenge?','The islands were omitted because their locations were unknown to the publisher.|The atlas required engraving.|Some captains kept logs.|Revisions could cost money.|The islands were inhabited.','Coordinates were supplied, so a lack of location information alone is a doubtful explanation.'],
     ['evidence','Which finding most strengthens the suggested financial explanation?','The coordinates arrived after engraving, and the publisher refused the extra fee.|The engraver visited the islands.|Most readers lived inland.|The islands were small.|The plates were made of copper.','Late coordinates and a refused charge directly connect the omission with revision costs.']),
    tc('The experiment’s chief virtue was its ____. Another laboratory needed only ordinary tools and an afternoon to repeat it.','simplicity|novelty|secrecy|unpredictability|costliness','The time and materials needed indicate an uncomplicated procedure.'),
    se('The politician’s praise was so ____ that even his supporters were unsure whether he endorsed the proposal.','equivocal|effusive|sincere|ambiguous|unqualified|strident','Equivocal and ambiguous both describe praise open to more than one interpretation.'),
    ...read('Some seed banks prioritize rare species. Others prioritize populations whose growing conditions differ sharply from the rest of their species’ range. A common plant at the dry edge of its range may carry traits valuable to future agriculture even if the plant as a whole is secure.',
     ['ideas','The dry-edge example illustrates the value of preserving what?','Distinctive populations of widespread species|Only the rarest species|Every seed in a single field|Species unable to tolerate drought|A single standard growing environment','Common plants may vary in adaptive traits across their range.'],
     ['evidence','Which observation most supports the second strategy?','Plants from the dry edge consistently withstand drought better in identical test conditions.|Seed packets are inexpensive.|The plant is abundant in wet areas.|All populations respond identically to drought.|Dry sites are difficult to visit.','A controlled comparison supports a useful difference associated with the population.'])
   ],[
    tc('The poet avoided ornate phrases, preferring words that were ____ and familiar.','plain|arcane|misleading|florid|technical','Plain contrasts with ornate and agrees with familiar.'),
    se('As the storm approached, the captain took the ____ step of returning to harbor before dark.','prudent|extravagant|belated|sensible|reckless|hasty','Prudent and sensible describe a reasonable precaution.'),
    se('The argument was ____ by new evidence that contradicted its central assumption.','undermined|illustrated|reinforced|weakened|anticipated|endorsed','Contrary evidence weakens or undermines an argument.'),
    ...read('A town replaced bright lights along a beach with dimmer lamps aimed at the ground. Fewer newly hatched turtles then crawled toward the road. Volunteers suspect that artificial light had drawn the turtles away from the sea.',
     ['ideas','Why did the volunteers mention artificial light?','To explain the change in the turtles’ direction|To justify building a road|To measure rainfall|To compare turtle species|To explain a change in sea level','The volunteers propose that the brighter lights attracted hatchlings inland.'],
     ['evidence','Which evidence would further support their view?','At a second beach, shielding lights also reduced movement toward a road.|Another beach had no turtles.|Road traffic increased in winter.|The price of lamps rose.|Water temperatures varied by season.','A similar result elsewhere adds support to the proposed effect.'],
     ['ideas','The final sentence states which of the following?','A proposed explanation|A measured count of turtles|An instruction to drivers|A prediction of sea level|A description of lamp design','The word suspect introduces a hypothesis.'])
   ],[
    two('What the editor dismissed as (i) ____ proved, on comparison with the manuscript, to be a series of (ii) ____ deviations that signaled changes of narrator.','inadvertent slips|calculated effects|useful clues','deliberate|inconsequential|erratic','The apparent errors turn out to have a systematic literary purpose.'),
    se('The critic’s apparent concession actually ____ her thesis by restricting it to the cases for which the evidence was strongest.','fortified|compromised|circumvented|bolstered|displaced|qualified','The restriction can make the argument more defensible. Fortified and bolstered express this shared effect.'),
    se('His account is ____ on the very point readers most want resolved, supplying a date but no motive for the resignation.','reticent|dogmatic|expansive|uncommunicative|persuasive|chronological','Both reticent and uncommunicative convey withholding the desired explanation.'),
    ...read('An archive of petitions appears to show a steep decline in disputes over fishing rights after a new court opened. Yet the court’s clerks had been instructed to classify petitions by the remedy requested. A quarrel once filed under fishing might thus appear under compensation. The new system, intended to standardize records, may have made the historical series less comparable precisely because it was applied so consistently.',
     ['ideas','What is paradoxical about the new system?','Consistent classification within one period can obscure comparisons across periods.|Fewer petitions required more clerks.|Public records were deliberately hidden.|Fishing rights became compensation payments.|The court abandoned classification altogether.','A uniform new convention can create a sharp discontinuity with earlier records.'],
     ['evidence','Which investigation would best test whether fishing disputes actually declined?','Reclassifying petitions from both periods by their underlying subject|Counting only records filed under fishing in the new system|Comparing salaries of clerks|Determining how many courts exist today|Examining the type of ink used','A common subject rule would make the counts comparable.'],
     ['evidence','Which conclusion is warranted by the passage alone?','The trend in one label is insufficient to establish a decline in disputes.|Fishing disputes definitely increased.|Every compensation request concerned fishing.|Court clerks ignored instructions.|No remedy was ever requested before the reform.','The change in labels allows other explanations. The true direction remains uncertain.'])
   ]
  ],[
   [
    text('numbers',qc('n is an integer with remainder 2 on division by 5.','The remainder when 3n is divided by 5','1',2,'Write n = 5k + 2. Then 3n = 15k + 6, leaving remainder 1.')),
    text('algebra',qc('−1 < x < 0.','x³','x',0,'Cubing reduces the magnitude here. For a negative number, the result is greater.')),
    text('geometry',qc('A right circular cylinder has radius 2 and height 5.','Its volume','21π',1,'The volume is π × 2² × 5 = 20π.')),
    text('ratios',qc('An account earns positive interest at a fixed annual rate, compounded annually. There are no deposits or withdrawals.','Interest earned in year 2','Interest earned in year 1',0,'The second year starts with a higher balance.')),
    text('chance',mc('How many distinct pairs can be selected from 9 players if order does not matter?','36|18|45|72|81','There are 9 × 8 ordered pairs. Divide by 2 for unordered pairs.')),
    text('algebra',num('For f(x) = 2x² − 3, what is f(f(2))?',47,'First obtain f(2) = 5. Then f(5) = 50 − 3.')),
    text('geometry',mc('Two similar triangles have areas in the ratio 9 to 25. The larger perimeter is 40. What is the smaller perimeter?','24|14.4|15|20|30','Take the square root of the area ratio to get a length ratio of 3 to 5.')),
    text('numbers',mc('Which numbers are divisible by both 6 and 8?','48|72|18|36|60','Multiples of the least common multiple, 24, satisfy both conditions.',2)),
    ...data('Library loans',['Branch|Print|Digital','Elm|120|80','Oak|80|120','Fir|100|50'].map(r=>r.split('|')),
     num('What percentage of all loans at Oak were digital? Enter the number without the percent sign.',60,'At Oak, 120 of 200 loans were digital.'),
     mc('What fraction of all digital loans came from Fir?','1/5|1/3|1/4|2/5|1/6','Fir accounts for 50 out of 250 digital loans.')),
    text('ratios',num('A crew can pave a road in 8 days and a second crew can pave it in 12 days. At constant rates, how many days do they need together?',4.8,'Together they pave 1/8 + 1/12 = 5/24 of the road per day. The time is 24/5 days.')),
    text('algebra',mc('For what value of k does x² + kx + 18 have roots −3 and −6?','9|−9|3|6|18','Expand (x + 3)(x + 6). The coefficient of x is 9.'))
   ],[
    text('data',qc('A list contains six distinct real numbers. Each number is increased by 7.','The new standard deviation','The original standard deviation',2,'Adding the same constant changes the mean but leaves every deviation unchanged.')),
    text('chance',qc('One marble is selected at random from a bag containing only red and blue marbles, with at least one of each.','The probability of red','1/2',3,'The relative counts are unknown. Red may be more or less common than blue.')),
    text('geometry',qc('A triangle has sides 5, 5 and 6.','Its area','13',1,'Its altitude divides the base into lengths of 3. The height is 4 and the area is 12.')),
    text('numbers',num('What is the smallest positive multiple of 9 that leaves remainder 1 when divided by 7?',36,'The first four multiples of 9 give remainders 2, 4, 6 and 1.')),
    text('ratios',mc('A fund loses 20% of its value. By what percent must it grow from its new value to recover the loss?','25%|16%|20%|22%|40%','An initial 100 falls to 80. A gain of 20 on 80 is 25%.')),
    text('algebra',mc('Which integers satisfy |2x + 3| ≤ 5?','−4|−1|1|−5|2|3','Solve −5 ≤ 2x + 3 ≤ 5 to obtain −4 ≤ x ≤ 1.',3)),
    text('geometry',num('What is the distance between (−3, 4) and (5, −2)?',10,'The coordinate differences have magnitudes 8 and 6. Their squared sum is 100.')),
    text('data',mc('The median of 2, 5, 8, 10 and 30 is compared with the median after 6 is added as a sixth observation. How does the median change?','Decreases by 1|Increases by 1|Stays the same|Decreases by 2|Increases by 2','The new middle pair is 6 and 8. Its mean is 7, down from 8.')),
    text('chance',mc('A bag contains four green and two yellow counters. If two are drawn without replacement, what is the probability of different colors?','8/15|4/15|1/3|2/5|3/5','There are 4 × 2 mixed pairs among 15 unordered pairs.'))
   ],[
    text('numbers',qc('p is a positive even integer.','The remainder when p² is divided by 4','0',2,'Writing p = 2k gives p² = 4k².')),
    text('ratios',num('In a group the ratio of adults to children is 3 to 5. If there are 40 people, how many are adults?',15,'Each of the eight parts represents five people. Adults account for three parts.')),
    text('geometry',mc('A square has perimeter 28. What is its area?','49|7|14|56|196','The side length is 28/4 = 7. Square it.')),
    text('algebra',mc('Which value satisfies 5x + 8 = 3x + 20?','6|2|4|8|14','Subtract 3x and then 8 to get 2x = 12.')),
    text('chance',mc('A fair coin is tossed twice. What is the probability of at least one head?','3/4|1/4|1/3|1/2|2/3','Only two tails fails. Subtract 1/4 from 1.')),
    text('data',num('What is the range of 3, 6, 6, 11 and 21?',18,'Subtract the minimum, 3, from the maximum, 21.'))
   ],[
    text('numbers',qc('A positive integer n has exactly four positive divisors.','The number of distinct prime factors of n','1',3,'A prime cube such as 8 has one distinct prime factor. A product such as 6 has two.')),
    text('ratios',num('One third of a full tank of pure juice is withdrawn and replaced with water. This operation is repeated after mixing thoroughly. If 20 liters of juice remain, what is the tank capacity in liters?',45,'Each replacement retains 2/3 of the juice. Divide 20 by 4/9.')),
    text('geometry',mc('A square of side 6 is inscribed in a circle. What is the area inside the circle but outside the square?','18π − 36|36π − 36|9π − 18|12π − 36|18π − 18','The diagonal is 6√2 and equals the diameter. The squared radius is 18. Subtract the square’s area.')),
    text('algebra',mc('If x + 1/x = 4, what is x³ + 1/x³?','52|16|48|60|64','Expand the cube of the given sum and subtract 3(x + 1/x) = 12.')),
    text('chance',mc('From a group of 4 seniors and 5 juniors, 3 students are chosen at random. What is the probability exactly 2 are seniors?','5/14|2/7|1/3|3/7|10/21','Choose 2 of 4 seniors and 1 of 5 juniors in 30 ways out of 84 possible groups.')),
    text('data',num('A set of 10 values has mean 14. Removing the largest two leaves a mean of 11. If the two removed values differ by 6, what was the largest value?',29,'The two values total 140 − 88 = 52. Half the sum of 52 and 6 is 29.'))
   ]
  ]);
})();

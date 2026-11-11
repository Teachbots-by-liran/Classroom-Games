/* Maya's Timeline: all questions and levels. Edit here; the offline game and the live game both read this file. */
const SLOT = {
  A:{name:'a point in the past'},
  B:{name:'a stretch in the past, with a point inside it'},
  C:{name:'generally'},
  D:{name:'a stretch right now'},
  E:{name:'a point in the future'},
  F:{name:'a stretch from the past up to now'},
  G:{name:'a point before another point in the past'}
};

// PRESENT, part 1: the shapes one at a time, in this order (letters as in SLOT above)
const SHAPE_ORDER = ['A', 'E', 'C', 'D', 'B', 'F', 'G'];

// PRESENT, part 2: Maya's Friday on one timeline (one sentence per shape)
const DEMO = [
  {s:'Every Friday, Maya works at her uncle’s falafel stand.', a:'C', clues:['Every Friday','works']},
  {s:'She has worked at the falafel stand for two years.', a:'F', clues:['has worked','for two years']},
  {s:'Last Friday, she woke up late.', a:'A', clues:['Last Friday','woke up']},
  {s:'She was running to the bus stop when her phone fell.', a:'B', clues:['was running','fell']},
  {s:'When she got to the bus stop, the bus had left.', a:'G', clues:['When she got to the bus stop','had left']},
  {s:'Right now, she is using her grandma’s old phone.', a:'D', clues:['Right now','is using']},
  {s:'Next Friday, she will set three alarms.', a:'E', clues:['Next Friday','will set']}
];

// LEVEL 1 — Place it · The football match
const PLACE = [
  {s:'Maya plays football every Tuesday.', a:'C', clues:['plays','every Tuesday']},
  {s:'Last Tuesday, Maya scored a goal.', a:'A', clues:['Last Tuesday','scored']},
  {s:'She was running to the goal when she fell.', a:'B', clues:['was running','fell']},
  {s:'Right now, Maya is sitting on the bench.', a:'D', clues:['Right now','is sitting']},
  {s:'Next week, her team will play in Haifa.', a:'E', clues:['Next week','will play']},
  {s:'The coach always shouts “Run!”', a:'C', clues:['always','shouts']},
  {s:'Yesterday, Maya’s team lost the game.', a:'A', clues:['Yesterday','lost']},
  {s:'At the moment, Maya is drinking water.', a:'D', clues:['At the moment','is drinking']},
  {s:'Maya was talking to a friend when the coach called her.', a:'B', clues:['was talking','called']},
  {s:'Tomorrow, Maya will buy new football shoes.', a:'E', clues:['Tomorrow','will buy']},
  {s:'Maya’s dad watches every game.', a:'C', clues:['watches','every game']},
  {s:'Last week, the ball hit the coach’s car.', a:'A', clues:['Last week','hit']},
  {s:'Maya has played for the team for three years.', a:'F', clues:['has played','for three years']},
  {s:'The coach has worked at the school since 2020.', a:'F', clues:['has worked','since 2020']},
  {s:'When Maya arrived, the game had started.', a:'G', clues:['When Maya arrived','had started']},
  {s:'Maya had eaten a big lunch before the game, so she felt slow.', a:'G', clues:['had eaten','before the game']}
];

// LEVEL 2 — Choose it (time word or verb form) · The school trip
const CHOOSE = [
  {slot:'A', pre:'Last month, Maya’s class ', post:' to the desert.', opts:['goes','went','is going','will go'], a:'went'},
  {slot:'B', pre:'The students ', post:' when the bus stopped.', opts:['sang','were singing','sing','will sing'], a:'were singing'},
  {slot:'D', pre:'Right now, Maya ', post:' the photos from the trip.', opts:['looks at','looked at','is looking at','will look at'], a:'is looking at'},
  {slot:'C', pre:'Maya’s class ', post:' a trip every year.', opts:['takes','took','is taking','will take'], a:'takes'},
  {slot:'E', pre:'', post:' year, the class will visit Jerusalem.', opts:['Last','Next','Every'], a:'Next'},
  {slot:'A', pre:'', post:' week, Maya lost her hat on the bus.', opts:['Last','Next','Every'], a:'Last'},
  {slot:'C', pre:'', post:' morning, the teacher counts the students.', opts:['Last','Every','Next'], a:'Every'},
  {slot:'B', pre:'Maya ', post:' a photo when a camel walked past.', opts:['takes','was taking','is taking','will take'], a:'was taking'},
  {slot:'E', pre:'Tomorrow, Maya ', post:' the photos to Grandma.', opts:['sends','sent','will send','was sending'], a:'will send'},
  {slot:'D', pre:'Maya is writing about the trip ', post:'.', opts:['last week','right now','every day','tomorrow'], a:'right now'},
  {slot:'A', pre:'On the first night, the students ', post:' under the stars.', opts:['sleep','slept','are sleeping','will sleep'], a:'slept'},
  {slot:'C', pre:'Camels ', post:' a lot of water.', opts:['drink','drank','are drinking','will drink'], a:'drink'},
  {slot:'F', pre:'Maya ', post:' the teacher since first grade.', opts:['knows','knew','has known','will know'], a:'has known'},
  {slot:'F', pre:'', post:' the trip started, Maya has taken 200 photos.', opts:['Since','When','Next'], a:'Since'},
  {slot:'G', pre:'By the time the bus came back, the students ', post:' all their sandwiches.', opts:['ate','had eaten','have eaten','will eat'], a:'had eaten'}
];

// LEVEL 3 — Fix it · Grandma’s birthday (tap the wrong verb, then choose the fix)
const FIX = [
  {slot:'A', t:['Yesterday,','Maya','will buy','a cake','for Grandma.'], err:2, opts:['buys','bought','is buying'], a:'bought'},
  {slot:'C', t:['Grandma','is drinking','tea','every afternoon.'], err:1, opts:['drinks','drank','will drink'], a:'drinks'},
  {slot:'D', t:['Right now,','Maya','wrote','a birthday card.'], err:2, opts:['writes','is writing','will write'], a:'is writing'},
  {slot:'E', t:['Next Saturday,','the family','had','a big party.'], err:2, opts:['has','was having','will have'], a:'will have'},
  {slot:'B', t:['Grandma','sleeps','when','the family','came in.'], err:1, opts:['was sleeping','is sleeping','will sleep'], a:'was sleeping'},
  {slot:'A', t:['Last night,','Maya','is calling','Grandma.'], err:2, opts:['calls','called','will call'], a:'called'},
  {slot:'C', t:['Grandma','always','will tell','funny stories.'], err:2, opts:['tells','told','is telling'], a:'tells'},
  {slot:'E', t:['Tomorrow,','Maya','sang','a song for Grandma.'], err:2, opts:['sings','will sing','was singing'], a:'will sing'},
  {slot:'F', t:['Grandma','lives','in her flat','since 1990.'], err:1, opts:['lived','has lived','will live'], a:'has lived'},
  {slot:'G', t:['When Maya arrived,','Grandma','has already cut','the cake.'], err:2, opts:['already cuts','had already cut','will already cut'], a:'had already cut'}
];

// LEVEL 4 — Build it (one distractor tile each) · mixed stories
const BUILD = [
  {slot:'A', tiles:['Maya','ate','eats','three falafels','yesterday'], ans:['Maya ate three falafels yesterday','Yesterday Maya ate three falafels']},
  {slot:'D', tiles:['Maya','is','was','waiting for','her new phone','right now'], ans:['Maya is waiting for her new phone right now','Right now Maya is waiting for her new phone']},
  {slot:'C', tiles:['the coach','opens','opened','the gate','every morning'], ans:['The coach opens the gate every morning','Every morning the coach opens the gate']},
  {slot:'E', tiles:['the class','will','visit','visited','Jerusalem','next year'], ans:['The class will visit Jerusalem next year','Next year the class will visit Jerusalem']},
  {slot:'B', tiles:['Maya','was','sleeping','sleeps','when','her alarm','rang'], ans:['Maya was sleeping when her alarm rang','When her alarm rang Maya was sleeping']},
  {slot:'A', tiles:['Grandma','opened','opens','her present','last night'], ans:['Grandma opened her present last night','Last night Grandma opened her present']},
  {slot:'F', tiles:['Maya','has','had','worked','at the stand','for two years'], ans:['Maya has worked at the stand for two years','For two years Maya has worked at the stand']},
  {slot:'G', tiles:['the bus','had','has','left','when','Maya','got to the stop'], ans:['The bus had left when Maya got to the stop','When Maya got to the stop the bus had left']}
];

const LEVELS = [
  {title:'Place it', story:'The football match', prop:'ball', how:'Read the sentence. Tap where it goes on the timeline.', data:PLACE, n:14, base:100, limit:18},
  {title:'Choose it', story:'The school trip', prop:'camera', how:'Look at the timeline. Choose the word that fits.', data:CHOOSE, n:14, base:100, limit:18},
  {title:'Fix it', story:'Grandma’s birthday', prop:'cake', how:'One verb is wrong for the timeline. Tap it, then choose the right one.', data:FIX, n:10, base:150, limit:25},
  {title:'Build it', story:'All of Maya’s week', prop:'phone', how:'Look at the timeline. Tap the words in order to build the sentence.', data:BUILD, n:8, base:200, limit:35}
];

// LIVE GAME — how often the projector shows the top 5: 1 = after every question, 3 = after every third question.
const LIVE = {top5Every:1};


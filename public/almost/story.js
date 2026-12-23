/* Almost: the whole story as data. The scripts in stories/almost/*.md are the readable version.
   Step helpers below; the engine (engine.js) plays them. {you} becomes the class's screen name. */

const CONTACTS = {
  sam:    {name:'samsquatch04', group:'Friends'},
  dani:   {name:'dani.boo', group:'Friends'},
  jordan: {name:'jordan_k', group:'Friends'},
  theo:   {name:'theo.t', group:'Friends'},
  dad:    {name:'dad_at_home', group:'Family'},
  marco:  {name:'reelvideo_marco', group:'Work'},
  mom:    {name:'Mom', group:null},          // not on chat: calls up from downstairs
  group:  {name:'Conversation', group:null}, // the group chat window
};

/* ---- step helpers ---- */
const msg = (w, f) => (t, o) => Object.assign({m:w, f, t}, o);
const S = msg('sam', 'sam'), D = msg('dani', 'dani'), J = msg('jordan', 'jordan');
const DAD = msg('dad', 'dad'), MARCO = msg('marco', 'marco'), MOM = msg('mom', 'mom');
const G = (f, t) => ({m:'group', f, t});
const Y = (t, w = 'sam') => ({you:t, w});                 // you type it (no choice)
const SYS = (w, t) => ({m:w, sys:true, t});
const T = (w, ms) => ({typing:w, ms});                    // "… is typing" then stops
const W = ms => ({wait:ms});
const C = (w, opts) => ({choice:opts, w});
const IF = (test, a, b = []) => ({if:test, then:a, else:b});
const OPEN = (w, at) => ({open:w, at}), CLOSE = w => ({close:w}), FOCUS = w => ({focus:w});
const ON = w => ({status:w, to:'on', sound:'in'});
const OFF = w => ({status:w, to:'off', sound:'out'});
const AWAY = (w, away) => ({status:w, to:'away', away});
const BACK = w => ({status:w, to:'on', sound:'in'});
const QUIET = (w, to) => ({status:w, to});                // no sound
const CLOCK = t => ({clock:t}), DATE = d => ({date:d});
const CARD = (text, o) => Object.assign({card:text}, o);
const SET = flags => ({set:flags});
const f = k => st => st.flags[k];                          // flag test
const is = (k, v) => st => st.flags[k] === v;

/* ================= BEFORE (prologue) ================= */
const PROLOGUE = [
  OPEN('sam'),
  S("weather report: can't sleep"),
  C('sam', [
    {t:"that's not weather", then:[S("it's internal weather"), Y('ok. same here then')]},
    {t:'weather report: also awake. 100% chance of being dead tomorrow', fx:{close:1}, then:[S('there it is')]},
  ]),
  S('i have ur cd on right now btw'),
  Y("it's been 3 weeks. u still listen to it?"),
  S('every night. dont make it weird'),
  C('sam', [
    {t:'what track are you on', then:[S('7')]},
    {t:'too late. it is extremely weird', then:[S("ok well. i'm on track 7")]},
  ]),
  S('track 7 is terrible'),
  Y('excuse me. track 7 is the best song on there'),
  S("it's a man yelling about a parking lot for 6 minutes"),
  Y("it's about LONELINESS"),
  S("it's about a parking lot"),
  Y('the parking lot is a METAPHOR'),
  S('for a parking lot'),
  S('lol'),
  W(1500), S('can i ask u something'), Y('always'),
  S('if u could live anywhere. like anywhere in the world. where'),
  C('sam', [
    {t:'somewhere with an ocean. you?', then:[T('sam', 3800), S('here i think')]},
    {t:'here. obviously. this town is paradise', then:[S('lol liar'), T('sam', 3000), S('but same actually. i think i would stay here')]},
  ]),
  S('this town is terrible. but the people are good'),
  S('some of the people'),
  Y('some?'),
  S('one or two'),
  C('sam', [
    {t:'is one of them me', fx:{close:1}, then:[T('sam', 3500), W(1200), S('goodnight {you}'), Y('COWARD'), S(':)')]},
    {t:'name them. right now', then:[S('goodnight {you}'), Y('COWARD'), S(':)')]},
    {t:'lucky them', then:[S('yeah'), S('lucky them'), W(1000), S('goodnight {you}')]},
  ]),
  W(1500), OFF('sam'), W(3000),
  /* then Sam goes quiet: your messages, no answers */
  CARD('<b>Two weeks later</b>'),
  DATE('Thu 4 Nov 2004'), CLOCK('8:47 PM'), {poweron:true}, QUIET('dani', 'on'), OPEN('sam'), W(800),
  SYS('sam', 'Thursday, November 4'),
  ON('sam'), W(1500),
  Y('weather report: sunny. suspicious. where were u at lunch?'),
  W(4000), OFF('sam'), W(2500),
  DATE('Sat 6 Nov 2004'), CLOCK('3:15 PM'), SYS('sam', 'Saturday, November 6'), W(1000),
  Y('hello?'), W(3500),
  DATE('Tue 9 Nov 2004'), CLOCK('10:02 PM'), SYS('sam', 'Tuesday, November 9'), W(1000),
  C('sam', [
    {t:'did i do something?', fx:{honest:1}, then:[]},
    {t:'ok. message me when ur alive', then:[]},
  ]),
  W(3500),
  DATE('Fri 12 Nov 2004'), CLOCK('11:40 PM'), SYS('sam', 'Friday, November 12'), W(1000),
  C('sam', [
    {t:'ok.', then:[]},
    {t:'i miss u, idiot', fx:{close:1}, set:{missed:true}, then:[]},
    {t:'Close the window', silent:true, then:[CLOSE('sam')]},
  ]),
  W(4000),
];

/* ================= MONDAY ================= */
const MONDAY = [
  OPEN('jordan'),
  J('ok so friday is ch 6 7 AND 8??'), J('haddad is insane'),
  C('jordan', [
    {t:"6 to 8. and the lab stuff. we're dead", then:[J('lol ok. see u at the funeral')]},
    {t:'wait the test is FRIDAY?', then:[J("...yes. it's been on the board for 2 weeks"), J('good luck')]},
  ]),
  W(1500), ON('sam'), W(4000), OPEN('sam'),
  C('sam', [
    {t:'hey', fx:{close:1}, then:[T('sam', 1800), W(900), S('hi.')]},
    {t:"oh look who's alive", fx:{honest:1}, then:[T('sam', 3800), S('barely'), S('hi.')]},
    {t:'Wait for Sam to write', silent:true, then:[T('sam', 1500), W(6000), S('hi.'), W(1500), S('are u there'), Y('hey. yeah')]},
  ]),
  W(800), S('i got ur messages'), S('sorry'), W(1500),
  S('so'), S('do u still want ur cd back'),
  C('sam', [
    {t:'you can keep it', fx:{close:1}, set:{keptCD:true}, then:[S("u sure? it's ur cd"), Y("i made it for you. that's kind of how it works"), S('right'), S('ok')]},
    {t:'yeah, bring it tomorrow', fx:{close:-1}, set:{cd:'back'}, then:[S('ok'), S("i'll put it in ur locker")]},
    {t:'oh. i forgot you even had it', fx:{honest:-1}, set:{cd:'forgot'}, then:[S('oh'), S('ok cool')]},
  ]),
  C('sam', [
    {t:'where have you been?', fx:{honest:1}, then:[S('around'), S('busy. family stuff'), Y('for 11 days?'), T('sam', 2500), S('…yeah')]},
    {t:'Say nothing about it', silent:true, then:[W(2000)]},
  ]),
  W(800), OPEN('mom'), MOM("Computer off at 9:30, please. It's a school night."),
  C('mom', [{t:'ok!', then:[MOM('Thank you.')]}, {t:'10??', then:[MOM('9:30.')]}]),
  W(1400), CLOSE('mom'), CLOCK('9:14 PM'),
  S("how's ur week going"), Y("it's monday"), S('right lol'), S('how was ur weekend then'), Y('fine. quiet. you?'), S('busy'),
  T('sam', 2600), W(1500),
  OPEN('dani'), D('OMG'), D('is sam online??? r u guys talking???'), D('did sam say anything'),
  C('dani', [
    {t:'about what?', then:[D('nothing!! nothing. forget it :)')]},
    {t:'dani. go to sleep', then:[D("it's 9pm grandma"), D('ok ok bye :) tell me EVERYTHING later')]},
  ]),
  W(900), FOCUS('sam'), CLOCK('9:21 PM'),
  S('btw'), S('track 7 is still terrible'),
  C('sam', [
    {t:'track 7 is a masterpiece and you know it', fx:{close:2}, set:{track7:true}, then:[
      S("it's still about a parking lot"), Y('the parking lot is still a METAPHOR'), S('lol'), W(1000), S('i missed this'), T('sam', 2200), S('anyway')]},
    {t:'you could have told me that 11 days ago', fx:{honest:1}, then:[
      T('sam', 1600), W(900), T('sam', 1600), W(900), S('yeah'), S('i know'), S("sorry. it's been a weird couple of weeks"), Y('weird how'), S('just weird')]},
    {t:'ok', fx:{close:-1}, then:[S('ok lol'), S('tough crowd'), W(2500)]},
  ]),
  CLOCK('9:26 PM'),
  S('can i ask u something'), S('actually nvm'), S("it's dumb"),
  C('sam', [
    {t:'ask.', fx:{honest:1}, then:[S('are u mad at me')]},
    {t:'ok :)', then:[W(3000), S('ok fine'), S('are u mad at me')]},
    {t:"you can't do that. now you HAVE to", fx:{close:1}, then:[S('are u mad at me')]},
  ]),
  C('sam', [
    {t:'a little.', fx:{honest:1}, set:{mad:'little'}, then:[S("that's fair"), S("that's really fair"), S("i'll explain. i will. just not tonight ok")]},
    {t:'no. why would i be', fx:{honest:-1}, set:{mad:'no'}, then:[S('ok good'), S('good'), T('sam', 2200)]},
    {t:'should i be?', set:{mad:'should'}, then:[T('sam', 3800), S('maybe'), S('probably'), Y("sam what's going on"), S('can we talk tomorrow')]},
  ]),
  W(1000), CLOCK('9:30 PM'), OPEN('mom'), MOM("Time's up. I'm turning it off."), W(1500), CLOSE('mom'),
  S("there's actually something i", {cut:true}),
  {poweroff:true},
  CARD('<b>10:14 pm</b>Everyone’s in bed. You turn the computer back on, very quietly.'),
  {poweron:true}, CLOCK('10:14 PM'), QUIET('dani', 'off'), QUIET('jordan', 'off'),
  W(1200), AWAY('sam', 'sorry. tomorrow. i promise'), {highlight:'sam'}, W(5000),
];

/* ================= TUESDAY ================= */
const TUESDAY = [
  CARD(st => st.flags.keptCD ? 'Earlier today: Sam wasn’t at lunch.'
            : st.flags.cd === 'back' ? 'Earlier today: the CD was in your locker. No note.'
            : 'Earlier today: Sam wasn’t at lunch. You checked twice.'),
  W(800), OPEN('mom'), MOM("Keep it down tonight, okay? Your dad's not feeling great."),
  C('mom', [{t:'ok', then:[MOM('Thank you.')]}, {t:"what's wrong with him?", then:[MOM('Nothing. Long day. Do your homework.')]}]),
  W(1400), CLOSE('mom'), W(1000),
  OPEN('group'), SYS('group', 'dani.boo invited you to a conversation with jordan_k and theo.t'),
  G('dani', 'ok emergency meeting'), G('theo', "is this about the chem test bc i've accepted death"),
  G('jordan', "it's ch 6 to 8 theo. it's not hard. it's just a lot"), G('dani', "NO. it's about friday"),
  G('dani', "sam's goodbye thing. at the sunrise. 7pm"), G('dani', 'we should make a banner or something'),
  G('theo', 'a banner. for a diner'), G('dani', 'yes theo a banner'), G('jordan', "i still can't believe it's saturday"),
  G('theo', "new zealand dude. it's literally the other side of the planet"),
  W(3500), G('dani', 'wait'), G('dani', '{you}? say something'), W(1200), G('dani', 'oh no'), G('dani', "sam told u right?? sam SAID they'd tell u"),
  C('group', [
    {t:'yeah. obviously. i knew', fx:{honest:-1}, then:[G('dani', 'ok phew. ok. u were just quiet'), G('theo', 'so. banner y/n'), Y('sure. banner', 'group')]},
    {t:'told me what', fx:{honest:1}, then:[G('dani', 'oh no'), G('dani', 'oh nonono'), G('jordan', "sam's family is moving. to auckland. new zealand. on saturday"),
      G('jordan', "i'm sorry. we all thought u knew"), G('dani', "i'm going to KILL sam")]},
    {t:'Close the group chat without a word', silent:true, then:[CLOSE('group'), W(1200), OPEN('dani'), D('hey'), D('ur not ok are u'), D("i'm so sorry. i really thought u knew")]},
  ]),
  W(2200), CLOSE('group'), CLOSE('dani'), {highlight:'sam'}, W(5000),
  OPEN('sam'),
  C('sam', [
    {t:'were you going to tell me?', fx:{honest:1}, then:[W(3500), BACK('sam'), S('yes'), S('i was trying to. last night. and then u disappeared'),
      Y('my mom turned the computer off'), S('i figured. i sat there for like an hour anyway')]},
    {t:'so. auckland.', then:[W(2500), BACK('sam'), S('dani?'), Y('dani.'), S('of course'), S('i was going to tell u last night. i swear')]},
    {t:"Don't write. Wait and see if Sam writes", silent:true, fx:{close:-1}, then:[W(2000), CLOCK('9:20 PM'), W(2000), BACK('sam'), S('hey'), S("dani told u didn't she"), S('she just messaged me in all caps')]},
  ]),
  S('i found out on the 4th'),
  Y("the 4th. that's the day you stopped talking to me"),
  S('yeah'), S('my dad got a job there. it all happened really fast'),
  S('and every time i opened a window to tell u i just'), W(900), S('closed it'),
  Y('so you just disappeared'),
  S('which i know was worse'), S('way worse'),
  IF(is('mad', 'little'), [S("u said u were a little mad. u can be a lot mad now. it's allowed")]),
  IF(is('mad', 'no'), [S("and u said u weren't mad. which i didn't believe btw")]),
  IF(is('mad', 'should'), [S('u asked if u should be mad. yeah. u should')]),
  C('sam', [
    {t:"i'm not mad. i just wish i'd had those 11 days", fx:{close:2, honest:1}, then:[T('sam', 3800), S('me too'), S("that's the worst part. i wasted them")]},
    {t:"it's fine. it's whatever", fx:{honest:-1}, then:[S("it's not whatever"), S('but ok')]},
    {t:"you should've told me first. before dani. before anyone", fx:{honest:1}, then:[S('i know'), S('u were the first person i wanted to tell'), S("that's why i couldn't")]},
  ]),
  W(1000), OPEN('jordan'), J('hey. r u ok?'), J('also. study tmrw after school? ch 6'),
  C('jordan', [
    {t:'yeah. library at 3', set:{study:true}, then:[J('cool. bring snacks')]},
    {t:'not really in a studying mood', then:[J('ok. offer stands')]},
  ]),
  W(900), CLOSE('jordan'), FOCUS('sam'),
  S('can i ask u something. for real this time'), S('can we pretend. for 4 days'), S("like nothing's happening. just normal. us being normal"),
  C('sam', [
    {t:'ok. 4 normal days', fx:{close:1}, set:{tue:'pretend'}, then:[S('thank u'), S('really'), S('ok. normal. did u study for chem yet'), Y('no'), S('very normal')]},
    {t:"i don't want to pretend. i want to actually talk about it", fx:{honest:1}, set:{tue:'talk'}, then:[S('ok'), S("that's fair"),
      S("i think i'm scared that if we talk about it it becomes real"), W(1200), S("it's real anyway isn't it")]},
    {t:'why do you even care what we do', fx:{close:-2}, set:{tue:'hurt'}, then:[S('wow'), S('ok'), W(1200), S("i care. that's literally the whole problem")]},
  ]),
  IF(st => st.flags.tue !== 'hurt',
    [S('i have to go. my mom wants me to pack the kitchen'), S("who packs a kitchen 4 days early. we're eating off paper plates"), S('tmrw?'), Y('tmrw.')],
    [W(1500), S('i have to go'), S('tmrw?'), Y('…tmrw.')]),
  W(1500), AWAY('sam', "4 days · i'm sorry"), {highlight:'sam'}, W(4500),
];

/* ================= WEDNESDAY ================= */
const WEDNESDAY = [
  CARD(st => (st.flags.tue === 'pretend' ? 'Earlier today: Sam acted completely normal at school. It was almost worse.'
            : st.flags.tue === 'talk' ? 'Earlier today: you and Sam sat outside at lunch. Neither of you said much. It was okay.'
            : 'Earlier today: Sam didn’t look at you all day.')
            + (st.flags.study ? '<br><br>You studied with Jordan for an hour. You remember nothing.' : '')),
  W(800), QUIET('dad', 'on'), OPEN('dad'),
  DAD('Hi kiddo. This is Dad. Is this how this works?'), DAD('Can you help me with something on the computer later.'),
  DAD("How do you make a résumé in Word. No rush. Don't tell your mom I asked. - Dad"),
  C('dad', [
    {t:'sure dad. 10 min', set:{helpedDad:true}, then:[DAD('Thanks kiddo. - Dad')]},
    {t:'can it wait till tomorrow?', then:[DAD('Sure. No rush. - Dad')]},
  ]),
  W(1000), OPEN('dani'),
  D("ok i wasn't going to say anything"), D('but theo saw sam at the mall today w casey park'), D('at track records. for like an HOUR'), D('just saying'),
  C('dani', [
    {t:'so?', then:[D("so NOTHING. i'm just the messenger")]},
    {t:'casey park?? since when', then:[D("EXACTLY. that's what i said")]},
  ]),
  W(1000), CLOSE('dad'), CLOSE('dani'), W(800),
  {logs:true},
  CLOCK('11:40 PM'), QUIET('dani', 'off'), QUIET('jordan', 'off'), QUIET('theo', 'off'), QUIET('dad', 'off'), W(1000),
  ON('sam'), OPEN('sam'),
  S('my dad plugged the computer back in'), S("it's on the floor now. there's no desk. i'm sitting on the floor"),
  C('sam', [
    {t:'weather report: cloudy. scattered moving boxes.', fx:{close:2}, set:{weather:true}, then:[
      T('sam', 4000), S('oh'), W(1000), S('weather report: my room echoes now'), S("it's so empty u can hear it. like a gym"),
      S("thank u. for that. i didn't think we did that anymore")]},
    {t:'i read our old conversations tonight', need:st => st.flags.read_sep14 || st.flags.read_oct02, fx:{close:1, honest:1}, then:[
      S('which ones'), Y('the late bus one. and the cd one'), S('oh no'), S("i was hoping u didn't save those"), Y('i save all of them'), T('sam', 2200), S('me too')]},
    {t:'so. casey park?', fx:{honest:1, close:-1}, set:{casey:true}, then:[
      S('casey?'), S('oh. the mall. theo has a huge mouth'), S("it's not like that. i promise"), S("i can't tell u what it is. u'll see"), S('please just trust me on this one')]},
    {t:'very dignified', then:[S('extremely dignified'), S("i'm eating cereal out of a mug bc the bowls are packed")]},
  ]),
  S('i found my old bus pass while packing'), S('from september. the late bus'),
  IF(f('read_oct02'), [S('u promised track 7 would change my life. still waiting btw')], [S('feels like a million years ago')]),
  IF(is('tue', 'pretend'), [S('can i be honest. pretending is really hard')]),
  IF(is('tue', 'talk'), [S('u were right yesterday. talking is better')]),
  IF(is('tue', 'hurt'), [S("i'm sorry about yesterday. i'm sorry about all of it")]),
  W(800), QUIET('dad', 'on'), OPEN('dad'),
  IF(f('helpedDad'), [DAD("Thanks for tonight. You're a good kid. Go to sleep. - Dad")], [DAD('Still up? I figured out the résumé. Took 2 hours. - Dad')]),
  Y('night dad', 'dad'), W(900), CLOSE('dad'), QUIET('dad', 'off'), FOCUS('sam'),
  S("what are u going to do when i'm gone"), S("like who's going to argue with u about track 7"),
  C('sam', [
    {t:"nobody. that's a you job", fx:{close:1}, then:[S("i'll do it by email. long emails. with footnotes")]},
    {t:"i'll be fine", fx:{honest:-1}, then:[S('ok. good. i want u to be fine'), S('kind of. not too fine')]},
    {t:"honestly? i don't know", fx:{honest:1}, then:[S('me neither'), S("i don't know who's going to give me weather reports in new zealand"), S("their weather is backwards. it's summer there in december")]},
  ]),
  W(800), S('hey. tomorrow night. can u stay up late?'), S("like really late. after everyone's asleep and nobody's checking"),
  S("there's stuff i want to say and i can't say it at 9pm"),
  C('sam', [
    {t:"i'll be here", fx:{close:1}, then:[S('ok'), S('ok good')]},
    {t:'i have the chem test at 8am friday…', then:[S("i know. i'm sorry"), S('one hour?'), Y('…one hour.')]},
  ]),
  W(1500), AWAY('sam', '3 days'), {highlight:'sam'}, W(4500),
];

/* ================= THURSDAY ================= */
const THURSDAY = [
  OPEN('marco'), MARCO("hey it's marco"), MARCO('can u cover friday 6 to 10? kevin quit lol'), MARCO('time and a half'),
  C('marco', [
    {t:'yes', set:{shift:'yes'}, then:[MARCO('lifesaver')]},
    {t:"sorry, i can't friday", set:{shift:'no'}, then:[MARCO("ugh ok. i'll ask priya")]},
    {t:'can i tell u tomorrow?', set:{shift:'maybe'}, then:[MARCO('tomorrow by 5. i need to know')]},
  ]),
  W(1200), CLOSE('marco'), OPEN('mom'), MOM('Lights out at eleven. I mean it. You have a test tomorrow.'),
  C('mom', [{t:'ok mom', then:[]}]), W(900), CLOSE('mom'),
  W(600), OPEN('jordan'), J('r u ready?? i made 80 flashcards'),
  C('jordan', [
    {t:'ready-ish', then:[J('ready-ish is a word for not ready')]},
    {t:"what's ch 7 about again", then:[J('oh no'), J('OH NO')]},
  ]),
  W(1200), CLOSE('jordan'),
  {poweroff:true, soft:true},
  CARD('<b>12:58 am</b>The house is asleep. Nobody is checking the computer.'),
  {poweron:true}, CLOCK('12:58 AM'), QUIET('dani', 'off'), QUIET('jordan', 'off'), QUIET('marco', 'off'), QUIET('dad', 'off'), W(1500),
  ON('sam'), OPEN('sam'),
  IF(f('weather'), [S("weather report: 1am. clear skies. everyone's asleep")], [S('hey'), S('u stayed up')]),
  S("i'm sleeping on a mattress on the floor"), S("my bed is in a truck somewhere. it's going on a boat"), S('my bed is going on a BOAT'),
  Y('your bed is going to see more of the world than i ever will'),
  S('lol. jealous of a bed'),
  W(1000), S("and i keep thinking. what if i'm a different person there"), S('like what if the new me is worse'),
  C('sam', [
    {t:'then the new you better still email me', fx:{close:1}, then:[S('every day. long ones. with footnotes')]},
    {t:"you won't be worse. you'll just be far", fx:{honest:1}, then:[S('far is worse'), S('but ok')]},
  ]),
  W(1200), S("sorry. it's all me me me this week"), S("ur quiet. not just about me. what's going on at home?"),
  C('sam', [
    {t:"my dad lost his job. i think. nobody's said it out loud", fx:{honest:1, close:1}, then:[
      S('oh'), S("hey. i'm so sorry. that's huge"), S('ur allowed to have stuff going on too u know'), S("it doesn't all have to be about the move")]},
    {t:'nothing. just tired', fx:{honest:-1}, then:[S('ok'), S("but if it's not nothing u can tell me")]},
  ]),
  IF(is('shift', 'yes'), [Y('marco asked me to work friday night. i said yes'), S('friday like'), S('friday friday?'), W(1200), S('oh'), S("no it's ok. it makes sense. it really does")]),
  IF(f('casey'), [S("and the casey thing. i promise u'll understand"), S('soon')]),
  CLOCK('1:31 AM'), W(1000),
  S("ok. i'm going to type something"), S("and u can't answer until i say. deal?"),
  C('sam', [
    {t:'deal', then:[]},
    {t:"that's not how conversations work", then:[S('deal?'), Y('…deal.')]},
  ]),
  T('sam', 2800), W(1800), T('sam', 3200),
  S('october 22. i said one or two people'), W(1600), S('it was one'), W(1400), S('it was always one'), W(2200), S('ok u can talk now'),
  C('sam', [
    {t:"it's me, right?", fx:{honest:1}, set:{thu:'asked'}, then:[T('sam', 2200), W(900),
      S("i'm not answering that at 1:30 in the morning over the internet"), S('ask me tomorrow. at the diner. in person')]},
    {t:'same.', fx:{close:2, honest:1}, set:{thu:'same'}, then:[S('same?'), S('like same same?'), Y('same same.'), T('sam', 3800),
      S('why are we only doing this now'), S('we have one day')]},
    {t:'who?', fx:{honest:-2}, set:{thu:'dodged'}, then:[W(1500), S('…lol'), S('nobody'), S("forget it. it's late. i'm being dramatic")]},
    {t:"sam. you're leaving in two days", fx:{honest:1, close:-1}, set:{thu:'leaving'}, then:[S('i know'),
      S("that's why i'm saying it now and not never"), W(1000), S("or maybe that's why i shouldn't have said it at all")]},
  ]),
  W(1200), CLOCK('1:47 AM'), QUIET('jordan', 'on'), OPEN('jordan'), J('WHY ARE U ONLINE'), J('TEST. IN 6 HOURS'),
  C('jordan', [{t:'going to sleep. promise', then:[]}, {t:'5 more minutes', set:{tired:true}, then:[]}]),
  W(700), CLOSE('jordan'), QUIET('jordan', 'off'), FOCUS('sam'),
  S('go to sleep. u have chem'), S('are u coming tomorrow? to the diner?'),
  IF(is('shift', 'no'),
    [C('sam', [{t:"i'll be there", fx:{close:1}, then:[]}, {t:"i'll try", then:[]}])],
    [C('sam', [{t:"i'll figure something out", fx:{close:1}, then:[]}, {t:"i have work. i'm sorry", fx:{honest:1}, then:[]}])]),
  S('ok'), S('goodnight {you}'), W(1500), AWAY('sam', '1 day'), {highlight:'sam'}, W(4500),
];

/* ================= FRIDAY ================= */
const FRIDAY = [
  CARD(st => st.flags.tired ? '<b>Chemistry test, 8:00 am</b>You fell asleep on question 14.' : '<b>Chemistry test, 8:00 am</b>You knew more than you thought.'),
  OPEN('jordan', {l:20, t:16, w:610, h:322}), J("how'd u do?? i think i got the ch 7 one wrong", {fast:true}),
  OPEN('marco', {l:650, t:16, w:610, h:322}),
  IF(is('shift', 'yes'), [MARCO("see u at 6. don't be late", {fast:true})]),
  IF(is('shift', 'maybe'), [MARCO('i need an answer NOW. yes or no', {fast:true})]),
  IF(is('shift', 'no'), [MARCO('found someone for tonight. no worries', {fast:true})]),
  OPEN('dad', {l:20, t:350, w:610, h:322}),
  IF(f('helpedDad'), [DAD("Want a ride somewhere tonight? I've got time. A lot of time, it turns out. - Dad", {fast:true})],
                     [DAD('Going for a drive. Need anything? - Dad', {fast:true})]),
  OPEN('dani', {l:650, t:350, w:610, h:322}), D('7PM. SUNRISE. BANNER IS DONE', {fast:true}), D('it says GOOD LUCK SAM', {fast:true}), D('theo drew a kiwi bird on it. it looks like a potato', {fast:true}),
  FOCUS('jordan'), C('jordan', [{t:'same', then:[]}]),
  W(1000), ON('sam'), OPEN('sam'), S('the movers are taking the computer at 6'), S('this is it. last time online from here'), CLOCK('5:30 PM'),
  IF(st => st.flags.shift === 'no', [SET({diner:true})], [
    W(800), FOCUS('marco'),
    C('marco', [
      {hint:'Go to the diner', t:"marco i'm so sorry. i can't tonight", set:{diner:true}, then:[MARCO('seriously??'), MARCO('…ok. u owe me')]},
      {hint:'Go to work', t:"i'll be there at 6", set:{diner:false}, then:[MARCO('lifesaver x2'),
        IF(f('helpedDad'), [FOCUS('dad'), DAD("Heard you're working tonight. Proud of you, kiddo. - Dad"), W(1500)])]},
    ]),
  ]),
  W(800), CLOSE('jordan'), CLOSE('marco'), CLOSE('dad'), CLOSE('dani'), FOCUS('sam'),
  IF(is('thu', 'same'), [S('so last night was real right'), S("i didn't dream it")]),
  IF(is('thu', 'asked'), [S('u asked me a question last night'), S("i'm going to answer it. at 7. in person")]),
  IF(is('thu', 'dodged'), [S('about last night. ignore me'), S('i was tired and dramatic')]),
  IF(is('thu', 'leaving'), [S('u were right. bad timing'), S('the worst timing in history')]),
  IF(st => st.flags.diner === false, [S('dani says ur working tonight'), S("it's ok"), W(1200), S("it's not ok. but it's ok")]),
  S('my room is completely empty now'), S("i'm typing on a computer that's sitting on a box"), S('the box says "KITCHEN 4"'),
  Y('so this is the last time i see "samsquatch04 is typing"'),
  S("don't make it sad"), W(1200), S("…ok it's sad"),
  CLOCK('5:54 PM'), W(1200), S("ok. they're at the door"), S('say something before they unplug me'),
  C('sam', [
    {hint:'Say it', t:"i like you. i've liked you since the late bus.", set:{final:'say'}, then:[T('sam', 2400), W(1400), T('sam', 2600), W(1000)]},
    {hint:'Hint', t:"i'm going to miss you more than i'm supposed to.", set:{final:'hint'}, then:[S('how much are u supposed to'), Y('less than this')]},
    {hint:'Goodbye', t:'good luck out there. i mean it.', set:{final:'bye'}, then:[S('thanks {you}'), S('u too')]},
    {hint:'✦', t:'weather report: 5:55. last one from here. you go first', hidden:true, need:st => st.flags.keptCD && st.flags.track7 && st.flags.weather,
      set:{final:'hidden'}, then:[T('sam', 4200), S('weather report:'), W(1200), S('check ur mailbox tomorrow morning')]},
  ]),
  W(1500), CLOCK('6:00 PM'), OFF('sam'), W(4500),
];

/* ================= ENDINGS ================= */
function pickEnding(st){
  const x = st.flags, close = st.close, honest = st.honest;
  if (x.final === 'hidden') return 'track7';
  if (x.final === 'say' && x.diner && close >= 8 && honest >= 4) return 'saidit';
  if (x.final === 'say' || (x.final === 'hint' && close >= 6)) return 'almost';
  if (x.final === 'bye' && (close <= 0 || x.diner === false)) return 'toolate';
  return 'friends';
}

const ENDING_ORDER = ['saidit', 'almost', 'friends', 'toolate', 'track7'];
const ENDINGS = {
  saidit: {title:'Said It', date:'Saturday, November 20, 2004', steps:[
    CARD('<b>Friday, 11:48 pm</b>After the diner.'), DATE('Fri 19 Nov 2004'), CLOCK('11:48 PM'), QUIET('dani', 'on'),
    OPEN('dani'), D('WHAT HAPPENED'), D('theo says u and sam went outside for 20 minutes and came back WEIRD'),
    C('dani', [{t:'nothing happened', then:[D('liar')]}, {t:'something happened', then:[D('AAAAAAAAAAAAAAAAAA')]}]),
    W(1500), CLOSE('dani'), QUIET('dani', 'off'),
    CARD('<b>Saturday, 6:12 am</b>'), DATE('Sat 20 Nov 2004'), CLOCK('6:12 AM'), W(1200),
    ON('sam'), OPEN('sam'),
    S('airport computer. $2 for 15 minutes. i have $4'), S("i haven't slept and i don't care"),
    S('what u said at the diner. and what i said back'), S("just checking it counted. it wasn't the internet. it was out loud"),
    Y('it counted'), S("it's going to be hard. it's 18 hours ahead there"), Y("so when it's 9pm here"), S("it's 3pm tomorrow there"),
    S("i'll be living in the future. i'll tell u how it goes"), W(1000), S('weather report: boarding'),
    W(1500), OFF('sam'), W(4000),
  ]},
  almost: {title:'Almost', date:'Saturday, November 20, 2004', steps:[
    IF(st => st.flags.diner === false, [
      CARD('<b>Friday, 10:14 pm</b>After your shift.'), DATE('Fri 19 Nov 2004'), CLOCK('10:14 PM'), QUIET('dani', 'on'),
      OPEN('dani'), D('sam said to tell u something'), D('"i made u something but i chickened out"'), D("i don't know what that means"),
      W(2500), CLOSE('dani'), QUIET('dani', 'off')]),
    CARD('<b>Saturday, 9:30 am</b>'), DATE('Sat 20 Nov 2004'), CLOCK('9:30 AM'),
    AWAY('sam', '0 days · i almost said it too'), {highlight:'sam'}, W(5000),
    OPEN('sam'), {draft:'sam', text:'i should have said it'}, W(4000),
  ]},
  friends: {title:'Just Friends', date:'Saturday, November 20, 2004', steps:[
    CARD('<b>Saturday, 4:40 pm</b>'), DATE('Sat 20 Nov 2004'), CLOCK('4:40 PM'), W(1000),
    ON('sam'), OPEN('sam'),
    S('landed in LA. connection in 3 hours. 12 more hours of flying lol'), S('hey. thank u for this year'),
    S('seriously. u were the best friend i had here'), Y('always'), W(1000), S('track 7 is still terrible'),
    Y("it's a masterpiece"), S("ok. it's a little bit a masterpiece"),
    W(1500), OFF('sam'), W(4000),
  ]},
  toolate: {title:'Too Late', date:'Saturday, November 20, 2004', steps:[
    CARD('<b>Friday, 10:14 pm</b>'), DATE('Fri 19 Nov 2004'), CLOCK('10:14 PM'), QUIET('dani', 'on'), OPEN('dani'),
    IF(st => st.flags.diner === false,
      [D('sam waited. like until 9'), D('kept looking at the door every time it opened'), D("i'm not mad. i just thought u should know")],
      [D('that was weird tonight'), D('u and sam barely talked'), D('r u ok?')]),
    W(3000), CLOSE('dani'), {highlight:'sam'}, W(3500),
    {folder:['samsquatch04_sep14.txt', 'samsquatch04_oct02.txt', 'samsquatch04_nov19.txt']}, W(6000),
  ]},
  track7: {title:'Track 7', hidden:true, date:'Sunday, November 21, 2004', steps:[
    CARD('<b>Saturday, 7:30 am</b>'), DATE('Sat 20 Nov 2004'), CLOCK('7:30 AM'), QUIET('dad', 'on'),
    OPEN('dad'), DAD('Someone left something in the mailbox for you. - Dad'), DAD("It's a CD. - Dad"), DAD('Is this a thing kids still do? - Dad'),
    W(2500), CLOSE('dad'),
    CARD('<div class="cdcase"><div class="cdlist"><b>the mix · for sam · sept 2004</b><ol><li>…</li><li>…</li><li>…</li><li>…</li><li>…</li><li>…</li><li><s>parking lot song</s><br><span class="hand">(it’s not about a parking lot)</span></li></ol></div>'
      + '<div class="note hand">casey burned me a copy so i could keep mine. this one is yours again.<br><br>u said track 7 would change my life. it did. i just didn’t want to tell u while i was leaving.<br><br>weather report: 18 hours ahead. sunny. it’s summer there in december. come visit.<br><br>— S</div></div>', {hold:true}),
    CARD('<b>Sunday, 9:00 pm</b>'), DATE('Sun 21 Nov 2004'), CLOCK('9:00 PM'), W(1000),
    ON('sam'), OPEN('sam'),
    S("weather report: it's monday here. i'm in the future. it's sunny"), S('did u get it?'),
    Y('track 7 is a masterpiece'), W(1200), S('i know'), W(4000),
  ]},
};

/* ================= NIGHTS ================= */
const NIGHTS = [
  {day:'BEFORE', date:'Friday, October 22, 2004', short:'Fri 22 Oct 2004', label:'Before', clock:'11:52 PM', steps:PROLOGUE, note:'return library books!!<br>(and SLEEP)',
   buddies:['sam', 'dani', 'jordan', 'theo'], status:{sam:'on', dani:'away'}, away:{dani:'sleeping. do not disturb'}},
  {day:'MONDAY', date:'November 15, 2004', short:'Mon 15 Nov 2004', name:'Hi.', clock:'8:52 PM', steps:MONDAY, note:'CHEM TEST FRI!!<br>ch 6–8',
   buddies:['sam', 'dani', 'jordan', 'theo'], status:{dani:'on', jordan:'on'}},
  {day:'TUESDAY', date:'November 16, 2004', short:'Tue 16 Nov 2004', name:'Why.', clock:'8:40 PM', steps:TUESDAY, note:'CHEM TEST FRI!!<br>ch 6–8',
   buddies:['sam', 'dani', 'jordan', 'theo'], status:{sam:'away', dani:'on', jordan:'on', theo:'on'}, away:{sam:'4 days'}},
  {day:'WEDNESDAY', date:'November 17, 2004', short:'Wed 17 Nov 2004', name:'Saved Logs.', clock:'8:05 PM', steps:WEDNESDAY, note:'CHEM TEST FRI!!<br>ch 6–8<br>sat: sam leaves',
   buddies:['sam', 'dani', 'jordan', 'theo', 'dad'], status:{dani:'on', jordan:'on', theo:'on'}},
  {day:'THURSDAY', date:'November 18, 2004', short:'Thu 18 Nov 2004', name:'1 a.m.', clock:'7:30 PM', steps:THURSDAY, note:'CHEM TEST TMRW<br>ch 6–8<br>sat: sam leaves',
   buddies:['sam', 'dani', 'jordan', 'theo', 'dad', 'marco'], status:{sam:'away', dani:'on', jordan:'on', marco:'on', dad:'on'}, away:{sam:'2 days'}},
  {day:'FRIDAY', date:'November 19, 2004', short:'Fri 19 Nov 2004', name:'Last Online.', clock:'5:10 PM', steps:FRIDAY, note:'sunrise · 7pm<br>(say it?)',
   buddies:['sam', 'dani', 'jordan', 'theo', 'dad', 'marco'], status:{dani:'on', jordan:'on', marco:'on', dad:'on', theo:'on'}},
];

const LOGS = {
  sep14:{file:'samsquatch04_sep14.txt', lines:[
    ['8:14 PM', 'sam', 'is this the person from the late bus'], ['8:14 PM', 'you', 'depends. is this the person who ate my chips on the late bus'],
    ['8:15 PM', 'sam', 'allegedly'], ['8:15 PM', 'sam', "weather report: hot. humid. 90% chance i'm failing geometry"],
    ['8:15 PM', 'you', 'why are you giving me a weather report'], ['8:16 PM', 'sam', 'idk. felt like a good way to start a conversation'],
    ['8:16 PM', 'sam', 'people do it in real life'], ['8:16 PM', 'you', 'people say "nice weather"'], ['8:16 PM', 'sam', 'amateurs'],
    ['8:17 PM', 'you', 'ok. weather report: cloudy with a chance of you owing me chips'], ['8:17 PM', 'sam', 'there it is']]},
  oct02:{file:'samsquatch04_oct02.txt', lines:[
    ['9:30 PM', 'sam', "weather report: cold. actually cold. i'm wearing 2 hoodies"], ['9:31 PM', 'you', "weather report: i'm making u a cd"],
    ['9:31 PM', 'sam', "that's not weather"], ['9:31 PM', 'you', "it's a forecast"], ['9:32 PM', 'sam', "what's on it"], ['9:32 PM', 'you', "u'll see"],
    ['9:32 PM', 'sam', 'can i pick one song'], ['9:32 PM', 'you', 'no'], ['9:33 PM', 'sam', 'one'],
    ['9:33 PM', 'you', "no. that's not how it works. i pick. u listen. u say thank u"], ['9:33 PM', 'sam', 'thank u'],
    ['9:34 PM', 'you', "i haven't made it yet"], ['9:34 PM', 'sam', 'preemptive thank u'],
    ['9:35 PM', 'you', 'track 7 is going to change your life'], ['9:35 PM', 'sam', 'big promise']]},
};

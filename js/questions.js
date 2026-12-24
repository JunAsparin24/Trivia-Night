/* =========================================================
   questions.js — ALL the game's questions live here.
   Edit this file to make your own game, then reload the page.

   THE BOARD
   Two rounds, five categories each, five questions per category,
   easiest first. Round 1 is worth $100–$500, Round 2 $200–$1,000
   (see ROUND_VALUES). Each question is a line like:

     q("What is the capital of Japan?", "Tokyo"),

   Extras go in a third part, in { } (all optional):

     q("", "Italy", { image: "assets/images/flags/italy.svg" }),

       image        a picture on the question card (put picture files
                    in assets/images/). With question "" the card
                    shows just the picture, bigger.
       imageAlt     describes the picture for screen readers
                    (never put the answer in it)
       answerImage  a picture that takes the first one's place when
                    the answer is shown (e.g. a silhouette revealed)
       audio        a song clip, e.g. "assets/audio/song.mp3"
                    (audioStart: 42.5 starts it 42.5 seconds in)
       bigImage     true = the picture fills most of the card (e.g. maps)
       special      true = the Golden Boost hides here (only used when
                    RANDOM_GOLDEN_BOOST is false in game.js)

   FINAL WAGER
   Any number of categories, each with one or more questions. One
   category is picked at random during the game, then one of its
   questions. Leave the list empty ([]) to skip Final Wager.

   FAST MONEY
   The final showdown: the top two teams answer five survey
   questions on their phones (FAST_MONEY_SECONDS each team).
   Leave the list empty ([]) to skip Fast Money.

   LOOK
   EDITION_NAME is the "… Edition" banner on the main screen
   ("" hides it). THEME_COLOR colors the whole game and the phones:
   a color like "#1a4f71", or null for the original red.
   ========================================================= */

const EDITION_NAME = "Christmas";
const THEME_COLOR = null;

const FINAL_WAGER_SECONDS = 60; // time to write the Final Wager answer

// One list of row values per round
const ROUND_VALUES = [
  [100, 200, 300, 400, 500],
  [200, 400, 600, 800, 1000],
];

/* =========================================================
   ROUND 1 — $100 to $500
   ========================================================= */
const ROUND_1 = [
  { name: "Season's Greetings", questions: [
    q("“Maligayang Pasko!” is “Merry Christmas” in what language?", "Tagalog"),
    q("“Joyeux Noël!” is “Merry Christmas” in what language?", "French"),
    q("“Feliz Navidad!” is “Merry Christmas” in what language?", "Spanish"),
    q("“Buon Natale!” is “Merry Christmas” in what language?", "Italian"),
    q("“Mele Kalikimaka!” is “Merry Christmas” in what language?", "Hawaiian"),
  ] },
  { name: "Santa's Workshop", questions: [
    q("What do kids traditionally leave out for Santa on Christmas Eve?", "Milk and cookies"),
    q("What do kids hang by the fireplace for Santa to fill?", "Stockings"),
    q("In France, Santa is called what?", "Père Noël"),
    q("How many reindeer pull Santa's sleigh, counting Rudolph? BONUS: +100 for each of the others you can name!", "9 — Dasher, Dancer, Prancer, Vixen, Comet, Cupid, Donner, Blitzen (+ Rudolph)"),
    q("What postal code does Canada Post give Santa?", "H0H 0H0"),
  ] },
  { name: "Ho Ho Hollywood", questions: [
    q("In Home Alone, what's the name of the boy who gets left behind?", "Kevin McCallister"),
    q("In The Polar Express, what is the first gift of Christmas?", "A bell from Santa's sleigh"),
    q("In Elf, what does Buddy pour on his spaghetti?", "Maple syrup"),
    q("In How the Grinch Stole Christmas, what's the name of the Grinch's dog?", "Max"),
    q("In Home Alone, what city is the McCallister family flying to?", "Paris"),
  ] },
  { name: "Merry Mixtape", questions: [
    q("Name that song!", "Jingle Bell Rock — Bobby Helms", { audio: "assets/audio/jingle-bell-rock.mp3" }),
    q("Name that song!", "All I Want for Christmas Is You — Mariah Carey", { audio: "assets/audio/all-i-want-for-christmas.mp3" }),
    q("Name that song!", "Rockin' Around the Christmas Tree — Brenda Lee", { audio: "assets/audio/rockin-around-the-christmas-tree.mp3" }),
    q("Name that song!", "It's the Most Wonderful Time of the Year — Andy Williams", { audio: "assets/audio/most-wonderful-time-of-the-year.mp3" }),
    q("Name that song!", "Underneath the Tree — Kelly Clarkson", { audio: "assets/audio/underneath-the-tree.mp3" }),
  ] },
  { name: "Spelling Bee", questions: [
    // wordInfo only shows on the host's phone, to read out if teams ask
    q("Spell this word", "Krampus", { wordInfo: {
      definition: "A horned, goat-like monster from Austrian and German folklore who punishes naughty children at Christmas",
      origin: "Old High German \"krampen\" (claw)",
      sentence: "Be good, or the Krampus will come for you instead of Santa.",
    } }),
    q("Spell this word", "Epiphany", { wordInfo: {
      definition: "January 6, the day celebrating the Three Wise Men visiting baby Jesus (also called Three Kings' Day); also a sudden great realization",
      origin: "Greek \"epiphaneia\" (appearance, showing)",
      sentence: "We keep the Christmas tree up until the Epiphany.",
    } }),
    q("Spell this word", "Amaryllis", { wordInfo: {
      definition: "A plant with big red, trumpet-shaped flowers, often given and grown at Christmas",
      origin: "Named after a shepherdess in Virgil's poems; from Greek \"amaryssein\" (to sparkle)",
      sentence: "Lola's amaryllis bloomed bright red just in time for Christmas.",
    } }),
    q("Spell this word", "Frankincense", { wordInfo: {
      definition: "A sweet-smelling tree resin burned as incense; one of the three gifts the Wise Men brought to baby Jesus",
      origin: "Old French \"franc encens\" (pure, high-quality incense)",
      sentence: "The Wise Men brought gold, frankincense, and myrrh.",
    } }),
    q("Spell this word", "Poinsettia", { wordInfo: {
      definition: "A plant with bright red leaves that look like petals, popular at Christmas",
      origin: "Named after Joel Roberts Poinsett, the first US Minister to Mexico, who brought the plant to the US",
      sentence: "We put a poinsettia next to the Christmas tree.",
    } }),
  ] },
];

/* =========================================================
   ROUND 2 — $200 to $1,000
   ========================================================= */
const ROUND_2 = [
  { name: "Before & After", questions: [
    // Two phrases joined by the word they share
    q("Before & After: A sandwich spread + a colorful winged insect", "Peanut Butterfly"),
    q("Before & After: A Christmas song's first two words + a crunchy vegetable", "Jingle Bell Pepper"),
    q("Before & After: A cookie that runs away + Superman's nickname", "Gingerbread Man of Steel"),
    q("Before & After: A princess who lived with seven dwarfs + a Bing Crosby holiday song", "Snow White Christmas"),
    q("Before & After: A peaceful Christmas carol + a Ben Stiller movie where the exhibits come to life", "Silent Night at the Museum"),
  ] },
  { name: "Initialisms", questions: [
    q("What does \"DIY\" stand for?", "Do It Yourself"),
    q("What does \"PIN\" (as in your bank card PIN) stand for?", "Personal Identification Number"),
    q("What does \"GIF\" stand for?", "Graphics Interchange Format"),
    q("What do the two M's in \"M&M's\" stand for?", "Mars & Murrie's (the two founders, Forrest Mars and Bruce Murrie)"),
    q("What does \"CAPTCHA\" (the \"prove you're not a robot\" test) stand for?", "Completely Automated Public Turing test to tell Computers and Humans Apart"),
  ] },
  { name: "Carol-oke", questions: [
    q("\"Deck the halls with boughs of holly, fa la la… 'Tis the season to be jolly, fa la la… Don we now our gay apparel, fa la la… Troll the ancient…\"", "\"…Yuletide carol, fa la la la la, la la la la\""),
    q("\"Dashing through the snow, in a one-horse open sleigh… Bells on bobtail ring, making spirits bright. What fun it is to ride and sing…\"", "\"…a sleighing song tonight!\""),
    q("\"On the twelfth day of Christmas, my true love gave to me: twelve drummers drumming, eleven pipers piping, ten lords a-leaping, nine…\"", "\"…ladies dancing\""),
    q("\"Hark! The herald angels sing, glory to the newborn King. Peace on earth and mercy mild…\"", "\"…God and sinners reconciled\""),
    q("\"O holy night, the stars are brightly shining… Long lay the world in sin and error pining, till He appeared and the soul felt its worth. A thrill of hope, the weary world rejoices, for yonder breaks…\"", "\"…a new and glorious morn\""),
  ] },
  { name: "Avengers Assemble", questions: [
    q("What country does Doctor Doom rule?", "Latveria"),
    q("Which Infinity Stone is set in Vision's forehead?", "The Mind Stone"),
    q("Who is the Asgardian gatekeeper who guards the Bifröst bridge?", "Heimdall"),
    q("In Iron Man, what is the name of the terrorist group that kidnaps Tony Stark?", "The Ten Rings"),
    q("In Black Panther, what is the name of the glowing purple plant that gives the Black Panther their powers?", "The Heart-Shaped Herb"),
  ] },
  { name: "Odd One Out", questions: [
    q("Which is the odd one out? Paris, Ottawa, Barcelona, Rome", "Barcelona (the others are capital cities)"),
    q("Which is the odd one out? Penguin, Ostrich, Emu, Puffin", "Puffin (it can fly; the others can't)"),
    q("Which is the odd one out? Koala, Kangaroo, Wombat, Sloth", "Sloth (the others are marsupials with pouches)"),
    q("Which is the odd one out? Tuba, Trombone, Saxophone, Trumpet", "Saxophone (a woodwind, even though it's made of brass; the others are brass instruments)"),
    q("Which is the odd one out? Strawberry, Banana, Blueberry, Grape", "Strawberry (it's not actually a berry; bananas, blueberries, and grapes are)"),
  ] },
];

/* =========================================================
   FINAL WAGER
   ========================================================= */
const finalWagerQuestions = [
  { name: "Christmas", questions: [
    q("In which country did the tradition of bringing a decorated evergreen tree indoors at Christmas begin?", "Germany"),
    q("In the poem \"'Twas the Night Before Christmas,\" how many reindeer pull Santa's sleigh?", "8 (Rudolph wasn't invented yet)"),
    q("Which Charles Dickens book tells the story of Ebenezer Scrooge?", "A Christmas Carol"),
    q("In A Christmas Carol, name all three spirits who visit Scrooge.", "The Ghosts of Christmas Past, Present, and Yet to Come"),
    q("Rudolph the Red-Nosed Reindeer was created in 1939 for a coloring book handed out by which American department store?", "Montgomery Ward"),
    q("A candy cane is said to be shaped like what?", "A shepherd's crook (staff)"),
    q("What plant do people traditionally kiss under at Christmas?", "Mistletoe"),
  ] },
  { name: "History", questions: [
    q("Genghis Khan founded which empire, the largest connected land empire in history?", "The Mongol Empire"),
    q("Which ancient Roman city was buried by the eruption of Mount Vesuvius in 79 AD?", "Pompeii"),
    q("In 1953, who reached the top of Mount Everest along with Tenzing Norgay?", "Edmund Hillary"),
    q("Which wall, built to split a European city in two, was torn down in 1989?", "The Berlin Wall"),
    q("Who was the first woman to win a Nobel Prize?", "Marie Curie"),
    q("In what year did the Titanic sink on its first voyage?", "1912"),
    q("In what year did Canada become a country, an event celebrated every July 1st?", "1867"),
    q("Which French military leader crowned himself Emperor of France in 1804?", "Napoleon Bonaparte"),
    q("Which country gave the Statue of Liberty to the United States?", "France"),
    q("In 1914, during World War I, soldiers on both sides stopped fighting on Christmas to sing carols and play soccer. What is this event called?", "The Christmas Truce"),
  ] },
  { name: "Pop Culture", questions: [
    q("In the TV show Friends, what is the name of the coffee shop where the group always hangs out?", "Central Perk"),
    q("In the TV show The Office, what is the name of the paper company everyone works for?", "Dunder Mifflin"),
    q("In the show Squid Game, what is the player number of the main character, Seong Gi-hun?", "456"),
    q("In the TV show Stranger Things, what do the kids call the dark, creepy version of their town?", "The Upside Down"),
    q("Which K-pop girl group released the songs \"How You Like That\" and \"Pink Venom\"?", "BLACKPINK"),
    q("RM, Jin, Suga, J-Hope, Jimin, V, and Jungkook are the seven members of which K-pop group?", "BTS"),
    q("In Disney's Frozen, what is the name of the kingdom where Elsa and Anna live?", "Arendelle"),
    q("What is the name of the hidden African country ruled by Black Panther in the Marvel movies?", "Wakanda"),
    q("Which singer's record-breaking concert tour was called The Eras Tour?", "Taylor Swift"),
    q("In How the Grinch Stole Christmas, what is the name of the town where the Whos live?", "Whoville"),
  ] },
  { name: "Geography", questions: [
    q("What is the capital city of Australia?", "Canberra"),
    q("What is the longest river in South America?", "The Amazon"),
    q("What is the smallest province in Canada?", "Prince Edward Island"),
    q("What is the smallest country in the world?", "Vatican City"),
    q("Mount Kilimanjaro, the tallest mountain in Africa, is in which country?", "Tanzania"),
    q("Which country has the most people in all of Africa?", "Nigeria"),
    q("Which two countries share the longest border in the world?", "Canada and the United States"),
    q("What is the largest ocean on Earth?", "The Pacific Ocean"),
    q("The real Saint Nicholas was a bishop in the town of Myra. Which country is Myra in today?", "Turkey"),
  ] },
  { name: "Common Knowledge", questions: [
    q("Airplanes carry a \"black box\" flight recorder. What color is it actually painted?", "Orange"),
    q("What are the first six letters on the top row of a standard keyboard?", "QWERTY"),
    q("How many cards are in a standard deck, not counting the jokers?", "52"),
    q("What do the letters \"www\" at the start of a web address stand for?", "World Wide Web"),
    q("How many minutes are there in one full day?", "1,440"),
    q("In cooking, how many teaspoons make up one tablespoon?", "3"),
    q("How many sides does a stop sign have?", "8"),
    q("If you add up all the dots on a regular six-sided die, what is the total?", "21"),
    q("In \"The Twelve Days of Christmas,\" how many gifts does \"my true love\" give in total, counting every repeat?", "364"),
  ] },
  { name: "Science", questions: [
    q("What is the only metal that is a liquid at room temperature?", "Mercury"),
    q("Which gas do plants take in from the air to make their food?", "Carbon dioxide"),
    q("What is the largest organ inside the human body?", "The liver"),
    q("Which tiny particle in an atom has a negative charge?", "The electron"),
    q("What is the most common blood type in the world?", "O positive"),
    q("What is the chemical symbol for gold on the periodic table?", "Au"),
    q("Which part of a cell is known as \"the powerhouse of the cell\"?", "The mitochondria"),
    q("Which gas makes up most of the air we breathe?", "Nitrogen"),
    q("What is the hardest natural substance on Earth?", "Diamond"),
  ] },
  { name: "Music", questions: [
    q("How many strings does a violin have?", "4"),
    q("Freddie Mercury was the lead singer of which band?", "Queen"),
    q("Which rapper from Toronto first became famous as an actor on the TV show Degrassi?", "Drake"),
    q("What do you call a long piece of music written for a full orchestra, like Beethoven's Fifth?", "A symphony"),
    q("Which instrument did jazz legend Louis Armstrong, singer of \"What a Wonderful World,\" famously play?", "The trumpet"),
    q("Which Italian composer wrote the famous set of violin concertos called \"The Four Seasons\"?", "Antonio Vivaldi"),
    q("Which instrument usually has 47 strings and seven foot pedals?", "The harp"),
    q("Which Austrian composer wrote the opera \"The Magic Flute\" and started performing for royalty as a young child?", "Wolfgang Amadeus Mozart"),
    q("The carol \"Silent Night\" was first written in which language?", "German (\"Stille Nacht\")"),
    q("Which Christmas song was first published in 1857 under the name \"One Horse Open Sleigh\"?", "Jingle Bells"),
  ] },
  { name: "Movies", questions: [
    q("In The Lion King, what is the name of Simba's mother?", "Sarabi"),
    q("In the Harry Potter movies, what is the name of the Weasley family's home?", "The Burrow"),
    q("Which movie won the very first Oscar for Best Animated Feature, in 2002?", "Shrek"),
    q("Which director made Jaws, E.T. and Jurassic Park?", "Steven Spielberg"),
    q("In Titanic, what is the name of the giant blue diamond necklace?", "The Heart of the Ocean"),
    q("Which movie features the line \"To infinity and beyond!\"?", "Toy Story"),
    q("In It's a Wonderful Life, what happens every time a bell rings?", "An angel gets its wings"),
    q("In Home Alone 2: Lost in New York, which hotel does Kevin check into?", "The Plaza Hotel"),
  ] },
  { name: "Animal Kingdom", questions: [
    q("What is a group of crows called?", "A murder"),
    q("Which land animal has the longest pregnancy, lasting almost two years?", "The elephant"),
    q("What color is a polar bear's skin underneath its fur?", "Black"),
    q("Which Australian animal has fingerprints so similar to a human's that they've confused crime scene investigators?", "The koala"),
    q("What is a baby kangaroo called?", "A joey"),
    q("Reindeer are the only deer where both males and females grow what?", "Antlers"),
  ] },
  { name: "Food & Drink", questions: [
    q("Paella, a rice dish cooked in a wide, flat pan, comes from which country?", "Spain"),
    q("What is the main ingredient in hummus?", "Chickpeas"),
    q("Which country grows the most coffee in the world?", "Brazil"),
    q("What type of pastry is used to make éclairs and cream puffs?", "Choux pastry"),
    q("Panettone, the tall, fruity Christmas bread, comes from which country?", "Italy"),
    q("Bibingka, a Filipino Christmas treat often eaten after Simbang Gabi, is a cake made mainly from what flour?", "Rice flour"),
  ] },
  { name: "Human Body", questions: [
    q("What is the longest bone in the human body?", "The femur (thigh bone)"),
    q("Which organ makes insulin?", "The pancreas"),
    q("Which colored part of the eye controls how much light gets in?", "The iris"),
    q("Counting wisdom teeth, how many teeth does an adult usually have?", "32"),
    q("What is the smallest bone in the human body, found inside the ear?", "The stapes (stirrup)"),
    q("Which organs filter your blood and make urine?", "The kidneys"),
  ] },
  { name: "Sports", questions: [
    q("In golf, what do you call a score of one under par on a hole?", "A birdie"),
    q("The Stanley Cup is the championship trophy in which sport?", "Ice hockey"),
    q("Which country hosted the first modern Olympic Games, in 1896?", "Greece"),
    q("To the nearest kilometer, how long is a marathon?", "42 km (42.195 km)"),
    q("Which country has won the most men's FIFA World Cups?", "Brazil (5)"),
    q("England's soccer leagues traditionally play a full set of games on December 26th. What is that day called?", "Boxing Day"),
  ] },
  { name: "Miscellaneous", questions: [
    q("What is the name of the small dot above a lowercase \"i\" or \"j\"?", "A tittle"),
    q("How many bones are in the adult human body?", "206"),
    q("What is the only letter of the alphabet that doesn't appear in the name of any U.S. state?", "Q"),
    q("What is the little plastic tip at the end of a shoelace called?", "An aglet"),
    q("How many keys does a standard piano have?", "88"),
    q("The \"X\" in \"Xmas\" comes from a letter in which alphabet?", "Greek (Chi, the first letter of \"Christ\" in Greek)"),
  ] },
  { name: "World Capitals", questions: [
    q("What is the capital of Canada?", "Ottawa"),
    q("What is the capital of Turkey?", "Ankara"),
    q("What is the capital of Brazil?", "Brasília"),
    q("What is the capital of New Zealand?", "Wellington"),
    q("Every year, Norway sends London a giant Christmas tree for Trafalgar Square. What is the capital of Norway?", "Oslo"),
  ] },
  { name: "Space", questions: [
    q("What is the closest star to Earth?", "The Sun"),
    q("What is the name of the galaxy we live in?", "The Milky Way"),
    q("Which planet is the hottest in our solar system?", "Venus"),
    q("Who was the first person to walk on the Moon?", "Neil Armstrong"),
    q("On Christmas Eve 1968, the crew of which Apollo mission became the first people to orbit the Moon?", "Apollo 8"),
  ] },
];

/* =========================================================
   Below here turns the lists above into what the game reads.
   No need to change anything.
   ========================================================= */

// One question: q("question", "answer", { extras })
function q(question, answer, extras = {}) {
  return { question, answer, ...extras };
}

/* =========================================================
   FAST MONEY — the final showdown between the top two teams
   (fast-money.js). Each team gets FAST_MONEY_SECONDS to answer
   all five questions on their phone.

     answers: the survey answers and their points.
       "Ham/Hamon" matches either word.
     also (optional): other ways people might say the same answer
   ========================================================= */
const FAST_MONEY_SECONDS = 60;

const fastMoneyQuestions = [
  {
    question: "Name something you hang on a Christmas tree",
    answers: [
      { answer: "Ornaments", points: 24, also: ["Balls", "Baubles", "Christmas balls", "Decorations"] },
      { answer: "Lights", points: 21, also: ["Christmas lights", "Fairy lights", "String lights"] },
      { answer: "Tinsel", points: 19, also: ["Garland"] },
      { answer: "Star", points: 16, also: ["Angel", "Tree topper", "Topper"] },
      { answer: "Candy canes", points: 10, also: ["Candy", "Candy cane"] },
      { answer: "Stockings", points: 6, also: ["Socks", "Stocking"] },
      { answer: "Bells", points: 4, also: ["Bell", "Jingle bells"] },
    ],
  },
  {
    question: "Name something people do on Christmas morning",
    answers: [
      { answer: "Open presents", points: 24, also: ["Presents", "Open gifts", "Gifts", "Unwrap presents"] },
      { answer: "Eat breakfast", points: 21, also: ["Breakfast", "Eat", "Cook breakfast"] },
      { answer: "Go to church/Mass", points: 19, also: ["Church", "Mass", "Pray"] },
      { answer: "Take pictures", points: 16, also: ["Photos", "Pictures", "Take photos", "Selfies"] },
      { answer: "Visit family", points: 8, also: ["Call family", "Family", "See family", "Visit relatives"] },
      { answer: "Sleep in", points: 6, also: ["Sleep", "Stay in bed", "Wake up late"] },
      { answer: "Play with toys", points: 4, also: ["Toys", "Play", "Play video games"] },
      { answer: "Drink hot chocolate/Coffee", points: 2, also: ["Hot chocolate", "Coffee", "Cocoa"] },
    ],
  },
  {
    question: "Name something you'd find in Santa's workshop",
    answers: [
      { answer: "Elves", points: 24, also: ["Elf", "Helpers"] },
      { answer: "Toys", points: 21, also: ["Toy", "Presents", "Gifts"] },
      { answer: "Reindeer", points: 19, also: ["Rudolph", "Reindeers"] },
      { answer: "Sleigh", points: 16, also: ["Sled"] },
      { answer: "Wrapping paper", points: 10, also: ["Wrapping", "Ribbon", "Bows"] },
      { answer: "Mrs. Claus", points: 6, also: ["Mrs Claus", "Santa's wife"] },
      { answer: "The naughty list", points: 4, also: ["List", "Nice list", "Naughty or nice list"] },
    ],
  },
  {
    question: "Name a Christmas song everyone knows the words to",
    answers: [
      { answer: "Jingle Bells", points: 24 },
      { answer: "All I Want for Christmas Is You", points: 21, also: ["All I Want for Christmas", "Mariah Carey"] },
      { answer: "Rudolph the Red-Nosed Reindeer", points: 19, also: ["Rudolph", "Rudolf"] },
      { answer: "Silent Night", points: 16 },
      { answer: "Feliz Navidad", points: 8 },
      { answer: "Last Christmas", points: 6, also: ["Wham"] },
      { answer: "Frosty the Snowman", points: 4, also: ["Frosty"] },
      { answer: "Jingle Bell Rock", points: 2 },
    ],
  },
  {
    question: "Name something that would get you on Santa's naughty list",
    answers: [
      { answer: "Lying", points: 24, also: ["Lie", "Telling lies", "Fibbing"] },
      { answer: "Fighting with your siblings", points: 21, also: ["Fighting", "Hitting", "Fighting with brother", "Fighting with sister"] },
      { answer: "Not listening to your parents", points: 19, also: ["Disobeying", "Not listening", "Talking back", "Being disrespectful"] },
      { answer: "Stealing", points: 16, also: ["Steal", "Taking things"] },
      { answer: "Being mean", points: 8, also: ["Bullying", "Being rude", "Mean"] },
      { answer: "Swearing", points: 6, also: ["Cursing", "Bad words", "Saying bad words"] },
      { answer: "Not doing chores", points: 4, also: ["Chores", "Being lazy", "Not cleaning your room"] },
      { answer: "Peeking at presents", points: 2, also: ["Snooping", "Opening presents early", "Peeking"] },
    ],
  },
];

// The board: adds each question's dollar value from ROUND_VALUES
const gameData = {};
[ROUND_1, ROUND_2].forEach((round, roundIndex) => {
  gameData[`round${roundIndex + 1}`] = {
    categories: round.map((category, categoryIndex) => ({
      name: category.name || `Category ${categoryIndex + 1}`,
      questions: category.questions.map((item, questionIndex) => ({
        special: false,
        ...item,
        value: ROUND_VALUES[roundIndex][questionIndex],
      })),
    })),
  };
});

// The theme color from THEME_COLOR (null = the original red) — theme.js
const gameTheme = themeFromHex(THEME_COLOR);

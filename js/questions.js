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

   LOOK
   EDITION_NAME is the "… Edition" banner on the main screen
   ("" hides it). THEME_COLOR colors the whole game and the phones:
   a color like "#1a4f71", or null for the original red.
   ========================================================= */

const EDITION_NAME = "Hangover";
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
  { name: "Who Said It?", questions: [
    q("", "Parker", { image: "assets/images/who-said-it/parker-cropped.png", answerImage: "assets/images/who-said-it/parker.png", imageAlt: "A chat message" }),
    q("", "Matt", { image: "assets/images/who-said-it/matt-cropped.png", answerImage: "assets/images/who-said-it/matt.png", imageAlt: "A chat message" }),
    q("", "Henry", { image: "assets/images/who-said-it/henry-cropped.png", answerImage: "assets/images/who-said-it/henry.png", imageAlt: "A chat message" }),
    q("", "Nolan", { image: "assets/images/who-said-it/nolan-cropped.png", answerImage: "assets/images/who-said-it/nolan.png", imageAlt: "A chat message" }),
    q("", "Noah", { image: "assets/images/who-said-it/noah-2-cropped.png", answerImage: "assets/images/who-said-it/noah-2.png", imageAlt: "A chat message" }),
  ] },
  { name: "Flags", questions: [
    q("", "Zimbabwe", { image: "assets/images/flags/zimbabwe.png", imageAlt: "A country's flag" }),
    q("", "Lithuania", { image: "assets/images/flags/lithuania.svg", imageAlt: "A country's flag" }),
    q("", "Trinidad and Tobago", { image: "assets/images/flags/trinidad-and-tobago.svg", imageAlt: "A country's flag" }),
    q("", "Seychelles", { image: "assets/images/flags/seychelles.svg", imageAlt: "A country's flag" }),
    q("", "Mauritius", { image: "assets/images/flags/mauritius.svg", imageAlt: "A country's flag" }),
  ] },
  { name: "Who's That Pokémon?", questions: [
    q("", "Greninja", { image: "assets/images/pokemon/greninja-silhouette.png", answerImage: "assets/images/pokemon/greninja.png", imageAlt: "A Pokémon silhouette" }),
    q("", "Salamence", { image: "assets/images/pokemon/salamence-silhouette.png", answerImage: "assets/images/pokemon/salamence.png", imageAlt: "A Pokémon silhouette" }),
    q("", "Druddigon", { image: "assets/images/pokemon/druddigon-silhouette.png", answerImage: "assets/images/pokemon/druddigon.png", imageAlt: "A Pokémon silhouette" }),
    q("", "Urshifu", { image: "assets/images/pokemon/urshifu-silhouette.png", answerImage: "assets/images/pokemon/urshifu.png", imageAlt: "A Pokémon silhouette" }),
    q("", "Dragalge", { image: "assets/images/pokemon/dragalge-silhouette.png", answerImage: "assets/images/pokemon/dragalge.png", imageAlt: "A Pokémon silhouette" }),
  ] },
  { name: "Merry Mixtape", questions: [
    q("Name that song!", "Jingle Bell Rock — Bobby Helms", { audio: "assets/audio/jingle-bell-rock.mp3" }),
    q("Name that song!", "All I Want for Christmas Is You — Mariah Carey", { audio: "assets/audio/all-i-want-for-christmas.mp3" }),
    q("Name that song!", "Rockin' Around the Christmas Tree — Brenda Lee", { audio: "assets/audio/rockin-around-the-christmas-tree.mp3" }),
    q("Name that song!", "It's the Most Wonderful Time of the Year — Andy Williams", { audio: "assets/audio/most-wonderful-time-of-the-year.mp3" }),
    q("Name that song!", "Underneath the Tree — Kelly Clarkson", { audio: "assets/audio/underneath-the-tree.mp3" }),
  ] },
  { name: "Cap or No Cap?", questions: [
    q("Henry's missile is over 8 inches.", "No Cap"),
    q("A day on Venus is longer than a year on Venus.", "No Cap"),
    q("The blood of a horseshoe crab is red.", "Cap"),
    q("There are no rivers in Saudi Arabia.", "No Cap"),
    q("The average human brain generates approximately 25 watts of electricity.", "Cap"),
  ] },
];

/* =========================================================
   ROUND 2 — $200 to $1,000
   ========================================================= */
const ROUND_2 = [
  { name: "Where We Droppin'?", questions: [
    q("Name this map.", "Nuketown (Call of Duty)", { image: "assets/images/maps/nuketown.jpg", imageAlt: "A game map", bigImage: true }),
    q("Name this map.", "Fortnite: Chapter 1, Season X", { image: "assets/images/maps/fortnite-ch1-sx.jpg", imageAlt: "A game map seen from above", bigImage: true }),
    q("Name this map.", "Split (VALORANT)", { image: "assets/images/maps/split.png", imageAlt: "A game map seen from above", bigImage: true }),
    q("Name this map.", "Fortnite: Chapter 2, Season 2", { image: "assets/images/maps/fortnite-ch2-s2.jpg", imageAlt: "A game map seen from above", bigImage: true }),
    q("Name this map.", "World's Edge (Apex Legends)", { image: "assets/images/maps/worlds-edge.jpg", imageAlt: "A game map seen from above", bigImage: true }),
  ] },
  { name: "Save the Date", questions: [
    q("What year did we graduate from All Saints? (Excluding Alex, sorry Alex)", "2025"),
    q("What year did Fortnite Battle Royale release?", "2017"),
    q("What year did the first Avengers movie release?", "2012"),
    q("What year did LeBron James enter the NBA?", "2003"),
    q("What year was the first commercially available video game console released?", "1972 (the Magnavox Odyssey)"),
  ] },
  { name: "Initialisms", questions: [
    q("What does \"KDA\" stand for?", "Kills, Deaths, Assists"),
    q("What does \"RNG\" stand for?", "Random Number Generator"),
    q("What does \"DLC\" stand for?", "Downloadable Content"),
    q("What does \"TL;DR\" stand for?", "Too Long; Didn't Read"),
    q("What does \"CAPTCHA\" stand for?", "Completely Automated Public Turing test to tell Computers and Humans Apart"),
  ] },
  { name: "Skill Issue", questions: [
    q("What game does the character Bangalore come from?", "Apex Legends"),
    q("What is the name of Kratos' son in God of War?", "Atreus"),
    q("Which VALORANT agent's ultimate ability is called Showstopper?", "Raze"),
    q("What is the most visited Roblox game of all time?", "Brookhaven RP"),
    q("In Minecraft Java Edition 1.21.4, what is the maximum number of enchantments a sword can have at once, including curses?", "8"),
  ] },
  { name: "Spelling Bee", questions: [
    // wordInfo only shows on the host's phone, to read out if teams ask
    q("Spell this word", "Mischievous", { wordInfo: {
      definition: "Playfully causing trouble",
      origin: "Old French \"meschief\" (misfortune)",
      sentence: "The mischievous elf hid all the presents.",
    } }),
    q("Spell this word", "Chrysanthemum", { wordInfo: {
      definition: "A flower with lots of petals, often yellow, red or white",
      origin: "Greek \"chrysos\" (gold) + \"anthemon\" (flower)",
      sentence: "She planted a chrysanthemum in the front garden.",
    } }),
    q("Spell this word", "Connoisseur", { wordInfo: {
      definition: "An expert who knows a lot about something, like food, wine, or art, and can judge how good it is",
      origin: "Old French \"conoisseor\" (one who knows), from Latin \"cognoscere\" (to get to know)",
      sentence: "My tito is a lechon connoisseur who can pick the best one from a single bite.",
    } }),
    q("Spell this word", "Bureaucracy", { wordInfo: {
      definition: "A system of government or a big organization with lots of departments, rules, and paperwork that can make things slow",
      origin: "French \"bureau\" (desk, office) + Greek \"-kratia\" (rule), so \"rule by offices\"",
      sentence: "Getting a new passport took weeks because of all the bureaucracy.",
    } }),
    q("Spell this word", "Onomatopoeia", { wordInfo: {
      definition: "A word that sounds like what it describes, like \"buzz\" or \"sizzle\"",
      origin: "Greek \"onoma\" (name) + \"poiein\" (to make)",
      sentence: "\"Boom\" is a classic example of onomatopoeia.",
    } }),
  ] },
];

/* =========================================================
   FINAL WAGER
   ========================================================= */
const finalWagerQuestions = [
  { name: "History", questions: [
    q("Who was the first woman to become Prime Minister of the United Kingdom?", "Margaret Thatcher"),
    q("Genghis Khan founded which empire, the largest connected land empire in history?", "The Mongol Empire"),
    q("Which ancient Roman city was buried by the eruption of Mount Vesuvius in 79 AD?", "Pompeii"),
    q("In 1953, who reached the top of Mount Everest along with Tenzing Norgay?", "Edmund Hillary"),
    q("Which wall, built to split a European city in two, was torn down in 1989?", "The Berlin Wall"),
    q("Who was the first woman to win a Nobel Prize?", "Marie Curie"),
    q("Which ancient empire built Machu Picchu, high in the mountains of Peru?", "The Inca Empire"),
    q("In what year did World War II end?", "1945"),
    q("Of the Seven Wonders of the Ancient World, which is the only one still standing today?", "The Great Pyramid of Giza"),
    q("In what year did the Titanic sink on its first voyage?", "1912"),
    q("In what year did Canada become a country, an event celebrated every July 1st?", "1867"),
    q("In what year did World War I begin?", "1914"),
    q("Who was the first Prime Minister of Canada?", "Sir John A. Macdonald"),
    q("In 1932, who became the first woman to fly solo across the Atlantic Ocean?", "Amelia Earhart"),
    q("Which French military leader crowned himself Emperor of France in 1804?", "Napoleon Bonaparte"),
  ] },
  { name: "Pop Culture", questions: [
    q("In the TV show Friends, what is the name of the coffee shop where the group always hangs out?", "Central Perk"),
    q("In the TV show The Office, what is the name of the paper company everyone works for?", "Dunder Mifflin"),
    q("In Star Wars, what is the name of Han Solo's ship?", "The Millennium Falcon"),
    q("In The Hunger Games, which district is Katniss Everdeen from?", "District 12"),
    q("In the show Squid Game, what is the player number of the main character, Seong Gi-hun?", "456"),
    q("In the Marvel movies, what is the name of Thor's hammer?", "Mjolnir"),
    q("In the TV show Stranger Things, what do the kids call the dark, creepy version of their town?", "The Upside Down"),
    q("Which K-pop girl group released the songs \"How You Like That\" and \"Pink Venom\"?", "BLACKPINK"),
    q("Which singer released the album \"Renaissance\" in 2022 and went on the Renaissance World Tour?", "Beyonce"),
    q("The very first Star Wars movie came out in 1977. Its full title is \"Star Wars: Episode IV – ______.\" Fill in the blank", "A New Hope"),
    q("In the 1997 movie Titanic, what is the full name of Leonardo DiCaprio's character?", "Jack Dawson"),
    q("RM, Jin, Suga, J-Hope, Jimin, V, and Jungkook are the seven members of which K-pop group?", "BTS"),
    q("In Harry Potter, what is the name of the sport played on flying broomsticks?", "Quidditch"),
    q("In Disney's Frozen, what is the name of the kingdom where Elsa and Anna live?", "Arendelle"),
    q("In Harry Potter, what is the name of the house-elf who is set free when Harry tricks Lucius Malfoy into giving him a sock?", "Dobby"),
    q("What is the name of the hidden African country ruled by Black Panther in the Marvel movies?", "Wakanda"),
  ] },
  { name: "Geography", questions: [
    q("What is the capital city of Australia?", "Canberra"),
    q("What is the longest river in South America?", "The Amazon"),
    q("Which country has the most people in the world?", "India"),
    q("What is the smallest province in Canada?", "Prince Edward Island"),
    q("What is the smallest country in the world?", "Vatican City"),
    q("Mount Kilimanjaro, the tallest mountain in Africa, is in which country?", "Tanzania"),
    q("Which country has the most people in all of Africa?", "Nigeria"),
    q("Which two countries share the longest border in the world?", "Canada and the United States"),
  ] },
  { name: "Common Knowledge", questions: [
    q("Airplanes carry a \"black box\" flight recorder. What color is it actually painted?", "Orange"),
    q("What are the first six letters on the top row of a standard keyboard?", "QWERTY"),
    q("How many cards are in a standard deck, not counting the jokers?", "52"),
    q("What do the letters \"www\" at the start of a web address stand for?", "World Wide Web"),
    q("Counting the goalie, how many players does a hockey team have on the ice at full strength?", "6"),
    q("How many minutes are there in one full day?", "1,440"),
    q("In cooking, how many teaspoons make up one tablespoon?", "3"),
    q("How many time zones does Canada have?", "6"),
    q("How many sides does a stop sign have?", "8"),
    q("If you add up all the dots on a regular six-sided die, what is the total?", "21"),
  ] },
  { name: "Science", questions: [
    q("What is the only metal that is a liquid at room temperature?", "Mercury"),
    q("Which gas do plants take in from the air to make their food?", "Carbon dioxide"),
    q("What is the largest organ inside the human body?", "The liver"),
    q("Which tiny particle in an atom has a negative charge?", "The electron"),
    q("What is the most common blood type in the world?", "O positive"),
    q("What is the chemical symbol for gold on the periodic table?", "Au"),
    q("Which planet in our solar system has the most moons?", "Saturn"),
    q("Which part of a cell is known as \"the powerhouse of the cell\"?", "The mitochondria"),
    q("Roughly how fast does light travel, in kilometers per second?", "About 300,000 km per second"),
  ] },
  { name: "Music", questions: [
    q("How many strings does a violin have?", "4"),
    q("Freddie Mercury was the lead singer of which band?", "Queen"),
    q("The saxophone is made of brass, but which family of instruments does it actually belong to?", "Woodwinds"),
    q("Which rapper from Toronto first became famous as an actor on the TV show Degrassi?", "Drake"),
    q("What do you call a long piece of music written for a full orchestra, like Beethoven's Fifth?", "A symphony"),
    q("Which instrument did jazz legend Louis Armstrong, singer of \"What a Wonderful World,\" famously play?", "The trumpet"),
    q("Which band's 1973 album \"The Dark Side of the Moon\" stayed on the Billboard album chart for more than 900 weeks?", "Pink Floyd"),
    q("Which Italian composer wrote the famous set of violin concertos called \"The Four Seasons\"?", "Antonio Vivaldi"),
    q("Which instrument usually has 47 strings and seven foot pedals?", "The harp"),
    q("Which Austrian composer wrote the opera \"The Magic Flute\" and started performing for royalty as a young child?", "Wolfgang Amadeus Mozart"),
  ] },
  { name: "Movies", questions: [
    q("In The Lion King, what is the name of Simba's mother?", "Sarabi"),
    q("In the Harry Potter movies, what is the name of the Weasley family's home?", "The Burrow"),
    q("Which movie won the very first Oscar for Best Animated Feature, in 2002?", "Shrek"),
    q("Which director made Jaws, E.T. and Jurassic Park?", "Steven Spielberg"),
    q("In Titanic, what is the name of the giant blue diamond necklace?", "The Heart of the Ocean"),
  ] },
  { name: "Animal Kingdom", questions: [
    q("What is a group of crows called?", "A murder"),
    q("Which land animal has the longest pregnancy, lasting almost two years?", "The elephant"),
    q("What color is a polar bear's skin underneath its fur?", "Black"),
    q("Which Australian animal has fingerprints so similar to a human's that they've confused crime scene investigators?", "The koala"),
  ] },
  { name: "Food & Drink", questions: [
    q("Paella, a rice dish cooked in a wide, flat pan, comes from which country?", "Spain"),
    q("What is the main ingredient in hummus?", "Chickpeas"),
    q("Which country grows the most coffee in the world?", "Brazil"),
    q("What type of pastry is used to make éclairs and cream puffs?", "Choux pastry"),
    q("Which spice, the most expensive in the world by weight, comes from the crocus flower?", "Saffron"),
  ] },
  { name: "Human Body", questions: [
    q("What is the longest bone in the human body?", "The femur (thigh bone)"),
    q("Which organ makes insulin?", "The pancreas"),
    q("Which colored part of the eye controls how much light gets in?", "The iris"),
    q("Counting wisdom teeth, how many teeth does an adult usually have?", "32"),
    q("What is the smallest bone in the human body, found inside the ear?", "The stapes (stirrup)"),
  ] },
  { name: "Sports", questions: [
    q("In golf, what do you call a score of one under par on a hole?", "A birdie"),
    q("The Stanley Cup is the championship trophy in which sport?", "Ice hockey"),
    q("Which country hosted the first modern Olympic Games, in 1896?", "Greece"),
    q("To the nearest kilometer, how long is a marathon?", "42 km (42.195 km)"),
  ] },
  { name: "Miscellaneous", questions: [
    q("What is the name of the small dot above a lowercase \"i\" or \"j\"?", "A tittle"),
    q("How many bones are in the adult human body?", "206"),
    q("What is the only letter of the alphabet that doesn't appear in the name of any U.S. state?", "Q"),
    q("What is the little plastic tip at the end of a shoelace called?", "An aglet"),
    q("How many keys does a standard piano have?", "88"),
    q("How many hearts does an octopus have?", "3"),
  ] },
  { name: "World Capitals", questions: [
    q("What is the capital of Canada?", "Ottawa"),
  ] },
  { name: "Space", questions: [
    q("What is the largest planet in our solar system?", "Jupiter"),
    q("What is the closest star to Earth?", "The Sun"),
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

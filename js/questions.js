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

const EDITION_NAME = "Friendsgiving";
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
  { name: "Friendsgiving Feast", questions: [
    q("What bird is the star of most Thanksgiving dinners?", "Turkey"),
    q("What orange vegetable goes into a classic Thanksgiving pie?", "Pumpkin"),
    q("Which red berry is made into a sauce that's served with turkey?", "Cranberry"),
    q("What sauce made from meat drippings is poured over mashed potatoes?", "Gravy"),
    q("In what year was the first Macy's Thanksgiving Day Parade held?", "1924"),
  ] },
  { name: "Movies", questions: [
    q("What kind of animal is Simba in The Lion King?", "A lion"),
    q("What is the name of the cowboy in Toy Story?", "Woody"),
    q("Which Disney movie has the song \"Let It Go\"?", "Frozen"),
    q("Who directed Jurassic Park?", "Steven Spielberg"),
    q("Captain America's shield is made mostly of what made-up metal?", "Vibranium"),
  ] },
  { name: "Geography", questions: [
    q("What is the largest ocean on Earth?", "The Pacific Ocean"),
    q("What is the capital of Japan?", "Tokyo"),
    q("Which country is shaped like a boot?", "Italy"),
    q("What is the longest river in South America?", "The Amazon"),
    q("What is the smallest country in the world?", "Vatican City"),
  ] },
  { name: "Science", questions: [
    q("Which planet is known as the Red Planet?", "Mars"),
    q("What gas do plants take in from the air?", "Carbon dioxide"),
    q("What is the hardest natural material?", "Diamond"),
    q("What is the chemical symbol for gold?", "Au"),
    q("How many bones are in an adult human body?", "206"),
  ] },
  { name: "Music", questions: [
    q("How many strings does a standard guitar have?", "6"),
    q("Who is known as the King of Pop?", "Michael Jackson"),
    q("Which singer's fans are called Swifties?", "Taylor Swift"),
    q("Which band sang \"Hey Jude\"?", "The Beatles"),
    q("How many keys does a standard piano have?", "88"),
  ] },
];

/* =========================================================
   ROUND 2 — $200 to $1,000
   ========================================================= */
const ROUND_2 = [
  { name: "Sports", questions: [
    q("In which sport do you do a slam dunk?", "Basketball"),
    q("How many players does a soccer team have on the field?", "11"),
    q("How many points is a touchdown worth in American football?", "6"),
    q("In tennis, what word means a score of zero?", "Love"),
    q("Which country has won the most FIFA World Cups?", "Brazil"),
  ] },
  { name: "Animals", questions: [
    q("What is the fastest land animal?", "The cheetah"),
    q("What is a baby kangaroo called?", "A joey"),
    q("What is the largest animal that has ever lived?", "The blue whale"),
    q("What is the only mammal that can really fly?", "The bat"),
    q("How many hearts does an octopus have?", "Three"),
  ] },
  { name: "History", questions: [
    q("Who was the first President of the United States?", "George Washington"),
    q("Which ancient people built the pyramids of Giza?", "The Egyptians"),
    q("Who was the first person to walk on the Moon?", "Neil Armstrong"),
    q("In what year did the Titanic sink?", "1912"),
    q("In what year did the Berlin Wall fall?", "1989"),
  ] },
  { name: "Food Around the World", questions: [
    q("Sushi comes from which country?", "Japan"),
    q("Guacamole is made mostly from which fruit?", "Avocado"),
    q("Which country is famous for croissants?", "France"),
    q("Adobo is a famous dish from which country?", "The Philippines"),
    q("Which spice makes paella yellow?", "Saffron"),
  ] },
  { name: "Word Play", questions: [
    q("How many letters are in the English alphabet?", "26"),
    q("What punctuation mark ends a question?", "A question mark"),
    q("What do you call a word that reads the same backwards, like \"racecar\"?", "A palindrome"),
    q("What do you call words that sound the same but mean different things, like \"flower\" and \"flour\"?", "Homophones"),
    q("What is the plural of \"cactus\"?", "Cacti"),
  ] },
];

/* =========================================================
   FINAL WAGER
   ========================================================= */
const finalWagerQuestions = [
  { name: "World Capitals", questions: [
    q("What is the capital of Australia?", "Canberra"),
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

export interface MemoryRoom {
  room_id: string;
  room_title: string;
  room_subtitle: string;
  memory_caption: string;
  easter_egg_message: string;
  guide_speech: string;
}

export interface LoveLetterData {
  recipient: string;
  sender: string;
  letter_body: string;
}

export interface SiteConfig {
  anniversary_label: string;
  opening_dedication: string;
}

export interface MemoryPhoto {
  id: string;
  title: string;
  description: string;
  src: string;
  rotation: number;
  caption: string;
  tapeColor: string;
}

export const staticPhotos: MemoryPhoto[] = [
  {
    id: "photo_1",
    title: "First Eat Out Together",
    description: "Our very first friendly date — eating samgyupsal and getting to know each other beyond just names and classrooms. The sizzling grill, the laughter, and the moment I knew this was someone special.",
    src: "/firs-samgyupsal.jpg",
    rotation: -4,
    caption: "Samgyupsal grills & butterflies in my stomach... 🥩🔥",
    tapeColor: "#F7C5C5"
  },
  {
    id: "photo_2",
    title: "Late Night Train Conversations",
    description: "Sharing music, typing away on our screens, and building a bridge between our lives line by line, late into the night.",
    src: "/train.jpg",
    rotation: 3,
    caption: "Late night clicks, early morning grins... 📱✨",
    tapeColor: "#D4C5E2"
  },
  {
    id: "photo_3",
    title: "Journey Side by Side",
    description: "Sharing our daily commutes and travel adventures. Finding quiet comfort in the rhythmic click-clack of the train as we sit close together.",
    src: "/train2.jpg",
    rotation: -2,
    caption: "Any journey is beautiful when I'm traveling with you! 🛤️💖",
    tapeColor: "#FFF2DF"
  },
  {
    id: "photo_4",
    title: "Our First Date",
    description: "The early dates where every little touch set off fireworks. Sitting side-by-side, sharing nervous laughs and sweet, shy smiles.",
    src: "/first-date.jpg",
    rotation: 5,
    caption: "Sweet nervous dates and endless heartbeats! 🌸🤵‍♂️👗",
    tapeColor: "#E8A0A0"
  },
  {
    id: "photo_5",
    title: "Sweet Early Date",
    description: "Capturing a quiet candid moment during one of our early hangouts, learning about each other's worlds with a happy glow.",
    src: "/first-date2.jpg",
    rotation: -5,
    caption: "Glow in your eyes, magic in the air... ✨🍀",
    tapeColor: "#D4C5E2"
  },
  {
    id: "photo_6",
    title: "First Date Laughs",
    description: "A goofy moment showing that we can be completely silly together without a single care in the world. Your laugh is my absolute favorite sound.",
    src: "/first-date3.jpg",
    rotation: 2,
    caption: "Never too cool to be goofy with you! 🤪✌️",
    tapeColor: "#F7C5C5"
  },
  {
    id: "photo_7",
    title: "First Date Sunset",
    description: "Walking home together hand-in-hand as the sun dipped low, wishing the day could stretch on forever and realizing how much you mean to me.",
    src: "/first-date4.jpg",
    rotation: -3,
    caption: "Holding your hand till the sun goes down! 🌅❤️",
    tapeColor: "#FFF2DF"
  },
  {
    id: "photo_8",
    title: "Our Favorite Spot",
    description: "Our special sanctuary where the noise of the city fades away. Sitting close, sharing coffee, and making quiet promises for the future.",
    src: "/favorite-spot.jpg",
    rotation: 4,
    caption: "Our cozy little escape in the middle of the world... ☕🌿",
    tapeColor: "#E8A0A0"
  },
  {
    id: "photo_9",
    title: "Cozy Hangout",
    description: "Leaning on each other, feeling safe and warm in our favorite corner. We don't even need to speak; just being near you is enough.",
    src: "/favorite-spot2.jpg",
    rotation: -4,
    caption: "Safe, warm, and endlessly content in your arms. 🤗🌸",
    tapeColor: "#D4C5E2"
  },
  {
    id: "photo_10",
    title: "Happy Times Together",
    description: "Cozy sweaters, warm lighting, and a feeling of pure happiness that radiates from our smiles. These are the moments I hold closest to my heart.",
    src: "/happy-times.jpg",
    rotation: 3,
    caption: "Warm smiles and cozy memories that never fade! 🧸❤️",
    tapeColor: "#F7C5C5"
  },
  {
    id: "photo_11",
    title: "Silly Happy Times",
    description: "Making silly faces, squishing our cheeks, and laughing out loud. Life is so much lighter and brighter when we're acting like kids together.",
    src: "/happy-times2.jpg",
    rotation: -6,
    caption: "Endless laughter and goofy cheek-squishes! 😆✌️",
    tapeColor: "#FFF2DF"
  },
  {
    id: "photo_12",
    title: "Lovely Memories",
    description: "A beautiful snapshot of a day filled with sunshine, sweet glances, and the simple joy of sharing a path together.",
    src: "/lovely-memories.jpg",
    rotation: 2,
    caption: "Reliving our favorite sunny steps... ☀️🎀",
    tapeColor: "#E8A0A0"
  },
  {
    id: "photo_13",
    title: "Lovely Memories 2",
    description: "Looking stunningly chic together, dressed up for a special occasion and capturing a memory that feels like a fairy tale page.",
    src: "/lovely-memories2.jpg",
    rotation: -3,
    caption: "Dressed to impress, holding hands forever! 👗🤵‍♂️💍",
    tapeColor: "#FFF2DF"
  },
  {
    id: "photo_14",
    title: "Forever Happy Times",
    description: "Four months of holding you close, and an entire sketchbook of chapters left to write. This is only the beginning of our forever.",
    src: "/happy-times.jpg",
    rotation: 4,
    caption: "Four months down, a whole lifetime to go! 🌸❤️✨",
    tapeColor: "#D4C5E2"
  }
];

export const staticRooms: MemoryRoom[] = [
  {
    room_id: "room_1",
    room_title: "First Eat Out Together",
    room_subtitle: "01. First Friendly Date",
    memory_caption: "Two friends, a sizzling samgyupsal grill, and conversations that turned from small talk into something deeper. We walked in as classmates and walked out knowing each other's dreams.",
    easter_egg_message: "I was so nervous about grilling the meat right that I almost burned yours 😂 — but your laugh made everything okay, and I knew I wanted to hear it every day.",
    guide_speech: "That samgyupsal date was the start of everything. Two friends sharing a grill, but I was already falling for your smile. 🥩✨",
  },
  {
    room_id: "room_2",
    room_title: "The Late Night Chat",
    room_subtitle: "02. Whispers & Screens",
    memory_caption: "From standard class clarifications to sharing random Spotify playlists, childhood secrets, and silly screenshots of nonsense lines at 2 AM.",
    easter_egg_message: "You recommended that weird indie song, and I made it my entire personality just so I could talk about it with you the next day.",
    guide_speech: "Our keyboards were clicking so fast that night. I was literally holding my breath hoping you wouldn't say 'goodnight' too soon. 📱",
  },
  {
    room_id: "room_3",
    room_title: "With All My Heart",
    room_subtitle: "03. Soft Confessions",
    memory_caption: "Underneath the warm yellow streetlights, a racing heartbeat, and the quietest, most sincere 'I like you' ever whispered under the humid city breeze.",
    easter_egg_message: "My hands were shaking and sweating so much while we walked, thank God you laughed and reached out to hold mine first!",
    guide_speech: "That was the longest and most terrifying walk of my life. But I would walk those same streetlights a thousand times again. ❤️",
  },
  {
    room_id: "room_4",
    room_title: "Comfort & Home",
    room_subtitle: "04. Shared Skies",
    memory_caption: "Cozy coffee cups, warm sweaters, fingers intertwined, and a deep, silent understanding that in this chaotic world, we are each other's safe haven.",
    easter_egg_message: "Remember when you fell asleep on my shoulder and drooled a little bit? Cleanest, most perfect moment in human history.",
    guide_speech: "Four months of holding you close, and a whole lifetime of pages left to sketch. Happy Anniversary, Bri. 🌸",
  }
];

export const staticLetter: LoveLetterData = {
  recipient: "Bri 🌸",
  sender: "Gio 🚶‍♂️",
  letter_body: `My dearest Bri,

Happy Four Months Anniversary! 🥳

These past four months have been the absolute happiest and most fulfilling time of my entire life. Creating this interactive sketchbook of memories for you is my small way of letting you peer inside my heart.

From that first glance in the crowded SSG room to holding your hand in our cozy quiet escapes, every single memory we've printed onto these pages has become my most treasured possession.

You are my safe haven, my quiet peace in the middle of noise, and my absolute favorite person in the universe. I cannot wait to sketch hundreds of new chapters with you, side by side, forever as one.

With all the love in my soul,
Gio ❤`
};

export const staticConfig: SiteConfig = {
  anniversary_label: "4 Months of Love",
  opening_dedication: "For Bri — A handcrafted space of our favorite steps, clicks, and laughs together."
};

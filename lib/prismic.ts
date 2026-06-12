// import * as prismic from '@prismicio/client';
const prismic: any = null;

// Types representing the schema specified in Prismic Custom Types
export interface MemoryRoomPrismic {
  room_id: string;
  room_title: string;
  room_subtitle: string;
  guide_speech: string;
  memory_caption: string;
  easter_egg_message: string;
  sort_order: number;
}

export interface LoveLetterPrismic {
  recipient: string;
  sender: string;
  letter_body: string[]; // split by paragraphs or raw
}

export interface SiteConfigPrismic {
  opening_dedication: string;
  hint_text: string;
  anniversary_label: string;
}

// Complete local static fallback database representing Gio & Bri's story perfectly.
export const localRoomFallback: MemoryRoomPrismic[] = [
  {
    room_id: 'first-glance',
    room_title: 'The First Glance',
    room_subtitle: 'where it all began',
    guide_speech: "I saw you before you ever knew I existed. That's a strange kind of magic.",
    memory_caption: "A Komuneksyon Event. Grade 12 meets Grade 11. A crowded room, an SSG stage, and one face that stood out from everyone else. He saw her. He said nothing. But he remembered everything.",
    easter_egg_message: "I saw you first 👀 — and I've been looking ever since.",
    sort_order: 1,
  },
  {
    room_id: 'september',
    room_title: 'September 2025',
    room_subtitle: 'senior-junior encounter',
    guide_speech: "This time, I didn't let the moment pass.",
    memory_caption: "September 2025. Same org. Senior-Junior encounter. This time, they actually met. Officially. Finally.",
    easter_egg_message: "senior-junior encounter... but you already felt familiar somehow.",
    sort_order: 2,
  },
  {
    room_id: 'first-date',
    room_title: 'The First Date',
    room_subtitle: 'ramen, arcade & photobooth',
    guide_speech: "I didn't have much. But I had you. And that was enough.",
    memory_caption: "Ramen. Walking around. Arcade games. A photobooth. No grand gestures — just two people enjoying each other's company for the first time.",
    easter_egg_message: "click the photobooth — our first photos 🎞",
    sort_order: 3,
  },
  {
    room_id: 'her-world',
    room_title: 'Her World',
    room_subtitle: 'all about Bri 🌸',
    guide_speech: "This room is all about you.",
    memory_caption: "A whole wall dedicated to everything that is Bri.",
    easter_egg_message: "she sees beauty in everything... especially in me, somehow 🥺",
    sort_order: 4,
  },
  {
    room_id: 'our-places',
    room_title: 'Our Places',
    room_subtitle: 'everywhere and nowhere',
    guide_speech: "Every place is better when you're next to me.",
    memory_caption: "Manila. BGC. Everywhere and nowhere. Every place is better with her.",
    easter_egg_message: "we were here 📍",
    sort_order: 5,
  },
  {
    room_id: 'the-letter',
    room_title: 'The Letter',
    room_subtitle: 'forever yours',
    guide_speech: "I wrote this for you, from the bottom of my heart. Whenever you're ready, click it to open.",
    memory_caption: "Entering a soft glowing room. A single desk holds a folded letter.",
    easter_egg_message: "click the letter 💌",
    sort_order: 6,
  },
];

export const localLetterFallback: LoveLetterPrismic = {
  recipient: 'Bri',
  sender: 'Gio',
  letter_body: [
    "Dear Bri,",
    "I know I'm not a perfect boyfriend — but I promise I'm trying every single day to be the best first one you'll ever have.",
    "This vacation I haven't been as present as I should've been, and I feel that. I'm going to do better — balance my time, and make sure more of it goes to you.",
    "But here's the thing that gets me every time I think about us: you believed in me when I didn't believe in myself. You found hope in something I thought was impossible. You had faith in us before I fully did — and somehow, that faith made me rise to meet it.",
    "That's not a small thing. That's everything.",
    "Thank you for choosing me. Thank you for staying. Thank you for being exactly, perfectly, wonderfully you.",
    "I love you so much. 🌸",
    "— Gio"
  ],
};

export const localConfigFallback: SiteConfigPrismic = {
  opening_dedication: 'for Bri 🌸',
  hint_text: 'scroll or use arrow keys to explore ↓',
  anniversary_label: '4 months 🌸',
};

// Helper helper to convert Prismic rich text structure into standard plain text
function asTextHelper(richTextField: any): string {
  if (!richTextField) return '';
  if (typeof richTextField === 'string') return richTextField;
  if (Array.isArray(richTextField)) {
    return richTextField
      .map((node: any) => node.text || '')
      .join('\n');
  }
  return '';
}

/**
 * Prismic API Wrapper with bulletproof Fallback Mechanism
 */
export async function getPrismicData(): Promise<{
  rooms: MemoryRoomPrismic[];
  letter: LoveLetterPrismic;
  config: SiteConfigPrismic;
}> {
  const prismicEndpoint = process.env.PRISMIC_ENDPOINT;
  const prismicToken = process.env.PRISMIC_ACCESS_TOKEN;

  if (!prismicEndpoint || prismicEndpoint === "https://your-repo-name.cdn.prismic.io/api/v2") {
    // Return mock data immediately if not configured
    return {
      rooms: localRoomFallback,
      letter: localLetterFallback,
      config: localConfigFallback,
    };
  }

  try {
    const client = prismic.createClient(prismicEndpoint, {
      accessToken: prismicToken,
      fetchOptions: {
        next: { revalidate: 3600 }, // ISR caching
      } as any,
    });

    // Query rooms, letter, and config from actual Prismic CMS
    const [roomsRes, letterRes, configRes] = await Promise.all([
      client.getAllByType('memory_room'),
      client.getSingle('love_letter').catch(() => null),
      client.getSingle('site_config').catch(() => null),
    ]);

    // Parse rooms
    const rooms: MemoryRoomPrismic[] = roomsRes.map((doc: any) => {
      const data = doc.data;
      return {
        room_id: data.room_id || '',
        room_title: asTextHelper(data.room_title) || 'Memory Room',
        room_subtitle: asTextHelper(data.room_subtitle) || '',
        guide_speech: asTextHelper(data.guide_speech) || '',
        memory_caption: asTextHelper(data.memory_caption) || '',
        easter_egg_message: asTextHelper(data.easter_egg_message) || '',
        sort_order: typeof data.sort_order === 'number' ? data.sort_order : 99,
      };
    });

    rooms.sort((a, b) => a.sort_order - b.sort_order);

    // Parse letter
    const letter: LoveLetterPrismic = letterRes?.data
      ? {
          recipient: letterRes.data.recipient || 'Bri',
          sender: letterRes.data.sender || 'Gio',
          letter_body: Array.isArray(letterRes.data.letter_body)
            ? letterRes.data.letter_body.map((node: any) => node.text || '')
            : [asTextHelper(letterRes.data.letter_body)],
        }
      : localLetterFallback;

    // Parse config
    const config: SiteConfigPrismic = configRes?.data
      ? {
          opening_dedication: configRes.data.opening_dedication || 'for Bri 🌸',
          hint_text: configRes.data.hint_text || 'scroll to explore ↓',
          anniversary_label: configRes.data.anniversary_label || '4 months 🌸',
        }
      : localConfigFallback;

    return {
      rooms: rooms.length > 0 ? rooms : localRoomFallback,
      letter,
      config,
    };
  } catch (error) {
    console.error('Prismic fetch failed, utilizing beautiful local story database fallback. Error:', error);
    return {
      rooms: localRoomFallback,
      letter: localLetterFallback,
      config: localConfigFallback,
    };
  }
}

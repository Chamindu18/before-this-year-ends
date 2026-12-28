import type { Scene } from './StoryEngine';

// Working copy for timing review. The finale uses text until the private portrait is connected.
export const scenes = [
  { id: 'welcome', title: 'Hey, My Love', text: 'I made something just for you.', mode: 'tap', label: 'Begin' },
  { id: 'title', title: 'Before this year ends…', text: 'Can we go back to March for a moment?', mode: 'auto', ms: 4700 },
  { id: 'meeting', title: 'March 2025', text: 'When we met, I had no idea how much that smile would come to mean to me.', mode: 'auto', ms: 6800 },
  { id: 'us', title: 'March 1, 2026', text: 'The day we became us. I still smile when I think about our confession.', mode: 'tap', label: 'One more memory' },
  { id: 'firsts', title: 'Our little firsts', text: 'The first time I held your hand. Our first kiss. I still smile thinking about them.', mode: 'auto', ms: 7200 },
  { id: 'admiration', title: 'You know, Babii…', text: 'I love your eyes and that smile. And I love how you keep going, even on the hardest days.', mode: 'tap', label: 'Keep going' },
  { id: 'envelope', title: 'For your eyes only', text: 'Tap the seal, darling.', mode: 'tap', label: 'Open my letter' },
  { id: 'letter', title: 'My love,', text: '', mode: 'tap', label: 'Make a wish' },
  { id: 'wish', title: 'A wish for you', text: 'May 2027 bring you the moment you look around and say, “I did it.”', mode: 'tap', label: 'Welcome 2027' },
  { id: 'midnight', title: 'Happy New Year!', text: 'Here’s to our 2027, my love. ✨', mode: 'auto', ms: 5400 },
  { id: 'portrait', title: 'Written in the stars', text: 'Of all my favourite memories, I keep coming back to us.', mode: 'auto', ms: 5600 },
  { id: 'forever', title: 'You and me', text: 'This year, next year, and every year after. I love you, Babii. 🤍', mode: 'replay', label: 'Replay our story' },
] as const satisfies readonly Scene[];

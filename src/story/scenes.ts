import type { Scene } from './StoryEngine';

// Working copy for timing review. The finale uses text until the private portrait is connected.
export const scenes = [
  { id: 'welcome', title: 'Hey, My Love', text: 'I made something just for you.', mode: 'tap', label: 'Begin' },
  { id: 'title', title: 'Before this year ends…', text: 'Can we go back to March for a moment?', mode: 'auto', ms: 4700 },
  { id: 'meeting', title: 'March 2025', text: 'When we met, I had no idea how much that smile would come to mean to me.', mode: 'auto', ms: 6800 },
  { id: 'us', title: 'March 1, 2026', text: 'The day we became us. I still smile when I think about our confession.', mode: 'tap', label: 'One more memory' },
  { id: 'firsts', title: 'Our confession', text: 'Of all the things we’ve said to each other, I’d love to hear those words for the first time again.', mode: 'auto', ms: 7200 },
  { id: 'hands', title: 'Your hand in mine', text: 'Do you remember the first time we held hands? I remember not wanting to let go.', mode: 'auto', ms: 6200 },
  { id: 'kiss', title: 'Our first kiss', text: 'Okay, I’m smiling just thinking about this one. 🥹', mode: 'auto', ms: 5200 },
  { id: 'admiration', title: 'You know, Babii…', text: 'I love your smile. Especially when I’m the reason for it.', mode: 'auto', ms: 5200 },
  { id: 'eyes', title: 'And those eyes…', text: 'Sometimes I forget what I was saying halfway through a sentence. You know why. 🤍', mode: 'auto', ms: 5900 },
  { id: 'strength', title: 'What I admire most', text: 'Even when things get hard, you keep going. I wish you could see how proud I am of you.', mode: 'tap', label: 'Keep going' },
  { id: 'envelope', title: 'For your eyes only', text: 'Tap the seal, darling.', mode: 'tap', label: 'Open my letter' },
  { id: 'letter', title: 'My love,', text: '', mode: 'tap', label: 'Make a wish' },
  { id: 'wish', title: 'A wish for you', text: 'Tap the star, my love.', mode: 'tap', label: '✦' },
  { id: 'studies', title: 'For your studies', text: 'I hope every late night ends in a result you’re excited to show me. 🎓', mode: 'auto', ms: 6400 },
  { id: 'career', title: 'For your first day', text: 'I hope you walk into your new job knowing you earned your place there. I can’t wait to hear all about it.', mode: 'auto', ms: 7800 },
  { id: 'peace', title: 'And for you, Suti', text: 'I wish you quiet mornings, a happy heart and time for everything you love. I’ll be right here, cheering you on.', mode: 'tap', label: 'Welcome 2027' },
  { id: 'midnight', title: 'Happy New Year', text: 'Here’s to another year of loving you, Babii. ❤️', mode: 'auto', ms: 20000 },
  { id: 'portrait', title: 'Written in the stars', text: 'Of all my favourite memories, I keep coming back to us.', mode: 'auto', ms: 5600 },
  { id: 'forever', title: 'You and me', text: 'This year, next year, and every year after. I love you, Babii. 🤍', mode: 'replay', label: 'Replay our story' },
] as const satisfies readonly Scene[];

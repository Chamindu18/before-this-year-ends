import type { Scene } from './StoryEngine';


export const scenes = [
  { id: 'welcome', title: 'Hey, My Love', text: 'I made something just for you.', mode: 'tap', label: 'Begin' },
  { id: 'title', title: 'Before this year ends…', text: 'Can we go back to March for a moment?', mode: 'tap', label: 'Next' },
  { id: 'meeting', title: 'March 2025', text: 'When we met, I had no idea how much that smile would come to mean to me.', mode: 'tap', label: 'Next' },
  { id: 'us', title: 'March 1, 2026', text: 'The day we became us. I still smile when I think about our confession.', mode: 'tap', label: 'One more memory' },
  { id: 'firsts', title: 'Our confession', text: 'If I could go back for a minute, I’d pick the moment we told each other how we felt.', mode: 'tap', label: 'Next' },
  { id: 'hands', title: 'Your hand in mine', text: 'Do you remember the first time we held hands? I remember not wanting to let go.', mode: 'tap', label: 'Next' },
  { id: 'kiss', title: 'Our first kiss', text: 'Okay, I’m smiling just thinking about this one. 🥹', mode: 'tap', label: 'Next' },
  { id: 'admiration', title: 'You know, Babii…', text: 'I love your smile. Especially when I’m the reason for it.', mode: 'tap', label: 'Next' },
  { id: 'eyes', title: 'And those eyes…', text: 'Sometimes I forget what I was saying halfway through a sentence. You know why. 🤍', mode: 'tap', label: 'Next' },
  { id: 'strength', title: 'What I admire most', text: 'Even when things get hard, you keep going. I wish you could see how proud I am of you.', mode: 'tap', label: 'Our little universe' },
  { id: 'universe', title: 'Our little universe', text: 'Seventeen little moments. A thousand reasons to love you.', mode: 'tap', label: 'A letter from my heart' },
  { id: 'envelope', title: 'There’s something I’ve been wanting to tell you…', text: 'Break the seal, my love ♡', mode: 'tap', label: 'Open my letter' },
  { id: 'letter', title: 'My love,', text: '', mode: 'tap', label: 'Make a wish' },
  { id: 'lanterns', title: 'Three little wishes for you', text: 'Touch each lantern to release a wish, darling.', mode: 'tap', label: 'One last wish' },
  { id: 'heart', title: 'And my last wish…', text: 'No matter how many years come and go, I want to spend them with you. ❤️', mode: 'auto', ms: 8200 },
  { id: 'midnight', title: 'Happy New Year', text: 'My beautiful Babii ❤️', mode: 'auto', ms: 20000 },
  { id: 'portrait', title: 'Written in the stars', text: 'Of all my favourite memories, I keep coming back to us.', mode: 'auto', ms: 22000 },
  { id: 'forever', title: 'In every universe, I would still choose you.', text: 'This year, next year, and every year after. Happy New Year, my Kuchu Puchu. ❤️', mode: 'replay', label: 'Relive our story' },
] as const satisfies readonly Scene[];

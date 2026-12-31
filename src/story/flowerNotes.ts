const messages = {
  red: [
    'I’d pick you again, even on the days we get everything wrong.',
    'I still smile when your name lights up my phone.',
    'My favourite place is right beside you.',
    'One more kiss on that cheek, please. ♡',
    'I love the little pause before you smile.',
    'I want a hundred more ordinary Tuesdays with you.',
    'If you were here, I’d be reaching for your hand.',
    'I love you, even between the words I forget to say.',
  ],
  pink: [
    'Pink really is your colour, Babii.',
    'You know that face you make on video calls? My favourite.',
    'I’d save you the seat next to me every time.',
    'Sometimes I look at our photos just to see you smile.',
    'I wish I could see your face as you read this.',
    'That little dimple deserves a kiss.',
    'You’re the first person I want to tell when something good happens.',
    'A tiny flower for my Kuchu Puchu. ♡',
  ],
  jasmine: [
    'May the things you studied so hard for finally click.',
    'I hope you get that call you’ve been waiting for.',
    'May tomorrow feel a little lighter.',
    'I hope you find time for yourself, even on busy days.',
    'May you walk into every interview knowing your worth.',
    'I hope this year gives you more reasons to laugh.',
    'May you sleep tonight knowing how loved you are.',
    'I hope your next big dream surprises even you.',
  ],
  cherry: [
    'I notice how hard you try, even when you say very little.',
    'Thank you for making room for me in your day.',
    'I’m proud of you on the quiet days, too.',
    'You make a simple walk feel like a date.',
    'I love how you keep going after a hard day.',
    'I wish you could see yourself through my eyes.',
    'Thank you for being someone I can be silly with.',
    'I love the way your eyes smile first.',
  ],
  gold: ['If I had a thousand lifetimes, I’d still come looking for you in every single one.'],
};
export type Bloom = keyof typeof messages;

/** Only a picked flower spends a note. Reserve one gold discovery per round. */
export function noteDeck() {
  const kinds = Object.keys(messages) as Bloom[];
  let remaining = structuredClone(messages);
  let picked = 0;
  function choose(other?: Bloom) {
    const available = kinds.filter(k => k !== 'gold' && remaining[k].length);
    if (!available.length || (other !== 'gold' && remaining.gold.length &&
        picked >= 5 && (picked >= 18 || Math.random() < .08))) return 'gold';
    const distinct = available.filter(k => k !== other);
    const pool = distinct.length ? distinct : available;
    return pool[Math.floor(Math.random() * pool.length)]!;
  }
  function take(kind: Bloom) {
    const pool = remaining[kind];
    if (!pool.length) return;
    const note = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]!;
    picked++;
    if (kinds.every(k => !remaining[k].length)) {
      remaining = structuredClone(messages);
      picked = 0;
    }
    return note;
  }
  return { choose, take };
}

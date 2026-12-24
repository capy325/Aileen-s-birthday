/**
 * PERSONALIZE EVERYTHING HERE.
 *
 * Any text wrapped in [square brackets] is a placeholder. The site shows it with a
 * dotted underline so you can spot what is still waiting for your own words.
 *
 * Photos: put files in public/photos/ and write e.g. photo: '/photos/beach.jpg'
 * (about 1600px on the long side, JPG or WebP, keeps it fast).
 * Music: put a file in public/audio/ and set music: '/audio/song.mp3'.
 * With no file, a soft generated ambience plays when sound is switched on.
 */
export const config = {
  name: 'Aileen',
  /** 'YYYY-MM-DD' or 'MM-DD'. Leave empty to hide the date. */
  birthday: '',
  music: '',

  colors: {
    midnight: '#090D20',
    violet: '#292044',
    lavender: '#B9A5E8',
    blush: '#F3C9D5',
    champagne: '#F1D9A9',
    ivory: '#FFF8F0',
  },

  opening: {
    first: 'Somewhere in this enormous universe...',
    second: '...there is a person who makes everything feel a little more beautiful.',
    button: 'Enter my little universe',
  },

  morning: {
    message: 'Some people don’t even realize how much light they bring into ordinary days.',
  },

  littleThings: [
    { title: 'Your laugh', hint: 'The sound of it', message: '[What her laugh sounds like, and what usually sets it off]' },
    { title: 'Your personality', hint: 'The way you are', message: '[The part of who she is that you admire most]' },
    { title: 'Your little habits', hint: 'Things you don’t notice', message: '[A small habit of hers that you love]' },
    { title: 'Your kindness', hint: 'Quiet, and real', message: '[A specific time she was kind]' },
    { title: 'Your favourite things', hint: 'What lights you up', message: '[Her favourite song, food, place, film]' },
    { title: 'The tiny details', hint: 'Never to be forgotten', message: '[A tiny detail you never want to forget]' },
  ],

  photos: [
    { photo: '', caption: '[A short caption for this photograph]', date: '' },
    { photo: '', caption: '[Where you were, or what she said]', date: '' },
    { photo: '', caption: '[Why you keep coming back to this one]', date: '' },
    { photo: '', caption: '[A moment worth framing]', date: '' },
    { photo: '', caption: '[Your favourite picture of her]', date: '' },
  ],

  timeline: [
    { when: '[When]', title: '[The first moment]', message: '[How it began]', photo: '' },
    { when: '[When]', title: '[A day to remember]', message: '[What happened, and why it stayed with you]', photo: '' },
    { when: '[When]', title: '[Something she did]', message: '[A milestone of hers you were proud of]', photo: '' },
    { when: 'Today', title: 'Your birthday', message: '[What you hope this new year holds for her]', photo: '' },
  ],

  reasons: [
    { title: 'The way you listen', message: '[A reason, in your own words]' },
    { title: 'Ordinary days', message: '[How she makes a normal day better]' },
    { title: 'Your courage', message: '[Something brave she has done]' },
    { title: 'The small talk', message: '[A conversation you still think about]' },
    { title: 'How you care', message: '[How she looks after people]' },
    { title: 'Just you', message: '[The reason that is hardest to explain]' },
  ],

  midnight: {
    message:
      'If I could give you one thing in this world, it would be the ability to see yourself through the eyes of someone who thinks you’re extraordinary.',
  },

  letter: {
    greeting: 'Dear Aileen,',
    paragraphs: [
      '[Start with why you are writing to her today.]',
      '[Tell her about one specific memory, the way you remember it.]',
      '[Say the thing you have wanted to tell her.]',
      '[What you wish for her this year.]',
    ],
    signOff: 'Always,',
    signature: '[Your name]',
  },

  finale: {
    headline: 'Happy birthday, my favourite person.',
    subheading: 'Today, the universe gets to celebrate someone who makes my little corner of it brighter.',
    wishMessage: 'May this year be as gentle with you as you are with others. [Add your own birthday wish for her]',
  },
}

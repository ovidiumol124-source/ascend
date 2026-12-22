
window.D = (() => {
const CATS = [
  { k: 'fizic', n: 'Fizic', c: '#FF8A3D' },
  { k: 'mental', n: 'Mental', c: '#5B9DFF' },
  { k: 'spiritual', n: 'Spiritual', c: '#A78BFA' },
  { k: 'sanatate', n: 'Sănătate', c: '#34D399' },
  { k: 'bani', n: 'Bani', c: '#F5C542' },
  { k: 'relatii', n: 'Relații', c: '#F472B6' }
];
const HABITS = {
  fizic: [['Sală – antrenament', 3, 'zi'], ['10.000 de pași', 2, 'zi'], ['50 de flotări', 2, 'zi'], ['Stretching 10 minute', 1, 'zi'], ['4 antrenamente săptămâna asta', 3, 'sapt']],
  mental: [['Citit 20 de pagini', 2, 'zi'], ['30 de minute de studiu', 3, 'zi'], ['Învață 10 cuvinte noi', 1, 'zi'], ['Fără social media până la prânz', 2, 'zi'], ['Termină un curs sau un capitol', 3, 'sapt']],
  spiritual: [['10 minute de liniște, fără telefon', 2, 'zi'], ['Jurnal: 3 lucruri bune azi', 1, 'zi'], ['Plimbare singur, fără căști', 2, 'zi'], ['Respirație 5 minute', 1, 'zi'], ['O zi fără ecrane după ora 21', 3, 'sapt']],
  sanatate: [['2 litri de apă', 1, 'zi'], ['Somn înainte de 23:30', 2, 'zi'], ['Fără zahăr azi', 2, 'zi'], ['O masă gătită acasă', 2, 'zi'], ['Fructe sau legume la fiecare masă', 2, 'sapt']],
  bani: [['Notează toate cheltuielile', 1, 'zi'], ['Jurnal de trading completat', 2, 'zi'], ['Fără cumpărături impulsive', 2, 'zi'], ['Pune deoparte 100 lei', 3, 'sapt'], ['Citește despre investiții 15 min', 1, 'zi']],
  relatii: [['Sună pe cineva drag', 2, 'zi'], ['Masă fără telefon cu familia', 2, 'zi'], ['Ajută un prieten', 2, 'sapt'], ['Ieșire cu prietenii', 3, 'sapt'], ['Spune „mulțumesc” sincer cuiva', 1, 'zi']]
};
const QUOTES = [
  ['Fall seven times, stand up eight.', 'Japanese proverb'],
  ['No great thing is created suddenly.', 'Epictetus, Discourses'],
  ['What stands in the way becomes the way.', 'Marcus Aurelius, Meditations'],
  ['Waste no more time arguing what a good man should be. Be one.', 'Marcus Aurelius, Meditations'],
  ['We suffer more often in imagination than in reality.', 'Seneca, Letters to Lucilius'],
  ['It is not because things are difficult that we do not dare; it is because we do not dare that they are difficult.', 'Seneca, Letters to Lucilius'],
  ['First say to yourself what you would be; and then do what you have to do.', 'Epictetus, Discourses'],
  ['He who has a why to live can bear almost any how.', 'Friedrich Nietzsche'],
  ['What does not kill me makes me stronger.', 'Friedrich Nietzsche'],
  ['Fortune favors the bold.', 'Virgil, Aeneid'],
  ['Through hardships to the stars.', 'Latin motto, Per aspera ad astra'],
  ['The man who moves a mountain begins by carrying away small stones.', 'Chinese proverb'],
  ['A smooth sea never made a skilled sailor.', 'English proverb'],
  ['I am not afraid of storms, for I am learning how to sail my ship.', 'Louisa May Alcott, Little Women'],
  ['Well done is better than well said.', 'Benjamin Franklin'],
  ['The journey of a thousand miles begins with a single step.', 'Lao Tzu, Tao Te Ching'],
  ['Do what you can, with what you have, where you are.', 'Theodore Roosevelt, An Autobiography'],
  ['Stars can’t shine without darkness.', 'Unknown'],
  ['A diamond isn’t born shining. It’s made under pressure.', 'Unknown'],
  ['The mountain does not lower itself for the man afraid to climb.', 'Unknown'],
  ['Everyone wants to win until they realize how many losses it takes.', 'Unknown'],
  ['It’s going to be hard. But hard does not mean impossible.', 'Unknown'],
  ['If no one believes in you, believe in yourself.', 'Unknown'],
  ['If the world refuses to give you wings, grow your own.', 'Unknown'],
  ['Discipline is choosing between what you want now and what you want most.', 'Unknown'],
  ['Small steps every day. Big results every year.', 'Unknown'],
  ['Nobody is coming to save you. Get up.', 'Unknown'],
  ['Comfort is the enemy of greatness.', 'Unknown']
];
const THEMES = {
  negru: { n: 'Negru', p: 0, v: ['#0B0D10', '#15181D', '#1C2027', '#262B33', '#F2F4F7', '#9AA3AE', '#C6F432', '#0B0D10'] },
  alb: { n: 'Alb', p: 0, v: ['#F3F4F1', '#FFFFFF', '#ECEEE9', '#DCDFD8', '#111316', '#59616B', '#3F6B0A', '#FFFFFF'] },
  ocean: { n: 'Ocean nocturn', p: 250, v: ['#07141C', '#0E1F2A', '#132836', '#1D3546', '#E8F4FA', '#8FB0C2', '#7DD3FC', '#05131B'] },
  padure: { n: 'Pădure', p: 300, v: ['#0B140F', '#132019', '#182A20', '#22362A', '#EAF5EE', '#94B3A0', '#6EE7A2', '#0B140F'] },
  sakura: { n: 'Sakura', p: 300, v: ['#160F14', '#22171F', '#2B1D27', '#3A2934', '#FBEFF5', '#C7A3B5', '#F9A8D4', '#160F14'] },
  apus: { n: 'Apus', p: 400, v: ['#170D10', '#24151A', '#2E1B21', '#3C2530', '#FCEDE6', '#C9A3A0', '#FF8A3D', '#170D10'] },
  neon: { n: 'Neon violet', p: 500, v: ['#0C0818', '#160F28', '#1D1534', '#2B2048', '#F1EDFF', '#A79BC9', '#C084FC', '#0C0818'] },
  aur: { n: 'Aur regal', p: 600, v: ['#0F0D08', '#1B1810', '#242015', '#332D1D', '#FBF5E6', '#B8AA86', '#F5C542', '#0F0D08'] },
  tokyo: { n: 'Tokyo noaptea', p: 800, v: ['#08091A', '#121433', '#191B40', '#262957', '#EEF0FF', '#9AA0CF', '#FF5C8A', '#08091A'] },
  aero: { n: 'Frutiger Aero', p: 700, light: true, prev: 'linear-gradient(180deg,#2E9BE6,#BDEBFF 55%,#7FD35A)', v: ['#CDEFFF', 'rgba(255,255,255,.6)', 'rgba(255,255,255,.75)', 'rgba(0,90,150,.18)', '#0B3550', '#3F6E8C', '#0A8BD6', '#FFFFFF'] }
};
const TOPS = [['tricou', 'Tricou', 0], ['hanorac', 'Hanorac', 0], ['maieu', 'Maieu', 0], ['pulover', 'Pulover', 70], ['trening', 'Bluză trening', 90], ['hawaiana', 'Cămașă de vară', 110], ['camasa', 'Cămașă', 80], ['geaca', 'Geacă bomber', 120], ['varsity', 'Geacă varsity', 180], ['vesta', 'Vestă tactică', 160], ['uniforma', 'Uniformă', 200], ['kimono', 'Kimono', 250], ['trench', 'Trench lung', 300], ['nimic', 'Fără', 0]];
const BOTTOMS = [['scurti', 'Scurți', 0], ['lungi', 'Lungi', 0], ['jogger', 'Jogger', 60], ['treningp', 'Trening', 60], ['blugi', 'Blugi', 90], ['cargo', 'Cargo', 100], ['largi', 'Largi', 120], ['hakama', 'Hakama', 220], ['nimic', 'Fără', 0]];
const SOCKS = [['scurte', 'Scurte', 0], ['lungi', 'Lungi', 0], ['nimic', 'Fără', 0]];
const SHOES = [['adidasi', 'Adidași', 0], ['hightop', 'Teniși înalți', 130], ['crampoane', 'Crampoane', 80], ['bocanci', 'Bocanci', 150], ['sandale', 'Sandale', 40], ['descult', 'Desculț', 0]];
const ACC = [
  ['Cap', [['sapca', 'Șapcă', 60], ['fes', 'Fes', 50], ['bucket', 'Pălărie', 70], ['casti', 'Căști', 100], ['bandana', 'Bandană', 80], ['coarne', 'Coarne', 180]]],
  ['Față', [['soare', 'Ochelari de soare', 90], ['ochelari', 'Ochelari', 60], ['masca', 'Mască', 70], ['petic', 'Petic pe ochi', 90]]],
  ['Gât și corp', [['lant', 'Lanț', 110], ['choker', 'Choker', 60], ['esarfa', 'Eșarfă', 120], ['rucsac', 'Rucsac', 140], ['geanta', 'Geantă', 100], ['curea', 'Curea', 50]]],
  ['Mâini', [['manusi', 'Mănuși', 80], ['bratari', 'Brățări', 40], ['ceas', 'Ceas', 150]]],
  ['Spate și efecte', [['pelerina', 'Pelerină', 350], ['aripi', 'Aripi', 600], ['aura', 'Aură', 400], ['foc', 'Aură de foc', 500], ['scantei', 'Scântei', 250]]],
  ['Companion mic', [['vulpe', 'Vulpe', 700], ['pisica', 'Pisică neagră', 650]]]
];
/* Personaj: tot ce se poate alege. Ca să adaugi o variantă, pui o linie aici (și desenul în body.js dacă e o formă nouă).
   Culorile noi de piele și ochi primesc umbra și reflexia calculate automat. */
const BUILDS = [['slab', 'Slab'], ['atletic', 'Atletic'], ['musculos', 'Musculos']];
const HEIGHTS = [['scund', 'Scund'], ['mediu', 'Mediu'], ['inalt', 'Înalt']];
const EXPR = [['calm', 'Calm'], ['zambet', 'Zâmbet'], ['fericit', 'Fericit'], ['serios', 'Serios'], ['hotarat', 'Hotărât']];
const MARKS = [['bujori', 'Bujori'], ['nimic', 'Fără'], ['pistrui', 'Pistrui'], ['alunita', 'Aluniță'], ['cicatrice', 'Cicatrice']];
const PAL = {
  skin: ['#F6E7DA', '#EBC9A8', '#C98E64', '#8D5A3B', '#F9EDE4', '#DDB48E', '#A8714B', '#5E3A26'],
  hair: ['#1E2230', '#F2E6B8', '#C8343A', '#3A6FD8', '#ECEEF1', '#6E5134', '#C9D1DC', '#E8A0C8', '#2F5D4A', '#9B5DE5', '#FF8A3D', '#3A2A24'],
  eye: ['#2F86E0', '#D9463B', '#3FB37F', '#9B5DE5', '#E0A030', '#6E5134', '#8A8F98', '#E8A0C8'],
  accent: ['#C6F432', '#7DD3FC', '#F472B6', '#F5C542', '#FF8A3D', '#C084FC', '#FF5C8A', '#ECEEF1'],
  topColor: ['#ECEEF1', '#1B1E26', '#C8343A', '#2F5D4A', '#B08A5A', '#7A2E35', '#2F86E0', '#4A5240', '#F5C542', '#9B5DE5', '#E8A0C8', '#3A4152'],
  bottomColor: ['#1B1E26', '#3B5B8C', '#3A4152', '#4A5240', '#ECE4D2', '#7A2E35', '#6E5134', '#ECEEF1'],
  shoeColor: ['#C6F432', '#F472B6', '#7DD3FC', '#F5C542', '#ECEEF1', '#1B1E26', '#C8343A'],
  sockColor: ['#ECEEF1', '#1B1E26', '#C8343A', '#3A4152', '#F5C542', '#C6F432'],
  accColor: ['#3A4152', '#C8343A', '#2F86E0', '#C6F432', '#ECEEF1', '#9B5DE5', '#F5C542', '#FF8A3D']
};
/* accesorii care se suprapun urât: din fiecare grup se poartă unul singur */
const ACC_EXCL = [['sapca', 'fes', 'bucket', 'casti', 'bandana', 'coarne'], ['soare', 'ochelari', 'petic']];
const RANKS = ['Fier', 'Bronz', 'Argint', 'Aur', 'Platină', 'Diamant', 'Maestru', 'Legendă'];
const RANKC = ['#8A8F98', '#C98E64', '#C9CED5', '#F5C542', '#9BE7E0', '#7DD3FC', '#C084FC', '#FF5C8A'];
const RANKT = [0, 120, 250, 380, 520, 660, 800, 920, 1001];
const COMPANION_PRICE = 2000;
const EMO = [
      { name: 'Fericit', color: '#F5C542', brow: 'M-20 -10q5-3 11-2M9 -12q6-1 11 2', eo: 0, arc: 'M-20 7l7-7 7 7M6 7l7-7 7 7', mouth: 'M-7 20h14q-1 8-7 8t-7-8z', mfill: '#14151A' },
      { name: 'Calm', color: '#34D399', brow: 'M-20 -8l11-1M9 -9l11 1', eo: 0, arc: 'M-20 5q7 4 14 0M6 5q7 4 14 0', mouth: 'M-4 23q4 2 8 0', mfill: 'none' },
      { name: 'Motivat', color: '#C6F432', brow: 'M-20 -6l11-4M20 -6l-11-4', eo: 1, eyeRy: 7.5, arc: '', mouth: 'M-6 21q6 5 12-1z', mfill: '#14151A' },
      { name: 'Obosit', color: '#9AA3AE', brow: 'M-20 -7q6-1 11 2M9 -5q5-3 11-2', eo: 1, eyeRy: 3, arc: '', mouth: 'M-3 24q3-1 6 0', mfill: 'none', lash: 'M-21 3H-5M5 3H21', gloom: .5 },
      { name: 'Trist', color: '#5B9DFF', brow: 'M-20 -6q5-4 11-6M9 -12q6 2 11 6', eo: 1, eyeRy: 7, arc: '', mouth: 'M-5 25q5-5 10 0', mfill: 'none', tear: 1, gloom: .8 },
      { name: 'Anxios', color: '#A78BFA', brow: 'M-20 -9q5-4 11-3M9 -12q6-1 11 3', eo: 1, eyeRy: 8.5, pupilRy: 2.2, arc: '', mouth: 'M-5 24q2-2 3 0t3 0 3 0', mfill: 'none', sweat: 1, gloom: .6 },
      { name: 'Furios', color: '#FF6B6B', brow: 'M-20 -11l11 6M20 -11l-11 6', eo: 1, eyeRy: 5.5, arc: '', mouth: 'M-6 21h12l-2 5h-8z', mfill: '#fff', vein: 1, cheek: '#FF6B6B' },
      { name: 'Neutru', color: '#C9CED5', brow: 'M-20 -8h11M9 -8h11', eo: 1, eyeRy: 7, arc: '', mouth: 'M-3 24h6', mfill: 'none' }
    ];
const FACE = "<g class=\"face\" transform=\"translate(60 72) scale(1.08)\">\n        <path d=\"M-36 10L-44 -10L-36 -18L-43 -38L-25 -34L-21 -54L-7 -41L4 -60L13 -41L29 -53L28 -34L45 -37L36 -18L44 -4L33 4Z\" fill=\"#1E2230\" stroke=\"#0E1016\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/>\n        <path d=\"M-30 -14C-30 -34 30 -34 30 -14L30 8C30 20 14 34 0 40C-14 34 -30 20 -30 8Z\" fill=\"#F6E7DA\"/>\n        <path d=\"M30 -14L30 8C30 20 14 34 0 40C11 30 20 14 22 -6Z\" fill=\"#EACFBE\"/>\n        <path d=\"M-30 -14C-30 -34 30 -34 30 -14L30 8C30 20 14 34 0 40C-14 34 -30 20 -30 8Z\" fill=\"none\" stroke=\"#14151A\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/>\n        <path d=\"M-24 17l3-4M-20 17l3-4M18 17l3-4M22 17l3-4\" stroke=\"{{cheek}}\" stroke-width=\"1.5\" stroke-linecap=\"round\"/>\n        <path d=\"M-18 -18v6M-12 -18v6M-6 -18v6M6 -18v6\" stroke=\"#5B9DFF\" stroke-width=\"1.3\" opacity=\"{{gloom}}\"/>\n        <path d=\"M-33 -8L-27 -34L-13 -26L-9 -44L2 -27L12 -42L16 -25L29 -35L33 -8L25 -17L19 -6L11 -19L3 -5L-5 -19L-13 -6L-20 -18Z\" fill=\"#1E2230\" stroke=\"#0E1016\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/>\n        <path d=\"M2 -27L12 -42L16 -25L11 -19Z\" fill=\"#C6F432\"/>\n        <path d=\"{{brow}}\" stroke=\"#14151A\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"/>\n        <g opacity=\"{{eo}}\">\n          <ellipse cx=\"-13\" cy=\"5\" rx=\"5.5\" ry=\"{{eyeRy}}\" fill=\"#2F86E0\"/><ellipse cx=\"13\" cy=\"5\" rx=\"5.5\" ry=\"{{eyeRy}}\" fill=\"#2F86E0\"/>\n          <ellipse cx=\"-13\" cy=\"6\" rx=\"2.6\" ry=\"{{pupilRy}}\" fill=\"#0E1420\"/><ellipse cx=\"13\" cy=\"6\" rx=\"2.6\" ry=\"{{pupilRy}}\" fill=\"#0E1420\"/>\n          <circle cx=\"-15\" cy=\"2\" r=\"2.2\" fill=\"#fff\"/><circle cx=\"11\" cy=\"2\" r=\"2.2\" fill=\"#fff\"/><circle cx=\"-11\" cy=\"9\" r=\"1\" fill=\"#fff\"/><circle cx=\"15\" cy=\"9\" r=\"1\" fill=\"#fff\"/>\n          <path d=\"{{lash}}\" stroke=\"#14151A\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\"/>\n        <\/g>\n        <path d=\"{{arc}}\" stroke=\"#14151A\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n        <path d=\"{{mouth}}\" stroke=\"#14151A\" stroke-width=\"1.8\" fill=\"{{mfill}}\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n        <path d=\"M-19 12q3 7 0 10q-3-3 0-10z\" fill=\"#7DD3FC\" opacity=\"{{tear}}\"/>\n        <path d=\"M33 -6q5 8 0 12q-5-4 0-12z\" fill=\"#7DD3FC\" stroke=\"#14151A\" stroke-width=\"1\" opacity=\"{{sweat}}\"/>\n        <path d=\"M24 -48q3 3 0 6M30 -42q-3 3-6 0M30 -48q-3 3 0 6M24 -42q3-3 6 0\" stroke=\"#FF4D4D\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\" opacity=\"{{vein}}\"/>\n      <\/g>\n    ";
return { CATS, HABITS, QUOTES, THEMES, TOPS, BOTTOMS, SOCKS, SHOES, ACC, BUILDS, HEIGHTS, EXPR, MARKS, PAL, ACC_EXCL, RANKS, RANKC, RANKT, EMO, FACE, COMPANION_PRICE };
})();

/**
 * Knowledge base — part 1: hand-written core entries.
 *
 * Every entry is a real mapping from a question a customer might ask to an
 * answer. `q` holds the canonical phrasing plus aliases (English and Roman
 * Urdu); `match` holds extra keywords used by the scorer.
 *
 * `answer` is a string, or a function returning a string so it can read live
 * data (prices, links) rather than duplicating it.
 *
 * Nothing here may claim a price, deadline, guarantee or result that was not
 * supplied by Zunaira. Where the answer is unknown, entries route to WhatsApp.
 */

import {
  catalogue,
  catalogueById,
  offers,
  clients,
  profile,
  DETAILS_UNKNOWN,
  PRICE_UNKNOWN,
} from '../catalog.js';

const serviceLine = (id) => {
  const s = catalogueById[id];
  return `${s.name} — ${s.blurb}`;
};

export const coreEntries = [
  /* ── Greetings & identity ─────────────────────────────────────────────── */
  {
    id: 'greet-hi',
    cat: 'general',
    q: ['hi', 'hello', 'hey', 'salam', 'assalam o alaikum', 'assalamualaikum', 'aoa', 'helo', 'hii', 'start'],
    match: ['salam', 'hello', 'greeting'],
    answer: () =>
      "Hello and welcome! I'm the assistant for Zunaira Ali's creative studio. I can walk you through services, offers, client work, or help you prepare an enquiry for WhatsApp. What would you like to do?",
  },
  {
    id: 'greet-urd',
    cat: 'general',
    q: ['kya haal hai', 'kaise hain', 'kya chal raha hai', 'assalam o alaikum kya hal hai'],
    match: ['haal', 'hal'],
    answer: 'Main theek hoon, shukriya! Aap batayein — kis service ke baare mein jaanna chahte hain?',
  },
  {
    id: 'who-are-you',
    cat: 'general',
    q: [
      'who are you',
      'what are you',
      'are you a bot',
      'are you an ai',
      'are you real',
      'is this a real person',
      'who am i talking to',
      'kya tum bot ho',
      'aap kaun hain',
    ],
    match: ['bot', 'robot', 'ai', 'assistant', 'human'],
    answer:
      "I'm a rule-based assistant built into Zunaira's portfolio website — not an external AI model and not a real person. I work from a fixed set of written answers about her services. Anything I can't answer, I'll hand straight over to Zunaira on WhatsApp.",
  },
  {
    id: 'how-ai',
    cat: 'general',
    q: ['how does this chatbot work', 'is this chatgpt', 'which ai model do you use', 'what technology is this'],
    match: ['chatgpt', 'model', 'technology', 'gpt'],
    answer:
      "Honestly: there's no AI model behind this. I'm a keyword-matching assistant with a written knowledge base, running entirely in your browser. It costs nothing to run, needs no API key, and gives the same trusted answer every time — which is exactly what you want for a quotation enquiry.",
  },
  {
    id: 'who-is-zunaira',
    cat: 'profile',
    q: [
      'who is zunaira',
      'who is zunaira ali',
      'tell me about zunaira',
      'about zunaira',
      'zunaira kaun hai',
      'introduce yourself as zunaira',
      'what does zunaira do',
    ],
    match: ['zunaira', 'profile', 'about'],
    answer: () =>
      `${profile.name} is a social media content creator, graphic designer and video editor based in ${profile.location}. She creates social media posts, brand identities, menus, packaging, thumbnails, reels and edited videos — and also works in software development, supply chain management and data entry and analysis.`,
  },
  {
    id: 'where-based',
    cat: 'profile',
    q: [
      'where is zunaira based',
      'where are you located',
      'location',
      'which city',
      'kahan se hain',
      'are you in pakistan',
      'do you work internationally',
    ],
    match: ['location', 'city', 'based', 'pakistan', 'address'],
    answer:
      'Zunaira is based in Pakistan — Faisalabad and Sargodha are the cities mentioned on the portfolio. She works remotely, so distance is not a barrier to a project.',
  },
  {
    id: 'experience-years',
    cat: 'profile',
    q: [
      'how many years of experience',
      'kitne saal ka experience hai',
      'experience kitna hai',
      'how long have you been designing',
    ],
    match: ['experience', 'years'],
    answer: `A specific number of years has not been stated on the portfolio, so I won't guess. What is verifiable is the work itself — the Rozzey Cafe and Flames On projects are documented in the gallery. For a straight answer on experience, ${DETAILS_UNKNOWN.toLowerCase()}`,
  },
  {
    id: 'qualifications',
    cat: 'profile',
    q: ['what qualifications do you have', 'degree', 'education', 'where did you study'],
    match: ['degree', 'education', 'qualification', 'study'],
    answer: `No formal qualifications are listed on the portfolio — the work is presented on its own merit. I'd rather not invent a credential. For anything about background, contact Zunaira on WhatsApp.`,
  },

  /* ── Services overview ────────────────────────────────────────────────── */
  {
    id: 'services-list',
    cat: 'services',
    q: [
      'what services do you offer',
      'list all services',
      'what can you do',
      'kya services hain',
      'services',
      'what do you do',
      'tell me your services',
      'kaam kya karte ho',
    ],
    match: ['service', 'services', 'offer', 'list'],
    answer: () =>
      'Six main areas, plus a few related ones:\n\n' +
      catalogue
        .slice(0, 6)
        .map((s, i) => `${i + 1}. ${s.name}`)
        .join('\n') +
      '\n\nAlso available: data entry and analysis, and supply chain management. Tap a service below to see what is included.',
  },
  {
    id: 'service-social',
    cat: 'services',
    q: [
      'social media post design',
      'social media posts',
      'instagram post design',
      'facebook post design',
      'do you design social media posts',
      'social media post banate ho',
      'feed posts',
    ],
    match: ['social', 'post', 'instagram', 'facebook', 'feed'],
    answer: () => serviceLine('social-media'),
  },
  {
    id: 'service-smm',
    cat: 'services',
    q: [
      'social media marketing',
      'social media management',
      'do you manage social media',
      'social media handling',
      'smm',
      'social media marketing karte ho',
    ],
    match: ['marketing', 'management', 'handling', 'smm'],
    answer: () =>
      `${serviceLine('smm')} It has been delivered for Future Shine School, Lerrey and Rozzey Cafe.`,
  },
  {
    id: 'service-graphic',
    cat: 'services',
    q: [
      'graphic design',
      'graphic designing',
      'do you do graphic design',
      'graphic design services',
      'designing karte ho',
      'graphic designer',
    ],
    match: ['graphic', 'design'],
    answer: () => serviceLine('graphic'),
  },
  {
    id: 'service-logo',
    cat: 'services',
    q: [
      'logo design',
      'do you make logos',
      'logo banate ho',
      'brand identity',
      'branding',
      'brand identity design',
      'complete branding',
    ],
    match: ['logo', 'brand', 'identity', 'branding'],
    answer: () =>
      `${serviceLine('logo')} For reference, the Flames On identity board in the portfolio shows the full system — mark, palette, type and applications.`,
  },
  {
    id: 'service-video',
    cat: 'services',
    q: [
      'video editing',
      'do you edit videos',
      'video editor',
      'video editing services',
      'video banate ho',
      'edit my video',
    ],
    match: ['video', 'editing', 'editor'],
    answer: () => serviceLine('video'),
  },
  {
    id: 'service-reels',
    cat: 'services',
    q: [
      'reels editing',
      'reels banate ho',
      'instagram reels',
      'short videos',
      'youtube shorts',
      'do you make reels',
    ],
    match: ['reel', 'reels', 'shorts', 'short'],
    answer: () => serviceLine('reels'),
  },
  {
    id: 'service-thumbnails',
    cat: 'services',
    q: [
      'youtube thumbnails',
      'youtube thumbnails price',
      'youtube thumbnail price',
      'thumbnail design',
      'do you make thumbnails',
      'reels cover',
      'thumbnail banate ho',
      'channel art',
    ],
    match: ['thumbnail', 'cover', 'youtube'],
    answer: () => serviceLine('thumbnails'),
  },
  {
    id: 'service-software',
    cat: 'services',
    q: [
      'software development',
      'do you build software',
      'app development',
      'website development',
      'web development',
      'do you make websites',
      'software banate ho',
    ],
    match: ['software', 'website', 'web', 'app', 'development', 'developer'],
    answer: () =>
      `${serviceLine('software')} Confirmed engagements include software development for Future Shine School, Lerrey and Rozzey Cafe.`,
  },
  {
    id: 'service-data',
    cat: 'services',
    q: [
      'data entry',
      'data analysis',
      'data cleaning',
      'statistical analysis',
      'do you do data entry',
      'excel work',
      'data entry karte ho',
    ],
    match: ['data', 'entry', 'analysis', 'statistics', 'excel'],
    answer: () => serviceLine('data'),
  },
  {
    id: 'service-supply',
    cat: 'services',
    q: [
      'supply chain management',
      'supply chain',
      'do you do supply chain',
      'logistics',
      'inventory management',
    ],
    match: ['supply', 'chain', 'logistics', 'inventory'],
    answer: () => serviceLine('supply-chain'),
  },
  {
    id: 'service-print',
    cat: 'services',
    q: [
      'business cards',
      'flyers',
      'banners',
      'posters',
      'menu design',
      'print design',
      'do you design menus',
      'visiting card',
    ],
    match: ['card', 'flyer', 'banner', 'poster', 'menu', 'print', 'visiting'],
    answer: () => serviceLine('print'),
  },

  /* ── Portfolio & clients ──────────────────────────────────────────────── */
  {
    id: 'portfolio',
    cat: 'portfolio',
    q: [
      'show me your portfolio',
      'portfolio',
      'see your work',
      'previous work',
      'examples of your work',
      'kaam dikhao',
      'past projects',
      'samples',
    ],
    match: ['portfolio', 'work', 'sample', 'example', 'project'],
    answer:
      'The portfolio has 16 pieces of real artwork — menus, brand identity boards, packaging, business cards, signage and social graphics. Open the Portfolio section to browse them, or ask me about a specific client.',
  },
  {
    id: 'clients-list',
    cat: 'clients',
    q: [
      'which clients have you worked with',
      'who are your clients',
      'client list',
      'past clients',
      'kis kis ke saath kaam kiya',
      'which brands',
    ],
    match: ['client', 'customer', 'brand'],
    answer: () =>
      'Three confirmed engagements:\n\n' +
      clients.map((c) => `• ${c.name} — ${c.industry} (${c.scope.join(', ')})`).join('\n'),
  },
  {
    id: 'client-rozzey',
    cat: 'clients',
    q: [
      'rozzey cafe',
      'rozzey',
      'tell me about rozzey cafe project',
      'cafe project',
      'rozzey cafe ka kaam',
    ],
    match: ['rozzey', 'cafe'],
    answer: () =>
      `${clients.find((c) => c.slug === 'rozzey-cafe')?.summary} The gallery shows the full menu, a gourmet menu poster, the tri-fold menu, the flame mark and the branded takeout bag.`,
  },
  {
    id: 'client-flameson',
    cat: 'clients',
    q: [
      'flames on',
      'flameson',
      'flames on cafe',
      'tell me about flames on',
      'flames on project',
    ],
    match: ['flames', 'flameson'],
    answer: () =>
      'Flames On is a full identity build: the gold roundel mark, a four-colour palette, the display typeface, and then every application — menus, packaging, business cards, loyalty and feedback cards, acrylic and outdoor signage. The portfolio documents it as a brand system rather than a single logo.',
  },
  {
    id: 'client-school',
    cat: 'clients',
    q: [
      'future shine school',
      'future shine',
      'school project',
      'school ka kaam',
      'education project',
    ],
    match: ['school', 'future', 'shine', 'education'],
    answer: () =>
      `${clients.find((c) => c.slug === 'future-shine-school')?.summary} The engagement covered both social media marketing and software development.`,
  },
  {
    id: 'client-lerrey',
    cat: 'clients',
    q: ['lerrey', 'lerrey brand', 'tell me about lerrey', 'brand project'],
    match: ['lerrey'],
    answer: () => `${clients.find((c) => c.slug === 'lerrey')?.summary}`,
  },
  {
    id: 'project-flameson-identity',
    cat: 'portfolio',
    q: [
      'flames on logo',
      'flames on branding',
      'flames on packaging',
      'flames on menu',
      'gold logo project',
    ],
    match: ['flames', 'packaging', 'gold', 'roundel'],
    answer:
      'The Flames On set includes a gold roundel logo (flame resolving into a coffee cup), an identity board with palette and type, a full takeaway packaging range, business cards, loyalty and feedback cards, a category menu, a menu poster, an acrylic sign study and an outdoor signboard.',
  },
  {
    id: 'project-rozzey-menu',
    cat: 'portfolio',
    q: ['rozzey menu design', 'rozzey cafe menu', 'cafe menu design', 'menu design project'],
    match: ['rozzey', 'menu'],
    answer:
      'Three menu pieces were produced for Rozzey Cafe: a full three-column food menu, a vertical gourmet menu poster for counter and social use, and a tri-fold print menu where the cover becomes the brand panel when opened.',
  },

  /* ── Pricing ──────────────────────────────────────────────────────────── */
  {
    id: 'pricing',
    cat: 'pricing',
    q: [
      'how much do you charge',
      'price',
      'pricing',
      'rates',
      'kitne paise',
      'kitna charge karte ho',
      'cost',
      'what is your rate',
      'how much for a post',
      'how much for a social media post',
    ],
    match: ['price', 'pricing', 'rate', 'cost', 'charge', 'kitna', 'paise', 'fees'],
    answer: () =>
      `No fixed prices are published on the portfolio, so every service here says ${PRICE_UNKNOWN}. That is deliberate — quoting a number I haven't been given would mislead you. ${DETAILS_UNKNOWN} Should I open a WhatsApp message so you can get a real figure?`,
  },
  {
    id: 'pricing-offers',
    cat: 'pricing',
    q: [
      'how much are your packages',
      'package price',
      'offer price',
      'discount',
      'any discount',
      'koi discount hai',
      'deal price',
    ],
    match: ['package', 'discount', 'deal', 'offer', 'price'],
    answer: () =>
      `The offers listed here describe scope, not price — no discount or package rate has been supplied. Each one shows ${PRICE_UNKNOWN}. For an actual quotation based on your requirement, contact Zunaira on WhatsApp.`,
  },
  {
    id: 'pricing-quote',
    cat: 'pricing',
    q: [
      'can i get a quote',
      'request a quotation',
      'custom quote',
      'quotation chahiye',
      'send me a quote',
      'estimate',
    ],
    match: ['quote', 'quotation', 'estimate', 'custom'],
    answer:
      "Yes — I can collect your requirement here and prepare it as a WhatsApp message so Zunaira can quote accurately. Tap Start Enquiry below, or ask for a quote directly on WhatsApp.",
  },
  {
    id: 'pricing-negotiate',
    cat: 'pricing',
    q: ['can you negotiate', 'is the price negotiable', 'discount de do', 'kam kar do rate'],
    match: ['negotiate', 'bargain', 'flexible'],
    answer:
      'Pricing and any flexibility are Zunaira\u2019s call, not something I can decide or promise. Put the request in a WhatsApp message and she can answer directly.',
  },
  {
    id: 'pricing-payment',
    cat: 'pricing',
    q: [
      'how do i pay',
      'payment method',
      'do you accept bank transfer',
      'payment kaise kare',
      'advance payment',
      'easypaisa',
      'jazzcash',
    ],
    match: ['payment', 'pay', 'bank', 'advance', 'easypaisa', 'jazzcash'],
    answer:
      'Payment methods and any advance arrangement are agreed directly with Zunaira — none are published here, and I will not ask for card or bank details. Please confirm payment terms with her on WhatsApp before paying anything.',
  },

  /* ── Process, revisions, delivery ─────────────────────────────────────── */
  {
    id: 'revisions',
    cat: 'process',
    q: [
      'how many revisions',
      'do you offer revisions',
      'revision policy',
      'kitne revision milte hain',
      'can i request changes',
      'unlimited revisions',
    ],
    match: ['revision', 'changes', 'edit', 'modify'],
    answer:
      'A revision allowance per project has not been published, so I cannot quote a number. In practice revisions are agreed as part of the brief — confirm the allowance with Zunaira on WhatsApp before the project starts so both sides know where they stand.',
  },
  {
    id: 'turnaround',
    cat: 'process',
    q: [
      'how long does it take',
      'delivery time',
      'turnaround',
      'kitne din lagein ge',
      'when can you deliver',
      'how fast',
      'urgent delivery',
    ],
    match: ['long', 'time', 'days', 'delivery', 'turnaround', 'fast', 'urgent', 'deadline'],
    answer:
      'Delivery time depends on the scope, so no fixed turnaround is published. When you send an enquiry, include your deadline — I will put it in the WhatsApp message so Zunaira can confirm whether it is achievable.',
  },
  {
    id: 'process',
    cat: 'process',
    q: [
      'what is your process',
      'how does the work happen',
      'how do we start',
      'kaam kaise hota hai',
      'steps',
      'workflow',
    ],
    match: ['process', 'workflow', 'steps', 'start', 'begin'],
    answer:
      'Four stages: Understand the brief, plan the visual direction, create and refine, then deliver the agreed files. It sounds simple because it is — most of the quality comes from the first stage.',
  },
  {
    id: 'revisions-deliverables',
    cat: 'process',
    q: [
      'what files will i get',
      'do i get source files',
      'file formats',
      'will i get psd',
      'kya files milengi',
      'can i get editable files',
    ],
    match: ['files', 'format', 'psd', 'source', 'editable', 'ai file'],
    answer:
      'Deliverable formats are agreed per project and are not published here. If you need editable source files or a specific format (PSD, AI, PDF, MP4), state it in your enquiry so it is part of the agreement from the start.',
  },
  {
    id: 'communication',
    cat: 'process',
    q: [
      'how will we communicate',
      'can we call',
      'do you use whatsapp for updates',
      'how do i contact you during the project',
    ],
    match: ['communicate', 'communication', 'contact', 'call', 'updates'],
    answer:
      'WhatsApp is the main channel, with email for files and longer briefs. Once a project starts, progress and revisions are discussed there.',
  },

  /* ── Contact & hiring ─────────────────────────────────────────────────── */
  {
    id: 'contact',
    cat: 'contact',
    q: [
      'how can i contact zunaira',
      'contact details',
      'whatsapp number',
      'email address',
      'phone number',
      'rabta kaise kare',
      'how do i reach you',
    ],
    match: ['contact', 'whatsapp', 'email', 'phone', 'number', 'reach'],
    answer: () =>
      `WhatsApp: ${profile.phoneDisplay} — or the direct link, which is the fastest route.\nEmail: ${profile.email}\n\nWhatsApp is best for quick questions; email suits longer briefs and file sharing.`,
  },
  {
    id: 'hire',
    cat: 'contact',
    q: [
      'i want to hire you',
      'can i hire zunaira',
      'hire you',
      'how do i hire',
      'work with you',
      'aapko hire karna hai',
      'collaboration',
    ],
    match: ['hire', 'hiring', 'collaborate', 'collaboration', 'work with'],
    answer:
      'That is the easy part — send a short WhatsApp message with what the business does and what you need, and Zunaira will tell you what is realistic. I can prepare that message for you.',
  },
  {
    id: 'availability',
    cat: 'contact',
    q: [
      'are you available',
      'are you taking new projects',
      'can you take my project',
      'free ho',
      'are you busy',
      'do you have capacity',
    ],
    match: ['available', 'availability', 'free', 'capacity', 'taking'],
    answer:
      'The portfolio currently lists the studio as open for new creative projects, but that status can change. Send your requirement and Zunaira will confirm current availability.',
  },
  {
    id: 'international',
    cat: 'contact',
    q: [
      'do you work with international clients',
      'can you work from another country',
      'overseas client',
      'outside pakistan',
      'remote work',
    ],
    match: ['international', 'overseas', 'abroad', 'remote', 'country'],
    answer:
      'Yes — the work is delivered remotely, so location is not a limitation. WhatsApp works internationally using the same link provided in this chat.',
  },

  /* ── Orders & enquiry flow ────────────────────────────────────────────── */
  {
    id: 'order',
    cat: 'order',
    q: [
      'i want to place an order',
      'how do i order',
      'place an order',
      'start a project',
      'order karna hai',
      'book a service',
      'i need design work',
    ],
    match: ['order', 'place', 'book', 'start project'],
    answer:
      "Happy to help. I'll ask a few short questions about what you need, then prepare a clean brief you can send to Zunaira on WhatsApp. Nothing is submitted automatically — you press send yourself.",
  },
  {
    id: 'order-what-happens',
    cat: 'order',
    q: [
      'what happens after i send the order',
      'will the chatbot confirm my order',
      'is my order confirmed',
      'did you receive my order',
    ],
    match: ['after', 'confirmed', 'receive', 'submitted'],
    answer:
      'To be clear: this website cannot submit or confirm anything. When you finish the enquiry I only open WhatsApp with your details prefilled. The order becomes real when you press Send there and Zunaira replies to confirm it.',
  },
  {
    id: 'order-data',
    cat: 'privacy',
    q: [
      'is my data safe',
      'where is my information stored',
      'do you save my details',
      'privacy',
      'data ka kya hota hai',
    ],
    match: ['data', 'safe', 'privacy', 'save', 'store'],
    answer:
      'Everything you type stays in your own browser for this session — there is no database on this site to send it to. It only leaves your device when you choose to open WhatsApp, and then only as the message you can read and edit before sending. Please never share passwords, OTPs or card details in a chat.',
  },
  {
    id: 'order-cancel',
    cat: 'order',
    q: ['can i cancel my order', 'how do i cancel', 'cancel the enquiry', 'order cancel karna hai'],
    match: ['cancel'],
    answer:
      'If you have not sent the WhatsApp message yet, simply close the chat — nothing was transmitted. If you have already messaged, contact Zunaira directly on WhatsApp to cancel or change the request.',
  },
  {
    id: 'order-edit',
    cat: 'order',
    q: ['can i change my answers', 'how do i edit my order', 'go back and change', 'edit my details'],
    match: ['edit', 'change', 'back'],
    answer:
      'Yes. In the enquiry form you can step backwards at any point with the Back button, and every answer stays editable until you open WhatsApp.',
  },

  /* ── Unsupported / handover ───────────────────────────────────────────── */
  {
    id: 'unsupported-refund',
    cat: 'unsupported',
    q: ['do you give refunds', 'refund policy', 'money back', 'refund milega'],
    match: ['refund', 'money back'],
    answer: `No refund policy is published here, and I will not invent one. ${DETAILS_UNKNOWN}`,
  },
  {
    id: 'unsupported-guarantee',
    cat: 'unsupported',
    q: [
      'do you guarantee sales',
      'will my sales increase',
      'guaranteed results',
      'can you get me followers',
      'growth guarantee',
    ],
    match: ['guarantee', 'guaranteed', 'results', 'followers', 'sales', 'increase'],
    answer:
      'No one can honestly guarantee sales, reach or follower growth — those depend on the market, the offer and the audience. Zunaira designs the content; she does not promise a business outcome. Any specific commitment should come from her directly.',
  },
  {
    id: 'unsupported-legal',
    cat: 'unsupported',
    q: ['can you do my taxes', 'legal advice', 'write my thesis', 'do my assignment'],
    match: ['tax', 'legal', 'thesis', 'assignment', 'law'],
    answer: `That is outside what Zunaira offers — the listed services are design, social media, video, software, data and supply chain work. For anything adjacent, ask on WhatsApp and she can tell you directly whether it is something she takes on.`,
  },
  {
    id: 'unsupported-other',
    cat: 'unsupported',
    q: ['something else', 'other services', 'can you do something not listed'],
    match: ['other', 'else', 'custom'],
    answer: `Possibly — the safest route is to describe it on WhatsApp. If it is not something Zunaira handles, she will say so plainly rather than take on work she cannot do well.`,
  },

  /* ── Offers ───────────────────────────────────────────────────────────── */
  {
    id: 'offers-list',
    cat: 'offers',
    q: [
      'what offers do you have',
      'show offers',
      'any packages',
      'packages available',
      'offer list',
      'koi package hai',
    ],
    match: ['offer', 'package', 'bundle'],
    answer: () =>
      'Six offers, each describing scope rather than a price:\n\n' +
      offers.map((o) => `• ${o.title}`).join('\n') +
      `\n\nEvery one is ${PRICE_UNKNOWN} until Zunaira quotes for your specific requirement.`,
  },
];

/* Per-offer detail entries, generated so ids and copy stay in sync. */
export const offerEntries = offers.map((offer) => ({
  id: `offer-${offer.id}`,
  cat: 'offers',
  q: [offer.title.toLowerCase(), `${offer.title.toLowerCase()} offer`, `${offer.title.toLowerCase()} package`],
  match: [offer.id, ...offer.title.toLowerCase().split(' ')],
  answer: () =>
    `**${offer.title}**\n${offer.summary}\n\nIncludes:\n${offer.includes
      .map((i) => `• ${i}`)
      .join('\n')}\n\nPrice: ${PRICE_UNKNOWN}`,
}));

/* Per-service detail entries: deliverables, suitability and price stance. */
export const serviceEntries = catalogue.map((service) => ({
  id: `detail-${service.id}`,
  cat: 'services',
  q: [
    `${service.name} details`,
    `what is included in ${service.name}`,
    `${service.name} deliverables`,
    `tell me about ${service.name}`,
    `${service.name} scope`,
  ],
  match: [service.id, ...service.name.toLowerCase().split(/\s+/)],
  answer: () =>
    `**${service.name}**\n${service.blurb}\n\nWhat you get:\n${service.deliverables
      .map((d) => `• ${d}`)
      .join('\n')}\n\nSuited to: ${service.suitedTo}\nExample: ${service.examples}\nPrice: ${PRICE_UNKNOWN}`,
}));

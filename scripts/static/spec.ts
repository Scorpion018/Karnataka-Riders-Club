/**
 * Layout of the Google Sheet that powers the static website.
 * The template generator and the site builder both read this file, so the
 * sheet and the build can never disagree about tab or column names.
 */

export type ColumnType =
  | 'text'
  | 'long'
  | 'bool'
  | 'number'
  | 'int'
  | 'date'
  | 'image'
  | 'images'
  | 'videos'
  | 'links'
  | 'rich'
  | 'enum'
  | 'album';

export interface Column {
  header: string;
  key: string;
  type: ColumnType;
  note: string;
  /** Extra header spellings accepted, e.g. Google Form question titles. */
  aliases?: string[];
  /** Allowed values for enum columns: sheet label -> stored value. */
  values?: Record<string, string>;
  required?: boolean;
}

export type CollectionName =
  | 'members'
  | 'rides'
  | 'photos'
  | 'albums'
  | 'products'
  | 'achievements'
  | 'leadership'
  | 'collaborations'
  | 'accessories'
  | 'social-partners';

export type DocName = 'settings' | 'homepage' | 'community' | 'rules';

export interface CollectionTab {
  kind: 'collection';
  tab: string;
  description: string;
  collection: CollectionName;
  /** Data file written for the collection (matches server/src/store/resources.ts). */
  file: string;
  columns: Column[];
  /** Columns combined to build a stable id when the ID column is blank. */
  idFrom: string[];
  /** Field that receives an auto-generated unique slug. */
  slugFrom?: string;
}

export interface ListTab {
  kind: 'list';
  tab: string;
  description: string;
  doc: DocName;
  path: string;
  columns: Column[];
}

export interface KeyValueEntry {
  path: string;
  type: 'text' | 'long' | 'bool' | 'number' | 'int' | 'image' | 'rich' | 'enum';
  note: string;
  values?: Record<string, string>;
}

export interface KeyValueTab {
  kind: 'kv';
  tab: string;
  description: string;
  doc: DocName;
  entries: KeyValueEntry[];
}

export type TabSpec = CollectionTab | ListTab | KeyValueTab;

export const DOC_FILES: Record<DocName, string> = {
  settings: 'settings',
  homepage: 'homepage',
  community: 'community',
  rules: 'rules',
};

/* ------------------------------ Helpers ------------------------------ */

const col = (header: string, key: string, type: ColumnType, note: string, extra: Partial<Column> = {}): Column => ({
  header,
  key,
  type,
  note,
  ...extra,
});

const YES_NO = 'Yes or No.';
const published = col('Published', 'published', 'bool', `${YES_NO} Blank = Yes. Set to No to hide the row from the website.`, {
  aliases: ['Show on website', 'Visible'],
});
const order = col('Order', 'order', 'number', 'Optional. Lower numbers appear first. Blank = the row position in this tab.');
const idCol = col('ID', 'id', 'text', 'Optional. Leave blank; only fill it if you need a fixed id.');
const enabled = col('Show', 'enabled', 'bool', `${YES_NO} Blank = Yes.`, { aliases: ['Enabled', 'Visible'] });

const IMAGE_NOTE = 'Google Drive link (form uploads work), an https:// image link, or a /uploads/... path.';
const IMAGES_NOTE = 'One or more images separated by commas or new lines. Same formats as single images.';
const RICH_NOTE =
  'Plain text. Blank line = new paragraph, "## " = heading, "- " = bullet, **bold**, *italic*, [link text](https://...).';

export const rideStatusValues = {
  upcoming: 'upcoming',
  ongoing: 'ongoing',
  completed: 'completed',
  cancelled: 'cancelled',
  canceled: 'cancelled',
  done: 'completed',
};

export const productStatusValues = {
  available: 'available',
  'in stock': 'available',
  'out of stock': 'out_of_stock',
  'sold out': 'out_of_stock',
  'coming soon': 'coming_soon',
};

const mediaPartnerColumns = (what: string, contactColumns: Column[] = []): Column[] => [
  col('Name', 'name', 'text', `${what} name.`, { required: true }),
  col('Logo', 'logo', 'image', IMAGE_NOTE),
  col('Title', 'title', 'text', 'Card heading.'),
  col('Subtitle', 'subtitle', 'text', 'Short line under the heading.'),
  col('Description', 'description', 'long', 'Card text.'),
  col('Media Type', 'mediaType', 'enum', 'image or youtube.', { values: { image: 'image', youtube: 'youtube', video: 'youtube' } }),
  col('Image', 'image', 'image', IMAGE_NOTE),
  col('YouTube Link', 'youtubeUrl', 'text', 'Used when Media Type is youtube.'),
  col('Link', 'url', 'text', 'Button link (https://...).'),
  col('Button Label', 'ctaLabel', 'text', 'e.g. Visit website.'),
  ...contactColumns,
  published,
  order,
  idCol,
];

/* ----------------------------- Collections ----------------------------- */

export const TABS: TabSpec[] = [
  {
    kind: 'collection',
    tab: 'Members',
    description: 'Members directory (/members). Phone numbers stay private unless "Show Phone" is Yes.',
    collection: 'members',
    file: 'members',
    idFrom: ['name', 'memberId'],
    columns: [
      col('Name', 'name', 'text', 'Full name.', { required: true, aliases: ['Full Name', 'Your Name', 'Member Name'] }),
      col('Member ID', 'memberId', 'text', 'e.g. KRC-042.'),
      col('Designation', 'designation', 'text', 'e.g. Road Captain.'),
      col('Short Intro', 'intro', 'text', 'One line shown on the card.', { aliases: ['Intro', 'Tagline'] }),
      col('About', 'about', 'long', 'Longer bio shown in the profile popup.', { aliases: ['Bio', 'About You', 'About Me'] }),
      col('Photo', 'photo', 'image', IMAGE_NOTE, { aliases: ['Profile Photo', 'Your Photo', 'Picture'] }),
      col('Motorcycle', 'motorcycle', 'text', 'e.g. Royal Enfield Himalayan.', { aliases: ['Bike', 'Motorcycle Model', 'Your Motorcycle'] }),
      col('City', 'city', 'text', 'Home city.'),
      col('Instagram', 'instagram', 'text', 'Handle or profile link.', { aliases: ['Instagram Handle', 'Instagram ID'] }),
      col('Phone', 'phone', 'text', 'Private unless Show Phone = Yes.', { aliases: ['Phone Number', 'Mobile', 'Mobile Number', 'Contact Number'] }),
      col('More Details', 'details', 'long', 'Extra details for the profile popup.', { aliases: ['Details'] }),
      col('Date of Joining', 'dateJoined', 'date', 'Date the member joined (YYYY-MM-DD or DD/MM/YYYY).'),
      col('Birthday', 'birthday', 'date', 'Date of birth; the year is never shown publicly (YYYY-MM-DD or DD/MM/YYYY).'),
      col('Featured', 'featured', 'bool', `${YES_NO} Featured members are highlighted.`),
      col('Show Phone', 'showPhone', 'bool', `${YES_NO} Blank = No (private).`),
      col('Show Instagram', 'showInstagram', 'bool', `${YES_NO} Blank = Yes.`),
      col('Show City', 'showCity', 'bool', `${YES_NO} Blank = Yes.`),
      col('Show Motorcycle', 'showMotorcycle', 'bool', `${YES_NO} Blank = Yes.`),
      col('Show Details', 'showDetails', 'bool', `${YES_NO} Blank = Yes.`),
      published,
      order,
      idCol,
    ],
  },
  {
    kind: 'collection',
    tab: 'Leadership',
    description: 'Homepage "The people behind the ride" section.',
    collection: 'leadership',
    file: 'leadership',
    idFrom: ['name', 'role'],
    columns: [
      col('Name', 'name', 'text', 'Full name.', { required: true }),
      col('Role', 'role', 'text', 'e.g. Founder, President.', { required: true }),
      col('Description', 'description', 'text', 'One or two lines.'),
      col('Photo', 'photo', 'image', IMAGE_NOTE),
      col('Instagram', 'instagram', 'text', 'Handle or profile link.'),
      col('Phone', 'phone', 'text', 'Shown as a call button.'),
      published,
      order,
      idCol,
    ],
  },
  {
    kind: 'collection',
    tab: 'Rides',
    description: 'Rides & journeys (/rides). Each ride gets its own page unless it has an External Link.',
    collection: 'rides',
    file: 'rides',
    idFrom: ['title', 'date'],
    slugFrom: 'title',
    columns: [
      col('Title', 'title', 'text', 'Ride name.', { required: true, aliases: ['Ride Name', 'Ride Title'] }),
      col('Slug', 'slug', 'text', 'Optional page address, e.g. nandi-hills-2026. Blank = made from the title.'),
      col('Banner Image', 'banner', 'image', IMAGE_NOTE, { aliases: ['Banner', 'Cover Image', 'Image'] }),
      col('Date', 'date', 'date', 'Start date (YYYY-MM-DD or DD/MM/YYYY).', { required: true, aliases: ['Ride Date', 'Start Date'] }),
      col('End Date', 'endDate', 'date', 'Optional, for multi-day rides.'),
      col('Location', 'location', 'text', 'Region or route name.'),
      col('Start Point', 'startPoint', 'text', 'Meeting point.'),
      col('Destination', 'destination', 'text', 'Where the ride ends.'),
      col('Distance (km)', 'distanceKm', 'number', 'Number only.', { aliases: ['Distance', 'Distance Km', 'KM'] }),
      col('Short Description', 'description', 'long', 'Shown on the ride card.', { aliases: ['Description', 'Summary'] }),
      col('Full Story', 'content', 'rich', RICH_NOTE, { aliases: ['Content', 'Ride Story', 'Details'] }),
      col('Status', 'status', 'enum', 'upcoming, ongoing, completed or cancelled.', { values: rideStatusValues }),
      col('External Link', 'externalUrl', 'text', 'Optional. If set, the ride card links here instead of a ride page.'),
      col('Featured', 'featured', 'bool', `${YES_NO} Featured rides are highlighted.`),
      published,
      order,
      idCol,
    ],
  },
  {
    kind: 'collection',
    tab: 'Albums',
    description: 'Photo albums used to group the Photos tab.',
    collection: 'albums',
    file: 'albums',
    idFrom: ['name'],
    slugFrom: 'name',
    columns: [
      col('Album Name', 'name', 'text', 'Must match the Album column in the Photos tab.', { required: true, aliases: ['Name', 'Album'] }),
      col('Slug', 'slug', 'text', 'Optional. Blank = made from the name.'),
      col('Description', 'description', 'text', 'Short description.'),
      col('Cover Image', 'cover', 'image', IMAGE_NOTE, { aliases: ['Cover'] }),
      published,
      order,
      idCol,
    ],
  },
  {
    kind: 'collection',
    tab: 'Photos',
    description: 'Gallery photos (/photos and the homepage gallery). One row can hold several images; each becomes its own photo.',
    collection: 'photos',
    file: 'gallery',
    idFrom: ['src'],
    columns: [
      col('Photo', 'src', 'images', IMAGES_NOTE, { required: true, aliases: ['Image', 'Photos', 'Images', 'Upload Photos', 'Upload Photo'] }),
      col('Caption', 'caption', 'text', 'Short title.', { aliases: ['Title'] }),
      col('Description', 'description', 'long', 'Optional longer text.'),
      col('Album', 'albumId', 'album', 'Album name from the Albums tab. New names create a new album automatically.', { aliases: ['Album Name'] }),
      col('Featured', 'featured', 'bool', `${YES_NO} Featured photos are shown on the homepage first.`),
      col('Downloadable', 'downloadable', 'bool', `${YES_NO} Blank = Yes.`),
      published,
      order,
      idCol,
    ],
  },
  {
    kind: 'collection',
    tab: 'Products',
    description: 'Goodies / merchandise (/goodies). The button links to your external store.',
    collection: 'products',
    file: 'products',
    idFrom: ['name'],
    columns: [
      col('Product Name', 'name', 'text', 'Product name.', { required: true, aliases: ['Name', 'Product'] }),
      col('Subtitle', 'subtitle', 'text', 'Short line under the name.'),
      col('Description', 'description', 'long', 'Product details.'),
      col('Price', 'price', 'number', 'Number only, e.g. 1499.'),
      col('Image', 'image', 'image', IMAGE_NOTE, { aliases: ['Product Image', 'Photo'] }),
      col('Status', 'status', 'enum', 'Available, Out of stock or Coming soon.', { values: productStatusValues }),
      col('Category', 'category', 'text', 'e.g. Apparel.'),
      col('Buy Link', 'url', 'text', 'Link to the store page (https://...).', { aliases: ['Link', 'Store Link', 'URL'] }),
      col('Button Label', 'ctaLabel', 'text', 'e.g. Buy now.'),
      published,
      order,
      idCol,
    ],
  },
  {
    kind: 'collection',
    tab: 'Achievements',
    description: 'Achievements & stories (/achievements). Each one gets its own page.',
    collection: 'achievements',
    file: 'achievements',
    idFrom: ['title', 'date'],
    slugFrom: 'title',
    columns: [
      col('Title', 'title', 'text', 'Headline.', { required: true }),
      col('Slug', 'slug', 'text', 'Optional page address. Blank = made from the title.'),
      col('Subtitle', 'subtitle', 'text', 'Short line under the title.'),
      col('Date', 'date', 'date', 'YYYY-MM-DD or DD/MM/YYYY.'),
      col('Cover Image', 'cover', 'image', IMAGE_NOTE, { aliases: ['Cover', 'Image'] }),
      col('Summary', 'excerpt', 'long', 'Shown on the card.', { aliases: ['Excerpt'] }),
      col('Full Story', 'content', 'rich', RICH_NOTE, { aliases: ['Content', 'Story'] }),
      col('Photos', 'photos', 'images', IMAGES_NOTE, { aliases: ['Gallery'] }),
      col('YouTube Videos', 'videos', 'videos', 'YouTube links (normal, youtu.be or Shorts), separated by commas or new lines.', {
        aliases: ['Videos', 'YouTube Links'],
      }),
      col('Links', 'links', 'links', 'One per line: Label | https://link', { aliases: ['Related Links'] }),
      col('Featured', 'featured', 'bool', `${YES_NO}`),
      published,
      order,
      idCol,
    ],
  },
  {
    kind: 'collection',
    tab: 'Brand Collaborations',
    description: 'Homepage "Brand collaborations" carousel.',
    collection: 'collaborations',
    file: 'collaborations',
    idFrom: ['name'],
    columns: mediaPartnerColumns('Brand'),
  },
  {
    kind: 'collection',
    tab: 'Accessories Partners',
    description: 'Homepage "Accessories partners" section.',
    collection: 'accessories',
    file: 'partners',
    idFrom: ['name'],
    columns: mediaPartnerColumns('Partner', [
      col('Phone', 'phone', 'text', 'Phone number shown as a call link.'),
      col('Instagram', 'instagram', 'text', 'Instagram handle or profile link.'),
      col('Location', 'location', 'text', 'Partner address shown on the card.'),
      col('Location Link', 'locationUrl', 'text', 'Google Maps or other map link.'),
    ]),
  },
  {
    kind: 'collection',
    tab: 'Social Partners',
    description: 'Social media partners page (/partners). Phone numbers stay private unless "Show Phone" is Yes.',
    collection: 'social-partners',
    file: 'social-partners',
    idFrom: ['name'],
    columns: [
      col('Name', 'name', 'text', 'Name or channel name.', { required: true }),
      col('Partner Type', 'partnerType', 'text', 'e.g. YouTuber, Photographer.'),
      col('Designation', 'designation', 'text', 'Optional title.'),
      col('Short Intro', 'intro', 'text', 'One line shown on the card.', { aliases: ['Intro'] }),
      col('About', 'about', 'long', 'Longer bio for the popup.'),
      col('Photo', 'photo', 'image', IMAGE_NOTE),
      col('Instagram', 'instagram', 'text', 'Handle or profile link.'),
      col('Phone', 'phone', 'text', 'Private unless Show Phone = Yes.'),
      col('YouTube Channel', 'youtube', 'text', 'https:// link.', { aliases: ['YouTube'] }),
      col('Website', 'website', 'text', 'https:// link.'),
      col('More Details', 'details', 'long', 'Extra details.', { aliases: ['Details'] }),
      col('Featured', 'featured', 'bool', YES_NO),
      col('Show Phone', 'showPhone', 'bool', `${YES_NO} Blank = No (private).`),
      col('Show Instagram', 'showInstagram', 'bool', `${YES_NO} Blank = Yes.`),
      col('Show Details', 'showDetails', 'bool', `${YES_NO} Blank = Yes.`),
      published,
      order,
      idCol,
    ],
  },

  /* ---------------------------- Homepage lists ---------------------------- */

  {
    kind: 'list',
    tab: 'Hero Slides',
    description: 'Big homepage slideshow at the top. Rows appear in this order.',
    doc: 'homepage',
    path: 'hero.slides',
    columns: [
      col('Image', 'image', 'image', IMAGE_NOTE),
      col('Title', 'title', 'text', 'Large headline.'),
      col('Subtitle', 'subtitle', 'text', 'Small line above the headline.'),
      col('Description', 'description', 'long', 'Paragraph under the headline.'),
      col('Button Text', 'ctaText', 'text', 'e.g. Explore rides.'),
      col('Button Link', 'ctaUrl', 'text', 'Site path like /rides or an https:// link.'),
      enabled,
    ],
  },
  {
    kind: 'list',
    tab: 'Banners',
    description: 'Homepage promotional banners (up to 6).',
    doc: 'homepage',
    path: 'banners',
    columns: [
      col('Image', 'image', 'image', IMAGE_NOTE),
      col('Title', 'title', 'text', 'Headline.'),
      col('Subtitle', 'subtitle', 'text', 'Small line above the headline.'),
      col('Description', 'description', 'long', 'Paragraph.'),
      col('Button Text', 'buttonText', 'text', 'Button label.'),
      col('Button Link', 'buttonUrl', 'text', 'Site path or https:// link.'),
      enabled,
    ],
  },
  {
    kind: 'list',
    tab: 'Contact Cards',
    description: 'Homepage "Stay connected" cards.',
    doc: 'homepage',
    path: 'contact.cards',
    columns: [
      col('Type', 'type', 'enum', 'whatsapp, youtube, instagram, facebook, phone or custom.', {
        values: { whatsapp: 'whatsapp', youtube: 'youtube', instagram: 'instagram', facebook: 'facebook', phone: 'phone', custom: 'custom' },
      }),
      col('Title', 'title', 'text', 'Card title.'),
      col('Description', 'description', 'text', 'Card text.'),
      col('Link or Phone', 'url', 'text', 'https:// link or a phone number. For Facebook cards, leave blank to use Settings > social.facebook.'),
      col('Image', 'image', 'image', IMAGE_NOTE),
      col('Size', 'size', 'enum', 'large, wide, tall or small.', {
        values: { large: 'large', wide: 'wide', tall: 'tall', small: 'small' },
      }),
      enabled,
    ],
  },
  {
    kind: 'list',
    tab: 'Top 10 Active Members',
    description: 'Select existing members for the homepage. Add their Member IDs in display order; only the first 10 published members are shown.',
    doc: 'homepage',
    path: 'activeMembers.entries',
    columns: [
      col('Member ID', 'memberId', 'text', 'Must match the Member ID in the Members tab.', { required: true }),
      enabled,
    ],
  },
  {
    kind: 'list',
    tab: 'Why Ride Benefits',
    description: 'Benefit cards in the homepage "Why ride with us?" section.',
    doc: 'homepage',
    path: 'why.benefits',
    columns: [col('Title', 'title', 'text', 'Benefit title.'), col('Description', 'description', 'text', 'Benefit text.')],
  },
  {
    kind: 'list',
    tab: 'Join Benefits',
    description: 'Benefit cards on the Join page (/join).',
    doc: 'community',
    path: 'benefits',
    columns: [col('Title', 'title', 'text', 'Benefit title.'), col('Description', 'description', 'text', 'Benefit text.')],
  },
  {
    kind: 'list',
    tab: 'Rules Sections',
    description: 'Rules & regulations sections (homepage rules section).',
    doc: 'rules',
    path: 'sections',
    columns: [col('Title', 'title', 'text', 'Section title.'), col('Content', 'content', 'rich', RICH_NOTE), enabled],
  },
  {
    kind: 'list',
    tab: 'Navigation',
    description: 'Main menu links, in order.',
    doc: 'settings',
    path: 'nav',
    columns: [
      col('Label', 'label', 'text', 'Menu text.'),
      col('Link', 'path', 'text', 'Site path like /rides or an https:// link.'),
      col('Show', 'visible', 'bool', `${YES_NO} Blank = Yes.`),
    ],
  },

  /* ----------------------------- Key / value ----------------------------- */

  {
    kind: 'kv',
    tab: 'Settings',
    description: 'Site-wide settings. Only edit the Value column.',
    doc: 'settings',
    entries: [
      { path: 'siteName', type: 'text', note: 'Club name.' },
      { path: 'shortName', type: 'text', note: 'Short name, e.g. KRC.' },
      { path: 'tagline', type: 'text', note: 'Tagline under the logo.' },
      { path: 'description', type: 'long', note: 'Short description of the club.' },
      { path: 'logo', type: 'image', note: IMAGE_NOTE },
      { path: 'foundingYear', type: 'int', note: 'Year the club started.' },
      { path: 'contact.phone', type: 'text', note: 'Public contact phone.' },
      { path: 'contact.email', type: 'text', note: 'Public contact email.' },
      { path: 'contact.whatsapp', type: 'text', note: 'WhatsApp link (https://wa.me/... or group invite).' },
      { path: 'contact.address', type: 'long', note: 'Address or area.' },
      { path: 'social.instagram', type: 'text', note: 'Instagram link.' },
      { path: 'social.youtube', type: 'text', note: 'YouTube channel link.' },
      { path: 'social.whatsapp', type: 'text', note: 'WhatsApp link.' },
      { path: 'social.facebook', type: 'text', note: 'Facebook link.' },
      { path: 'clubCard.title', type: 'text', note: 'Title of the club card in the header.' },
      { path: 'clubCard.text', type: 'long', note: 'Text of the club card.' },
      { path: 'clubCard.image', type: 'image', note: IMAGE_NOTE },
      { path: 'clubCard.sinceLabel', type: 'text', note: 'Text before the founding year in the header club card.' },
      { path: 'clubCard.yearsText', type: 'text', note: 'Years-riding label. Use {years} where the calculated year count should appear.' },
      { path: 'clubCard.joinLabel', type: 'text', note: 'Join button label in the header club card.' },
      { path: 'clubCard.joinUrl', type: 'text', note: 'Join button path (such as /join) or https:// link.' },
      { path: 'pageImages.rides', type: 'image', note: 'Header image of the Rides page.' },
      { path: 'pageImages.members', type: 'image', note: 'Header image of the Members page.' },
      { path: 'pageImages.photos', type: 'image', note: 'Header image of the Photos page.' },
      { path: 'pageImages.achievements', type: 'image', note: 'Header image of the Achievements page.' },
      { path: 'pageImages.goodies', type: 'image', note: 'Header image of the Goodies page.' },
      { path: 'pageImages.partners', type: 'image', note: 'Header image of the Partners page.' },
      { path: 'pageImages.legal', type: 'image', note: 'Header image of the Privacy and Terms pages.' },
      { path: 'footer.about', type: 'long', note: 'Footer about text.' },
      { path: 'footer.copyright', type: 'text', note: 'Copyright line.' },
      { path: 'footer.privacyHtml', type: 'rich', note: `Privacy policy page. ${RICH_NOTE}` },
      { path: 'footer.termsHtml', type: 'rich', note: `Terms & conditions page. ${RICH_NOTE}` },
      { path: 'seo.title', type: 'text', note: 'Browser tab / Google title.' },
      { path: 'seo.description', type: 'long', note: 'Google search description.' },
      { path: 'seo.ogImage', type: 'image', note: 'Image shown when the site is shared on WhatsApp etc.' },
      { path: 'galleryDownloads', type: 'bool', note: 'Yes lets visitors download gallery photos.' },
    ],
  },
  {
    kind: 'kv',
    tab: 'Homepage',
    description: 'Homepage section switches and headings. Only edit the Value column.',
    doc: 'homepage',
    entries: [
      { path: 'hero.autoplayMs', type: 'int', note: 'Slideshow speed in milliseconds (2000-30000).' },
      { path: 'leadership.enabled', type: 'bool', note: 'Show the leadership section.' },
      { path: 'leadership.heading', type: 'text', note: 'Heading.' },
      { path: 'leadership.subtitle', type: 'long', note: 'Subtitle.' },
      { path: 'birthdays.enabled', type: 'bool', note: 'Show members whose birthdays fall in the current month.' },
      { path: 'birthdays.heading', type: 'text', note: 'Heading for this month’s birthdays.' },
      { path: 'birthdays.subtitle', type: 'long', note: 'Subtitle for this month’s birthdays.' },
      { path: 'activeMembers.enabled', type: 'bool', note: 'Show the selected members from the Top 10 Active Members tab.' },
      { path: 'activeMembers.heading', type: 'text', note: 'Heading for active members.' },
      { path: 'activeMembers.subtitle', type: 'long', note: 'Subtitle for active members.' },
      { path: 'contact.enabled', type: 'bool', note: 'Show the "Stay connected" section.' },
      { path: 'contact.eyebrow', type: 'text', note: 'Small label above the contact section heading.' },
      { path: 'contact.heading', type: 'text', note: 'Heading.' },
      { path: 'contact.subtitle', type: 'long', note: 'Subtitle.' },
      { path: 'why.enabled', type: 'bool', note: 'Show the "Why ride with us?" section.' },
      { path: 'why.heading', type: 'text', note: 'Heading.' },
      { path: 'why.intro', type: 'text', note: 'Intro line.' },
      { path: 'why.description', type: 'long', note: 'Paragraph.' },
      { path: 'why.image', type: 'image', note: IMAGE_NOTE },
      { path: 'why.ctaText', type: 'text', note: 'Button text.' },
      { path: 'why.ctaUrl', type: 'text', note: 'Button link.' },
      { path: 'stats.enabled', type: 'bool', note: 'Show the numbers section.' },
      { path: 'stats.heading', type: 'text', note: 'Heading.' },
      { path: 'stats.subtitle', type: 'long', note: 'Subtitle.' },
      { path: 'stats.isDemo', type: 'bool', note: 'Yes marks the numbers as sample values.' },
      { path: 'stats.riders.label', type: 'text', note: 'Label of the riders number.' },
      { path: 'stats.riders.mode', type: 'enum', note: 'auto = count members, manual = use the value below.', values: { auto: 'auto', manual: 'manual' } },
      { path: 'stats.riders.value', type: 'int', note: 'Used when mode is manual.' },
      { path: 'stats.riders.suffix', type: 'text', note: 'e.g. +' },
      { path: 'stats.rides.label', type: 'text', note: 'Label of the rides number.' },
      { path: 'stats.rides.mode', type: 'enum', note: 'auto = count rides, manual = use the value below.', values: { auto: 'auto', manual: 'manual' } },
      { path: 'stats.rides.value', type: 'int', note: 'Used when mode is manual.' },
      { path: 'stats.rides.suffix', type: 'text', note: 'e.g. +' },
      { path: 'stats.years.label', type: 'text', note: 'Label of the years number.' },
      { path: 'stats.years.mode', type: 'enum', note: 'auto = years since the founding year, manual = use the value below.', values: { auto: 'auto', manual: 'manual' } },
      { path: 'stats.years.value', type: 'number', note: 'Used when mode is manual; decimals are allowed.' },
      { path: 'stats.years.suffix', type: 'text', note: 'e.g. +' },
      { path: 'gallery.enabled', type: 'bool', note: 'Show the homepage gallery.' },
      { path: 'gallery.heading', type: 'text', note: 'Heading.' },
      { path: 'gallery.subtitle', type: 'long', note: 'Subtitle.' },
      { path: 'gallery.continuous', type: 'bool', note: 'Yes = continuously scrolling carousel.' },
      { path: 'gallery.limit', type: 'int', note: 'How many photos to show (3-60).' },
      { path: 'youtube.enabled', type: 'bool', note: 'Show the YouTube section.' },
      { path: 'youtube.heading', type: 'text', note: 'Heading.' },
      { path: 'youtube.url', type: 'text', note: 'YouTube video link.' },
      { path: 'youtube.title', type: 'text', note: 'Video title.' },
      { path: 'youtube.subtitle', type: 'text', note: 'Video subtitle.' },
      { path: 'youtube.description', type: 'long', note: 'Paragraph next to the video.' },
      { path: 'collaborations.enabled', type: 'bool', note: 'Show brand collaborations.' },
      { path: 'collaborations.heading', type: 'text', note: 'Heading.' },
      { path: 'collaborations.subtitle', type: 'long', note: 'Subtitle.' },
      { path: 'accessories.enabled', type: 'bool', note: 'Show accessories partners.' },
      { path: 'accessories.heading', type: 'text', note: 'Heading.' },
      { path: 'accessories.subtitle', type: 'long', note: 'Subtitle.' },
      { path: 'rules.enabled', type: 'bool', note: 'Show the rules section.' },
    ],
  },
  {
    kind: 'kv',
    tab: 'Join Page',
    description: 'Join community page (/join). Only edit the Value column.',
    doc: 'community',
    entries: [
      { path: 'title', type: 'text', note: 'Small title.' },
      { path: 'heading', type: 'text', note: 'Main heading.' },
      { path: 'subtitle', type: 'long', note: 'Subtitle.' },
      { path: 'intro', type: 'long', note: 'Intro paragraph.' },
      { path: 'description', type: 'rich', note: RICH_NOTE },
      { path: 'banner', type: 'image', note: IMAGE_NOTE },
      { path: 'bannerTitle', type: 'text', note: 'Banner title.' },
      { path: 'bannerSubtitle', type: 'long', note: 'Banner subtitle.' },
      { path: 'bannerUrl', type: 'text', note: 'Banner link.' },
      { path: 'ctaLabel', type: 'text', note: 'Join button text.' },
      { path: 'ctaUrl', type: 'text', note: 'Join button link (e.g. WhatsApp invite or Google Form).' },
      { path: 'extraHtml', type: 'rich', note: `Extra content at the bottom. ${RICH_NOTE}` },
    ],
  },
  {
    kind: 'kv',
    tab: 'Rules',
    description: 'Rules & regulations settings. The sections are in the "Rules Sections" tab.',
    doc: 'rules',
    entries: [
      { path: 'heading', type: 'text', note: 'Heading.' },
      { path: 'subtitle', type: 'long', note: 'Subtitle.' },
      { path: 'image', type: 'image', note: 'Rules poster image.' },
      { path: 'allowDownload', type: 'bool', note: 'Yes lets visitors download the poster.' },
      { path: 'showText', type: 'bool', note: 'Yes shows the written rules.' },
      { path: 'intro', type: 'rich', note: RICH_NOTE },
    ],
  },
];

/** Normalizes tab and column names so "Show Phone", "show_phone" and "showPhone" all match. */
export function normalizeName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

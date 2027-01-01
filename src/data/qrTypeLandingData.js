// All 21 dedicated QR type landing pages + full guides (450-650 words each) + 4 FAQs each.
// Shared ES module used by React (LandingGeneratorPage), seoData.js, and scripts/generate-seo-pages.mjs.

export const NEW_QR_LANDING_DATA = [
  {
    path: '/text-qr-code-generator',
    qrType: 'text',
    badge: 'Offline Plain Text · UTF-8 & Line Breaks',
    shortLabel: 'Text QR Code Generator',
    h1: 'Text QR Code Generator',
    seoTitle: 'Free Text QR Code Generator – Plain Text QR | QRBloom',
    metaDescription:
      'Create a free text QR code in seconds to share notes, WiFi details, coupon codes, or instructions offline. Export print-ready PNG, SVG, or PDF.',
    subtitle:
      'A text QR code stores plain readable words, notes, serial numbers, or instructions directly inside a scannable pattern—ideal for warehouses, teachers, retail tags, and offline events without needing internet access.',
    howTo: {
      heading: 'How to Create a Text QR Code',
      intro:
        'Follow these practical steps inside QRBloom to convert any plain note, serial label, coupon code, or multi-line checklist into a permanent offline QR code directly in your browser:',
      steps: [
        'Enter or paste your message, discount code, model identifier, or step-by-step instructions into the Plain Text field above.',
        'Watch the live character counter and preview update immediately—UTF-8 punctuation, accented letters, symbols, and line breaks are preserved cleanly.',
        'Open Customize Design below the input card to choose rounded or square dots, custom eye frames, dark high-contrast ink colors, or an informative label frame.',
        'Confirm the Live Auto-Scan Check reads "Scan test passed", pick your export resolution, and download crisp PNG, vector SVG, or printable A4 PDF.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a Text QR Code',
      intro:
        'Plain text QR codes shine whenever viewers need instant, reliable information on screen without loading an external webpage or depending on cellular reception:',
      examples: [
        {
          title: 'Inventory Bins & Asset Tags',
          description:
            'Encode shelf numbers, SKU batch notes, inspection dates, and safety reminders directly on warehouse labels so staff read details in basements and dead zones.',
        },
        {
          title: 'Classroom Answer Keys & Hints',
          description:
            'Teachers print compact text QR codes at the bottom of study worksheets so learners can check practice answers or reveal quick hints independently.',
        },
        {
          title: 'Event Scavenger Hunts & Exhibits',
          description:
            'Museums, pop-up galleries, and campus orientation trails reveal puzzle clues, exhibit notes, or fun trivia directly inside the phone camera banner.',
        },
        {
          title: 'Promo Codes & Gift Notes',
          description:
            'Include a seasonal checkout discount code, care instruction, or personal greeting on greeting cards, thank-you inserts, and retail packaging sleeves.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Keep Text Concise for Small Labels',
          description:
            'Shorter strings under 160 characters produce spacious modules that smartphone cameras lock onto instantly even at 2 cm print width on small tags.',
        },
        {
          title: 'Use Line Breaks Cleanly',
          description:
            'Format key-value details such as Model, Batch, and Contact on separate lines so scanners can read the popup output clearly at a glance.',
        },
        {
          title: 'Export SVG for Tiny Stickers',
          description:
            'When printing asset or product tags under 3 cm, vector SVG files preserve sharp square geometry with zero raster pixel blur.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Pasting multi-paragraph essays over 800 characters onto tiny stickers, which creates overly dense dot matrices that struggle to focus in dim rooms.',
        'Typing a website domain without https:// when you actually wanted a clickable browser link instead of an unlinked plain text note.',
        'Placing dark modules on colored packaging without keeping a bright white quiet zone border around all four sides of the square.',
        'Printing decorative gradients on rough thermal label paper instead of sticking to high-contrast solid black modules for warehouse printers.',
      ],
    },
    faqs: [
      {
        q: 'Does a text QR code work without an internet connection?',
        a: 'Yes. Plain text lives directly inside the QR code modules, so phones decode and display the text offline without WiFi or mobile data.',
      },
      {
        q: 'How many characters can I put inside a text QR code?',
        a: 'Standard QR codes support over a thousand characters, though keeping text under 250 characters ensures fast scanning on small prints.',
      },
      {
        q: 'Can I include emojis or non-English characters?',
        a: 'Yes. QRBloom encodes UTF-8 text, supporting accented letters, international scripts, symbols, and line breaks cleanly.',
      },
      {
        q: 'Will my plain text be saved on QRBloom servers?',
        a: 'No. Everything is encoded locally inside your browser, so notes and internal codes never leave your device.',
      },
    ],
    relatedLinks: [
      { to: '/url-qr-code-generator', label: 'Website Link QR Studio' },
      { to: '/email-qr-code-generator', label: 'Pre-Filled Email QR Studio' },
      { to: '/sms-qr-code-generator', label: 'SMS Text Message QR Tool' },
      { to: '/wifi-qr-code-generator', label: 'Guest WiFi QR Builder' },
    ],
    templatesCta: {
      heading: 'Style Your Text QR Code With Ready Templates',
      description:
        'Pick from clean frames, rounded dot grids, and high-contrast palettes in one click.',
      buttonLabel: 'Explore Text QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'qr-code-size-and-contrast-guide',
      label: 'Read Guide: QR Code Size and Contrast for Print',
    },
  },

  {
    path: '/email-qr-code-generator',
    qrType: 'email',
    badge: 'mailto: Link · Subject & Message Body',
    shortLabel: 'Email QR Code Generator',
    h1: 'Email QR Code Generator',
    seoTitle: 'Free Email QR Code Generator (Pre-Filled) | QRBloom',
    metaDescription:
      'Use our free email QR code generator to pre-fill recipient address, subject line, and message body for instant one-scan customer inquiries.',
    subtitle:
      'An email QR code uses the standard mailto format to open the scanner’s default mail app with your address, subject line, and draft body already filled in—built for support desks, sales flyers, and product packaging.',
    howTo: {
      heading: 'How to Create an Email QR Code',
      intro:
        'Set up a ready-to-send customer inquiry, warranty registration, feedback prompt, or wholesale quote request QR code inside QRBloom in under a minute—without typing raw mailto parameters by hand:',
      steps: [
        'Enter the destination Recipient Email address where you want inquiries delivered (for example support@yourbrand.com or sales@studio.co).',
        'Add an optional Subject line such as "Warranty Claim" or "Wholesale Quote Request" so incoming replies organize neatly in your inbox.',
        'Type a concise starter Message Body with fill-in prompts like Order ID or Company Name so senders know exactly what details to share.',
        'Customize the QR dot shapes and colors, optionally add a mail sticker or "Email Us" frame, verify the auto-scan test, and export PNG, SVG, or PDF.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use an Email QR Code',
      intro:
        'Email QR codes eliminate address typos whenever customers, recruits, or tenants need to reach your inbox directly from print:',
      examples: [
        {
          title: 'Product Packaging & Warranty Inserts',
          description:
            'Let buyers launch a pre-addressed support draft with the exact SKU or model name already placed inside the subject line for faster service.',
        },
        {
          title: 'Real Estate & Trade Show Brochures',
          description:
            'Prospects scan a property sheet or booth banner to email your sales rep immediately for floor plans, pricing decks, or custom quotes.',
        },
        {
          title: 'Resumes & Printed Portfolios',
          description:
            'Recruiters and hiring managers scan your resume header to start a pre-titled interview email without misreading or mistyping your domain.',
        },
        {
          title: 'Apartment & Campus Maintenance Signs',
          description:
            'Residents scan hallway notice boards to report building repairs directly to the property manager with the building name pre-filled.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Use a Consistent Subject Tag',
          description:
            'Prefix your subject with a campaign tag such as "[Trade Show]" so inbox rules can automatically label, prioritize, or forward incoming QR leads.',
        },
        {
          title: 'Keep Draft Bodies Short',
          description:
            'Two or three brief prompt lines keep the QR dot matrix spacious and scannable on small business cards while still guiding customers clearly.',
        },
        {
          title: 'Add a Clear Action Frame',
          description:
            'Pair the code with an action frame such as "Email Support" or "Send Inquiry" so visitors immediately know their email app will open.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Using an employee’s personal inbox that could be deactivated later instead of a shared role address like hello@ or support@.',
        'Stuffing multi-paragraph templates into the body field, creating a super dense dot grid that struggles on matte card stock.',
        'Forgetting to test the mailto QR code on both iOS Mail and Android Gmail before ordering large packaging or brochure print runs.',
        'Skipping high error correction (Q or H) when embedding a center mail icon over the QR matrix.',
      ],
    },
    faqs: [
      {
        q: 'Which email apps open when someone scans an email QR code?',
        a: 'Both iPhone and Android route mailto links straight to the user’s default email app, such as Apple Mail, Gmail, or Outlook.',
      },
      {
        q: 'Can the person edit the subject or body before sending?',
        a: 'Yes. The QR code pre-fills a draft compose window—nothing is sent automatically until the user taps Send.',
      },
      {
        q: 'Does an email QR code ever expire?',
        a: 'No. Because your mailto address lives statically inside the QR code, it continues working permanently as long as your inbox exists.',
      },
      {
        q: 'Should I include an email icon in the center of the QR code?',
        a: 'Yes. Adding a mail sticker with QRBloom’s H error correction makes the purpose obvious at a glance while keeping scans reliable.',
      },
    ],
    relatedLinks: [
      { to: '/phone-qr-code-generator', label: 'Direct Phone Call QR Builder' },
      { to: '/sms-qr-code-generator', label: 'Pre-Filled SMS QR Maker' },
      { to: '/vcard-qr-code-generator', label: 'vCard Contact QR Creator' },
      { to: '/whatsapp-qr-code-generator', label: 'WhatsApp Message QR Studio' },
    ],
    templatesCta: {
      heading: 'Design Branded Email QR Cards Faster',
      description:
        'Start from curated business card and packaging color palettes in our templates gallery.',
      buttonLabel: 'Browse Email QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'how-to-add-a-logo-to-a-qr-code',
      label: 'Read Guide: How to Add a Logo to a QR Code Safely',
    },
  },

  {
    path: '/phone-qr-code-generator',
    qrType: 'phone',
    badge: 'One-Tap Dialer · tel: Standard',
    shortLabel: 'Phone Call QR Code Generator',
    h1: 'Phone Call QR Code Generator',
    seoTitle: 'Free Phone Number QR Code Generator | QRBloom',
    metaDescription:
      'Build a free phone number QR code generator link so customers open their dialer ready to call your business or support desk in a single scan.',
    subtitle:
      'A phone number QR code embeds a clickable tel link so mobile visitors open their phone dialer with your number already typed—great for service trucks, storefronts, clinics, and emergency contacts.',
    howTo: {
      heading: 'How to Create a Phone Number QR Code',
      intro:
        'Turn any business landline, mobile hotline, roadside dispatch line, or toll-free booking desk into a scannable tap-to-call QR code in four quick browser steps with zero external redirects:',
      steps: [
        'Type your full Phone Number into the input field above, including the international plus sign and country code (for example +1 555 234 5678).',
        'Verify the Encoded Output preview bar begins with tel: followed cleanly by your digits with no stray letters or formatting characters.',
        'Customize the QR code with high-contrast foreground colors, a phone sticker icon, and a clear frame label like "Call Us Now" or "Book by Phone".',
        'Check that the Live Auto-Scan Check reads "Scan test passed", test the confirmation dial prompt on your own smartphone camera, and export PNG, SVG, or A4 PDF.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a Phone Call QR Code',
      intro:
        'Direct dial QR codes prevent misdialed digits whenever customers are standing outside a shop, viewing a truck wrap, or reading a printed handout:',
      examples: [
        {
          title: 'Service Vehicles & Yard Signs',
          description:
            'Plumbers, electricians, locksmiths, and roofers print oversized call QR decals on vans and lawn signs so passersby call for estimates instantly.',
        },
        {
          title: 'Closed-Hours Storefront Doors',
          description:
            'Restaurants, salons, and pharmacies place an after-hours or table reservation phone QR right beside posted business hours on entry glass.',
        },
        {
          title: 'Medical Clinics & Caregiver Cards',
          description:
            'Patients and seniors scan appointment cards or fridge magnets to dial the nurse triage line without hunting for reading glasses.',
        },
        {
          title: 'Real Estate "For Sale" Boards',
          description:
            'Walk-by buyers scan yard signs from the sidewalk to dial the listing agent directly while standing outside the property.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Always Include the Country Code',
          description:
            'Starting with +1, +44, +91, or your local country code ensures visiting travelers and international mobile SIMs route calls without error.',
        },
        {
          title: 'Take Advantage of Low Density',
          description:
            'Short tel:+15551234567 strings create bold, spacious QR modules that camera lenses lock onto quickly even from several feet away on vehicles.',
        },
        {
          title: 'Pair With Operating Hours',
          description:
            'Print your live phone answering hours directly underneath the QR frame so callers know when a team member is available to pick up.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Omitting the international plus prefix on airport, hotel, or tourist signs where foreign visitor phones require a country code.',
        'Typing letters, extension notes, or "ext. 204" into the numeric phone field instead of keeping clean dialable digits.',
        'Applying silver, metallic, or pastel dots on transparent glass door decals without backing the QR square with solid white vinyl.',
        'Forgetting to update vehicle decals if your business moves away from a temporary forwarding line.',
      ],
    },
    faqs: [
      {
        q: 'Does scanning a phone QR code start dialing automatically without asking?',
        a: 'No. Smartphones show a safe confirmation popup displaying your number so the user taps Call before any call starts.',
      },
      {
        q: 'Can I encode a toll-free 800 or local landline number?',
        a: 'Yes. Both mobile numbers and office landlines work identically with the standard tel: QR format.',
      },
      {
        q: 'Why is a phone QR code easier to scan than a vCard QR code?',
        a: 'A phone number holds only about 15 characters, creating larger dots that focus faster at longer distances on vehicles and signs.',
      },
      {
        q: 'Can I print a phone QR code on outdoor vinyl stickers?',
        a: 'Yes. Export vector SVG from QRBloom so your sign printer can scale the decal crisply for vans, windows, or yard boards.',
      },
    ],
    relatedLinks: [
      { to: '/sms-qr-code-generator', label: 'Text Message SMS QR Builder' },
      { to: '/whatsapp-qr-code-generator', label: 'WhatsApp Business QR Studio' },
      { to: '/email-qr-code-generator', label: 'Support Email QR Generator' },
      { to: '/vcard-qr-code-generator', label: 'Full Contact vCard QR Tool' },
    ],
    templatesCta: {
      heading: 'Make Your Call QR Stand Out on Signs',
      description:
        'Apply high-contrast frame layouts and crisp vector styles from our templates collection.',
      buttonLabel: 'Browse Phone QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'print-ready-qr-codes-svg-vs-png',
      label: 'Read Guide: SVG vs PNG vs PDF for QR Code Printing',
    },
  },

  {
    path: '/sms-qr-code-generator',
    qrType: 'sms',
    badge: 'SMSTO Format · Phone & Pre-Filled Text',
    shortLabel: 'SMS QR Code Generator',
    h1: 'SMS QR Code Generator',
    seoTitle: 'Free SMS QR Code Generator (Text Message) | QRBloom',
    metaDescription:
      'Create a free SMS QR code generator with a target phone number and pre-written text message so visitors send inquiries, RSVPs, or support texts fast.',
    subtitle:
      'An SMS QR code opens the user’s native text messaging app with your phone number and an optional starter message pre-filled—built for keyword opt-ins, appointment confirmations, and quick support requests.',
    howTo: {
      heading: 'How to Create an SMS QR Code',
      intro:
        'Generate a pre-filled text message QR code ready for curbside pickup signs, retail counters, packaging inserts, or live event screens in four steps right inside your browser:',
      steps: [
        'Enter the Recipient Phone Number (or SMS short code) including the country prefix where needed so carrier routing works reliably.',
        'Type an optional Pre-filled SMS Message such as "RSVP YES" or "QUOTE: Send me pricing" to remove typing friction for visitors and help staff sort incoming texts.',
        'Customize dot geometry, choose high-contrast dark foreground colors, and add an informative frame label such as "Text Us" or "Scan to Text".',
        'Verify the scan test passes on both Android Messages and iOS Messages before bulk printing, then download crisp PNG, scalable SVG, or printable A4 PDF.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use an SMS QR Code',
      intro:
        'Standard text messaging works out of the box on virtually every mobile phone worldwide without requiring third-party chat apps, user accounts, or fast mobile data:',
      examples: [
        {
          title: 'Storefront Curbside Pickup Signs',
          description:
            'Arriving shoppers scan a numbered parking stall sign to text "HERE - Bay 3" straight to the fulfillment counter for quick pickup.',
        },
        {
          title: 'SMS Marketing & Loyalty Opt-Ins',
          description:
            'Print a "Text JOIN for 10% Off" QR at checkout registers so customers subscribe to VIP deals without mistyping your short code or keyword.',
        },
        {
          title: 'Event RSVPs & Volunteer Check-Ins',
          description:
            'Invited guests scan wedding inserts or community flyers to fire off a pre-formatted RSVP confirmation message in two taps.',
        },
        {
          title: 'Hotel Valet & Maintenance Desks',
          description:
            'Guests scan a card with their valet ticket ID to request vehicle retrieval ahead of time before reaching the hotel lobby.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Keep Pre-Filled Texts Under 120 Characters',
          description:
            'Concise single-SMS drafts keep the QR code spacious and easy to scan while avoiding split multi-part texts on carrier networks.',
        },
        {
          title: 'Add Brackets for Fill-In Details',
          description:
            'Prompts like "Hi, my parking bay is [enter #]" show senders exactly what to add before hitting Send.',
        },
        {
          title: 'Avoid Special Colons in Messages',
          description:
            'Because SMSTO payloads use colons as field separators, stick to simple words, dashes, and spaces inside your starter text for universal app compatibility.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Pointing an SMS QR code to a voice-only office landline number that cannot receive incoming text messages.',
        'Forgetting to label the sign clearly so visitors expect their native messaging app to open rather than a webpage.',
        'Using low-contrast pale ink or cluttered patterns behind the frame label in poorly lit garages and pickup lanes.',
        'Writing a multi-sentence paragraph in the SMS box when a 4-word keyword prompt converts much faster.',
      ],
    },
    faqs: [
      {
        q: 'Does an SMS QR code work on both iPhone and Android?',
        a: 'Yes. QRBloom uses standard SMSTO and sms formats supported by iOS Messages and Android SMS apps.',
      },
      {
        q: 'Do users pay carrier fees when scanning an SMS QR code?',
        a: 'Normal carrier messaging rates apply only if the user chooses to tap Send inside their messaging app.',
      },
      {
        q: 'Can I leave the pre-filled message blank?',
        a: 'Yes. Leaving the message field blank generates a clean sms: QR code that opens a fresh thread with your phone number.',
      },
      {
        q: 'When should I choose SMS QR instead of WhatsApp QR?',
        a: 'Choose SMS when your audience may not use WhatsApp or when you are integrating with an automated SMS short code or curbside desk.',
      },
    ],
    relatedLinks: [
      { to: '/whatsapp-qr-code-generator', label: 'WhatsApp Pre-Filled Chat QR' },
      { to: '/phone-qr-code-generator', label: 'One-Tap Phone Dialer QR' },
      { to: '/email-qr-code-generator', label: 'Pre-Filled Email QR Builder' },
      { to: '/text-qr-code-generator', label: 'Offline Plain Text QR Studio' },
    ],
    templatesCta: {
      heading: 'Browse Ready-Made Frames for SMS Signs',
      description:
        'Pick a counter standee style or badge frame from our templates gallery in one click.',
      buttonLabel: 'Explore SMS QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'how-to-make-a-whatsapp-qr-code',
      label: 'Read Guide: Messaging QR Codes for Customer Inquiries',
    },
  },

  {
    path: '/location-qr-code-generator',
    qrType: 'geo',
    badge: 'GPS Geo Coordinates · Maps Pin',
    shortLabel: 'Location QR Code Generator',
    h1: 'Location QR Code Generator (Google Maps)',
    seoTitle: 'Free Location QR Code Generator (Maps Pin) | QRBloom',
    metaDescription:
      'Use our free location QR code generator to turn GPS coordinates into scannable map pins for storefronts, event venues, parking, and deliveries.',
    subtitle:
      'A location QR code encodes exact latitude and longitude coordinates so visitors launch their maps app pinned straight to your door—perfect for wedding invites, hidden entrances, warehouses, and outdoor festivals.',
    howTo: {
      heading: 'How to Create a Location QR Code',
      intro:
        'Convert any street address, rural venue, scenic trailhead, or exact parking gate coordinate into a reliable one-scan map pin directly inside QRBloom with zero subscription locks:',
      steps: [
        'Copy your venue’s decimal Latitude and Longitude from Google Maps (right-click any spot on Google Maps desktop or drop a pin on mobile, e.g. 37.7749, -122.4194).',
        'Paste Latitude and Longitude into the GPS Geo Location inputs above, then enter an optional Location Label such as "North Gate Entrance".',
        'Customize the QR code appearance with a location pin sticker, dark high-contrast dot colors, and a clear frame saying "Scan for Directions".',
        'Verify the scan test passes, scan with your phone to confirm the map pin drops cleanly on the exact entrance, and download crisp PNG, SVG, or A4 PDF.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a Location QR Code',
      intro:
        'Map pin QR codes eliminate confusing text directions whenever large buildings, public parks, or rural venues lack simple front street entrances:',
      examples: [
        {
          title: 'Wedding & Party Invitations',
          description:
            'Print a refined location QR on the back of ceremony and reception cards so out-of-town guests navigate straight to the valet drop-off without typing addresses.',
        },
        {
          title: 'Warehouses & Loading Docks',
          description:
            'Route delivery drivers to the exact rear freight gate on a multi-street industrial complex instead of the front corporate reception door.',
        },
        {
          title: 'Pop-Up Markets, Parks & Trailheads',
          description:
            'Share exact GPS pins for outdoor booths, sports complexes, picnic pavilions, or trail starting points that do not have street numbers.',
        },
        {
          title: 'Hotel & Airbnb Welcome Guides',
          description:
            'Give guests quick return directions back to the apartment entrance, nearest transit hub, or designated overnight parking garage.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Check Negative Signs Carefully',
          description:
            'Western and Southern hemispheres require minus signs (such as -122.4194); dropping a negative sign moves the map pin across the globe.',
        },
        {
          title: 'Use 4 to 6 Decimal Places',
          description:
            'Four decimal places pinpoint within roughly 11 meters—plenty of accuracy for a doorway without making the QR matrix overly dense.',
        },
        {
          title: 'Add a Descriptive Pin Label',
          description:
            'Filling in the optional Location Label displays a readable venue or gate name inside supported smartphone map apps right as guests open the dropped pin.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Swapping latitude and longitude numbers into the wrong boxes, which drops the pin in the wrong hemisphere or ocean.',
        'Pasting degrees-minutes-seconds coordinates instead of the decimal format required by standard geo: QR codes.',
        'Pinning the center of a massive campus or shopping mall instead of the actual parking lot entrance closest to your venue.',
        'Printing decorative wedding invitation QR codes in light metallic gold on cream cardstock with insufficient scan contrast.',
      ],
    },
    faqs: [
      {
        q: 'Which map apps work with a GPS location QR code?',
        a: 'Android phones open Google Maps or the user’s preferred maps app via geo coordinates, while Apple Maps and Google Maps both handle pinned coordinates.',
      },
      {
        q: 'How do I find my exact latitude and longitude on Google Maps?',
        a: 'Right-click your destination spot on desktop Google Maps (or drop a pin on mobile) and tap the decimal coordinates at the top to copy them.',
      },
      {
        q: 'Can I point visitors to a rear entrance instead of the mailing address?',
        a: 'Yes. Drop your Google Maps pin directly on the exact gate or parking lot entrance and copy those coordinates.',
      },
      {
        q: 'Does a location QR code work for outdoor spaces without street numbers?',
        a: 'Yes. GPS geo QR codes work anywhere on Earth using latitude and longitude—ideal for parks, farms, beaches, and festival grounds.',
      },
    ],
    relatedLinks: [
      { to: '/google-review-qr-code-generator', label: 'Google Review QR Builder' },
      { to: '/url-qr-code-generator', label: 'Custom Link QR Maker' },
      { to: '/vcard-qr-code-generator', label: 'Business Card vCard QR Studio' },
      { to: '/wifi-qr-code-generator', label: 'Venue Guest WiFi QR Tool' },
    ],
    templatesCta: {
      heading: 'Explore Invitation & Signage QR Templates',
      description:
        'Try wedding, event ticket, and storefront styles pre-configured in our templates gallery.',
      buttonLabel: 'Browse Location QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'how-to-create-a-qr-code-for-free',
      label: 'Read Guide: Step-by-Step Custom QR Code Creation',
    },
  },

  {
    path: '/google-review-qr-code-generator',
    qrType: 'googlemaps',
    badge: 'Google Business · Direct 5-Star Prompt',
    shortLabel: 'Google Review QR Code Generator',
    h1: 'Google Review QR Code Generator',
    seoTitle: 'Google Review QR Code Generator for Business | QRBloom',
    metaDescription:
      'Use our free Google review QR code generator to create a direct QR code for Google reviews from your Place ID or review link. Export SVG, PNG, or PDF.',
    subtitle:
      'A Google review QR code generator turns your Google Business Profile link or Place ID into a direct QR code for Google reviews—helping restaurants, clinics, salons, and local shops earn authentic feedback in one scan.',
    howTo: {
      heading: 'How to Create a QR Code for Google Reviews',
      intro:
        'Make leaving verified customer reviews effortless at checkout desks, service counters, and printed paper receipts in four quick steps using QRBloom:',
      steps: [
        'Paste your Google Business "Ask for reviews" link (such as https://g.page/r/.../review) or your verified Google Place ID into the input box above.',
        'When you enter a Place ID, QRBloom automatically builds the official Google writereview URL so customers jump straight to the star rating prompt.',
        'Style your QR code with brand colors, add the built-in Star sticker icon, and pick an inviting frame label like "Review Us on Google" or "Rate Your Visit".',
        'Verify the green scan indicator passes, test it with a phone camera to confirm the star prompt opens cleanly, and download vector SVG or A4 PDF.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a Google Review QR Code',
      intro:
        'Display your QR code for Google reviews right at the peak moment of genuine customer satisfaction while the experience is still top of mind:',
      examples: [
        {
          title: 'Restaurant Bills & Counter Standees',
          description:
            'Place a tabletop acrylic stand next to the card terminal or inside check folders so happy diners leave quick ratings before heading out.',
        },
        {
          title: 'Salons, Barbershops & Dental Reception',
          description:
            'Display a framed Google review QR on reception mirrors and post-visit cards while clients admire their finished service.',
        },
        {
          title: 'Service Technician Invoices & Stickers',
          description:
            'HVAC, auto detailing, and home repair technicians carry laminated review cards to hand customers right after sign-off.',
        },
        {
          title: 'Small Business Unboxing Cards',
          description:
            'Local pickup boutiques tuck a friendly thank-you postcard with a QR code for Google reviews inside takeaway bags and shipped gift boxes.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Ask Right After Positive Feedback',
          description:
            'Whenever a customer compliments your food or service in person, warmly invite them to scan your counter QR standee while they wait.',
        },
        {
          title: 'Use Direct Review Links, Not Search Pages',
          description:
            'Using your Google Business review URL or Place ID inside our Google review QR code generator opens the star selector immediately instead of forcing users to hunt for the Review button.',
        },
        {
          title: 'Keep Copy Helpful and Polite',
          description:
            'Friendly frame captions like "Enjoyed your visit? Share an honest review" consistently earn higher scan engagement and thoughtful feedback than blunt or demanding prompts.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Linking to a generic Google Search results page rather than your verified Google Business review URL or Place ID.',
        'Offering cash, free items, or discounts strictly in exchange for positive reviews, which violates Google Business Profile policies.',
        'Printing the review standee too small or sealing it behind glossy plastic sleeves that create harsh glare under counter spotlights.',
        'Putting a crowded logo in the center without checking that QRBloom’s error correction stays at Q or H.',
      ],
    },
    faqs: [
      {
        q: 'Where do I find my Google Place ID or review link?',
        a: 'Open your Google Business Profile dashboard, click "Ask for reviews" to copy your short link, or look up your Place ID via Google Maps Platform.',
      },
      {
        q: 'Do customers need a Google account to leave a review?',
        a: 'Yes. Scanning opens the review box immediately, and most Android or iOS users are already signed into Google on their phone.',
      },
      {
        q: 'Will my Google review QR code keep working permanently?',
        a: 'Yes. Because QRBloom encodes your direct Google review URL statically without third-party shortlink middlemen, it never expires.',
      },
      {
        q: 'Can I put my business logo inside a Google review QR code?',
        a: 'Yes. Use the Star sticker or upload your own logo in Customize Design while keeping Error Correction at Q or H.',
      },
    ],
    relatedLinks: [
      { to: '/location-qr-code-generator', label: 'Google Maps Pin QR Studio' },
      { to: '/upi-qr-code-generator', label: 'Counter UPI Payment QR Tool' },
      { to: '/whatsapp-qr-code-generator', label: 'Customer WhatsApp QR Builder' },
      { to: '/wifi-qr-code-generator', label: 'Cafe Guest WiFi QR Setup' },
    ],
    templatesCta: {
      heading: 'Create Polished Counter Standees in Seconds',
      description:
        'Apply ready-made badge frames and crisp print styles from our templates collection.',
      buttonLabel: 'Explore Review QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'static-vs-dynamic-qr-codes',
      label: 'Read Guide: Why Static QR Codes Never Expire',
    },
  },

  {
    path: '/instagram-qr-code-generator',
    qrType: 'instagram',
    badge: 'Instagram Profile · Built-In Center Icon',
    shortLabel: 'Instagram QR Code Generator',
    h1: 'Instagram QR Code Generator',
    seoTitle: 'Free Instagram QR Code Generator With Logo | QRBloom',
    metaDescription:
      'Use our free Instagram QR code generator to build a custom QR code for your Instagram profile, Reel, or shop page with center icon and PNG/SVG export.',
    subtitle:
      'Our free Instagram QR code generator turns any @handle or link into a branded QR code for Instagram profile visits, Reels, and shop pages—helping creators, boutiques, cafes, and event booths convert foot traffic into followers.',
    howTo: {
      heading: 'How to Create a QR Code for an Instagram Profile',
      intro:
        'Build a high-contrast, brand-matched QR code for your Instagram profile, Reel, or shoppable post in four quick steps inside QRBloom—with crisp SVG vectors ready for any print layout:',
      steps: [
        'Enter your Instagram @username (for example @yourbrand) or paste a full Reel, post, or profile URL into the input box above without worrying about trailing spaces.',
        'Keep "Place Instagram icon in the center of the QR code" checked—QRBloom automatically raises error correction to H so the icon stays scannable.',
        'Open Customize Design to pick Sunset or Royal gradients, rounded or star dots, and a clear call-to-action frame such as "Follow us" or "See Our Feed".',
        'Verify the green "Scan test passed" indicator and export high-DPI PNG for social overlays or infinitely scalable vector SVG for stickers and clothing hangtags.',
      ],
    },
    whereToUse: {
      heading: 'Where to Place a QR Code for Your Instagram Profile',
      intro:
        'Connect everyday physical spaces, product packaging, and pop-up tables directly to your visual feed without forcing visitors to spell unusual usernames in search:',
      examples: [
        {
          title: 'Boutique Tags & Product Packaging',
          description:
            'Print a styled QR code for your Instagram profile on clothing hangtags, custom tape, and shipping thank-you cards inviting buyers to tag their unboxing photos.',
        },
        {
          title: 'Cafe Windows, Coasters & Mirrors',
          description:
            'Coffee shops, bakeries, and beauty salons invite guests to browse seasonal specials, drink launches, and salon work directly from tables or mirrors.',
        },
        {
          title: 'Pop-Up Market Tables & Artist Booths',
          description:
            'Weekend market browsers who admire your work scan your tabletop frame made in this Instagram QR code generator to follow upcoming drops hands-free.',
        },
        {
          title: 'Event Photo Booth Backdrops',
          description:
            'Place an Instagram QR in the corner of event step-and-repeat walls so attendees follow the host handle and spot official event Reels.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Stick to Dark Gradients on Light Paper',
          description:
            'Deep purple-to-magenta gradients scan rapidly on white cards, whereas bright orange-on-pink gradients lose contrast under warm indoor bulbs.',
        },
        {
          title: 'Print Your @Handle Below the Frame',
          description:
            'Displaying your readable @username underneath reinforces account trust and lets distant viewers type your handle if they are across the room.',
        },
        {
          title: 'Check Mobile Profile Opening',
          description:
            'Scan the final artwork with both iOS and Android phone cameras under real store lighting to verify the link launches your live Instagram feed cleanly.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Typing your display bio name with spaces instead of your exact Instagram URL @handle slug.',
        'Placing an oversized custom photo over the center without high error correction, blocking essential alignment modules.',
        'Using bright yellow or pastel pink foreground ink against a cream background paper, failing camera autofocus.',
        'Forgetting to refresh printed packaging if you later rename your Instagram handle.',
      ],
    },
    faqs: [
      {
        q: 'Can I link to a specific Instagram Reel or post instead of my main profile?',
        a: 'Yes. Simply paste the full https://www.instagram.com/reel/... URL into the input field instead of just a username.',
      },
      {
        q: 'Does scanning open the Instagram app directly?',
        a: 'On phones with the Instagram app installed, universal links typically prompt or open inside the Instagram app automatically.',
      },
      {
        q: 'Why is QRBloom better than Instagram’s built-in nametag?',
        a: 'QRBloom gives you standard ISO QR codes with vector SVG/PDF print files, custom dot shapes, transparent backgrounds, and frame labels.',
      },
      {
        q: 'Is my Instagram QR code permanent?',
        a: 'Yes. It encodes your direct instagram.com URL with zero redirect servers, so it works as long as your handle stays active.',
      },
    ],
    relatedLinks: [
      { to: '/youtube-qr-code-generator', label: 'YouTube Channel QR Studio' },
      { to: '/social-media-qr-code-generator', label: 'All Social Media QR Studio' },
      { to: '/whatsapp-qr-code-generator', label: 'WhatsApp DM QR Generator' },
      { to: '/url-qr-code-generator', label: 'Link-in-Bio URL QR Builder' },
    ],
    templatesCta: {
      heading: 'Try Pre-Styled Social Media QR Templates',
      description:
        'Load vibrant Instagram gradients, rounded eyes, and "Follow us" frames in one click.',
      buttonLabel: 'Explore Instagram QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'qr-code-for-social-media-profiles',
      label: 'Read Guide: QR Codes for Social Media Profiles',
    },
  },

  {
    path: '/youtube-qr-code-generator',
    qrType: 'youtube',
    badge: 'Channels · Videos · Playlists',
    shortLabel: 'YouTube QR Code Generator',
    h1: 'YouTube QR Code Generator',
    seoTitle: 'Free YouTube QR Code Generator for Videos | QRBloom',
    metaDescription:
      'Create a free YouTube QR code generator for channels, tutorials, product demos, or playlists with custom styling and instant SVG or PNG export.',
    subtitle:
      'A YouTube QR code launches a video channel, step-by-step tutorial, product setup demo, or curated playlist in one smartphone scan—built for packaging manuals, classroom handouts, musicians, and video creators.',
    howTo: {
      heading: 'How to Create a YouTube QR Code',
      intro:
        'Connect printed product manuals, classroom textbooks, merch hangtags, or event posters directly to crisp video playback in four easy steps inside your browser:',
      steps: [
        'Paste your YouTube @channel handle or any full youtube.com or youtu.be video, Shorts, or curated playlist URL into the input field above.',
        'Keep the YouTube center icon checked (or upload your own channel avatar logo) so viewers immediately recognize that scanning launches a video.',
        'Open Customize Design to pick deep crimson or charcoal dot colors, add a clear frame label like "Watch Video" or "Play Demo", and inspect the live scan test.',
        'Download high-resolution PNG for slide decks and thumbnails, scalable SVG for printed product packaging booklets, or A4 PDF for classroom worksheets.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a YouTube QR Code',
      intro:
        'A quick 60-second video clip demonstrates complex product assembly, workout form, or creative storytelling much faster than dense walls of small printed text:',
      examples: [
        {
          title: 'Product Assembly & Setup Manuals',
          description:
            'Furniture, kitchen gadget, and electronics brands print a crisp "Watch 2-Minute Setup" QR on page one of instruction booklets to cut customer support calls.',
        },
        {
          title: 'Books, Textbooks & Study Guides',
          description:
            'Authors and school educators link printed workbook chapters directly to narrated whiteboard explainers, science lab demonstrations, or language pronunciation clips.',
        },
        {
          title: 'Gym Equipment & Studio Workouts',
          description:
            'Attach durable laminated QR stickers to strength machines showing proper posture, seat height adjustments, and 30-second movement demos for gym members.',
        },
        {
          title: 'Musicians, Podcasts & Poster Flyers',
          description:
            'Independent bands, podcast hosts, and live venues print a scannable YouTube QR on tour posters and merch tags linking straight to music videos or live sessions.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Use Short youtu.be Video Links',
          description:
            'Short share URLs produce cleaner, less crowded dot matrices that scan rapidly on small instruction booklet corners, merch tags, and equipment stickers.',
        },
        {
          title: 'Mention Video Length on the Label',
          description:
            'Adding a short hint like "Watch 90s Setup" sets clear expectations for busy buyers and encourages quick scans right during unboxing or assembly.',
        },
        {
          title: 'Keep Contrast Dark Over Light',
          description:
            'Bright red ink can look washed out under warm indoor retail bulbs; stick to deep crimson or solid black dots over bright white cardstock for crisp autofocus.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Linking to a Private or draft video that viewers cannot open without creator login permissions.',
        'Leaving accidental timestamp parameters (?t=123s) inside the URL unless you intentionally want viewers starting mid-video.',
        'Printing instruction manual QR squares smaller than 2 cm on textured uncoated paper.',
        'Putting a dark red logo over dark dots without leaving a clean white clearance ring around the center icon.',
      ],
    },
    faqs: [
      {
        q: 'Can I link directly to a YouTube Shorts video or playlist?',
        a: 'Yes. Paste any full youtube.com/shorts/... or playlist URL and QRBloom encodes it straight into the pattern.',
      },
      {
        q: 'Will scanning open the YouTube mobile app?',
        a: 'On most iOS and Android devices with YouTube installed, scanning prompts to open the video straight inside the YouTube app.',
      },
      {
        q: 'Does QRBloom put ads or redirects before my YouTube video?',
        a: 'No. The QR code holds your exact YouTube URL without any intermediary tracker or redirect page.',
      },
      {
        q: 'Can I customize the YouTube QR code with my channel colors?',
        a: 'Yes. Customize dots, finder eyes, gradients, and label frames freely while monitoring the live scannability score.',
      },
    ],
    relatedLinks: [
      { to: '/instagram-qr-code-generator', label: 'Instagram Handle QR Builder' },
      { to: '/social-media-qr-code-generator', label: 'All Social Media QR Studio' },
      { to: '/url-qr-code-generator', label: 'Website & Landing URL QR Tool' },
      { to: '/app-store-qr-code-generator', label: 'Mobile App Download QR Studio' },
    ],
    templatesCta: {
      heading: 'Customize Video & Creator QR Templates',
      description:
        'Start with creator-friendly badges, dark contrast eyes, and clean vector layouts.',
      buttonLabel: 'Explore YouTube QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'qr-code-for-social-media-profiles',
      label: 'Read Guide: Social Media & Video QR Best Practices',
    },
  },

  {
    path: '/app-store-qr-code-generator',
    qrType: 'appstore',
    badge: 'Apple App Store & Google Play',
    shortLabel: 'App Store QR Code Generator',
    h1: 'App Store QR Code Generator',
    seoTitle: 'Free App Store QR Code Generator (iOS/Play) | QRBloom',
    metaDescription:
      'Build a free App Store QR code generator for Apple App Store and Google Play listings with store icons, custom frames, and crisp print exports.',
    subtitle:
      'An App Store QR code links users directly to your iOS App Store or Google Play Store install listing—ideal for product boxes, kiosk screens, SaaS pitch decks, and restaurant loyalty cards.',
    howTo: {
      heading: 'How to Create an App Store QR Code',
      intro:
        'Send desktop readers and mobile shoppers straight to your official Apple iOS App Store or Google Play Store download page without manual app store search typos:',
      steps: [
        'Choose Apple App Store or Google Play Store using the Store Platform toggle at the top of the generator form.',
        'Paste your full store listing URL, or type an Apple numeric App ID (or Android package ID like com.example.app) so QRBloom formats the official store link.',
        'Keep "Show store icon in QR center" enabled for instant platform recognition, choose rounded or diamond dots, and add a clear label frame such as "Get the App".',
        'Verify the live auto-scan test passes on a real smartphone, then export high-resolution PNG, scalable vector SVG, or printable A4 PDF.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use an App Store QR Code',
      intro:
        'Desktop website visitors and in-person retail shoppers install companion mobile apps far more often when they can scan straight to your official store page:',
      examples: [
        {
          title: 'Smart Home & IoT Device Packaging',
          description:
            'Hardware makers print iOS and Android companion-app QR codes side by side on quick-start setup cards inside every retail box.',
        },
        {
          title: 'Retail Loyalty & Rewards Posters',
          description:
            'Coffee chains and grocers place counter signs inviting waiting customers to install their mobile rewards app in seconds.',
        },
        {
          title: 'Desktop SaaS Web Pages & Slide Decks',
          description:
            'Product teams display an App Store QR on desktop dashboards and keynote slides so attendees install the mobile client immediately.',
        },
        {
          title: 'Museum Audio Guides & Transit Kiosks',
          description:
            'Visitors scan lobby banners to download self-guided tour apps or local transit ticketing apps right at the entrance.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Label Platform Clearly on Side-by-Side Codes',
          description:
            'If printing both an iOS and an Android QR code together, use distinct frames labeled "Download on iOS" and "Get on Android" with clear spacing.',
        },
        {
          title: 'Strip Unnecessary Tracking Parameters',
          description:
            'Clean listing links keep the QR dot matrix uncluttered; if campaign tracking is needed, keep UTM or referrer tags concise.',
        },
        {
          title: 'Maintain Safe Quiet Zones',
          description:
            'Leave generous white space between dual Apple and Google Play badges so camera autofocus never reads the neighboring code by mistake.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Placing Apple App Store and Google Play QR codes tightly together without a white divider, causing cameras to scan the wrong badge.',
        'Hardcoding a single country store slug when a neutral listing URL works smoothly for international visitors.',
        'Leaving an expiring TestFlight or beta invite link on permanent retail packaging after public store release.',
        'Using low-contrast gray ink on dark retail boxes without wrapping the QR code inside a white card frame.',
      ],
    },
    faqs: [
      {
        q: 'Can I enter just my Apple App ID or Android package name?',
        a: 'Yes. Select Apple App Store or Google Play Store and type the numeric ID or package name—QRBloom builds the official store URL automatically.',
      },
      {
        q: 'Should I generate one code per platform or a smart landing URL?',
        a: 'If your website detects iOS vs Android automatically, paste that URL in the URL tab; otherwise, generate dedicated Apple and Google Play codes labeled clearly.',
      },
      {
        q: 'Does QRBloom include store icons safely?',
        a: 'Yes. Checking "Show store icon in QR center" embeds a crisp icon while raising error correction to H so modules remain readable.',
      },
      {
        q: 'Are there any scan limits on printed app packaging?',
        a: 'None at all. Static store QR codes work permanently across millions of units with zero scan fees.',
      },
    ],
    relatedLinks: [
      { to: '/url-qr-code-generator', label: 'Universal Landing Page QR' },
      { to: '/youtube-qr-code-generator', label: 'App Demo Video QR Builder' },
      { to: '/pdf-menu-qr-code-generator', label: 'Quick-Start PDF QR Studio' },
      { to: '/text-qr-code-generator', label: 'Setup Key Plain Text QR' },
    ],
    templatesCta: {
      heading: 'Style Your App Download Badges Cleanly',
      description:
        'Explore crisp rounded frames and high-contrast color presets in our templates gallery.',
      buttonLabel: 'Browse App Store QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'how-to-add-a-logo-to-a-qr-code',
      label: 'Read Guide: Center Icons and Error Correction Explained',
    },
  },

  {
    path: '/pdf-menu-qr-code-generator',
    qrType: 'pdfmenu',
    badge: 'Restaurant Menus · Brochures · Catalogs',
    shortLabel: 'PDF and Menu QR Code Generator',
    h1: 'PDF and Menu QR Code Generator',
    seoTitle: 'Free QR Code for Restaurant Menu & PDF Online | QRBloom',
    metaDescription:
      'Create a QR code for restaurant menu free or convert any PDF to QR code in seconds. Customize frames and download print-ready SVG, PNG, or PDF—no login.',
    subtitle:
      'Build a QR code for restaurant menu free or turn any hosted brochure PDF to QR code in seconds—giving diners, shoppers, and guests instant mobile access to menus, price lists, and catalogs without reprinting paper every season.',
    howTo: {
      heading: 'How to Convert a PDF to QR Code or Create a Restaurant Menu QR',
      intro:
        'Publish a crisp, scannable QR code for restaurant menu free, or convert a product catalog PDF to QR code directly in your browser using either a public hosted link or a local file upload:',
      steps: [
        'For public restaurant table tents or multi-device flyers, paste your hosted PDF or web menu URL into the Hosted PDF / Menu URL box (recommended for multi-page menus).',
        'Or click Upload PDF or Menu Image to turn a lightweight menu PDF to QR code directly inside the matrix or test a local browser preview.',
        'Open Customize Design to pick restaurant-friendly dark colors, rounded dots, and a clear frame label like "Scan for Menu" or "View Catalog".',
        'Check that the live scan test passes, export vector SVG or printable A4 PDF, and verify menu loading speed on both restaurant WiFi and cellular mobile data.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a PDF & Restaurant Menu QR Code',
      intro:
        'Digital PDF to QR code signage eliminates ongoing paper reprinting costs while keeping dish pricing, dietary allergen notes, and seasonal catalogs easy to browse:',
      examples: [
        {
          title: 'Restaurant Tables & Bar Coasters',
          description:
            'Create a QR code for restaurant menu free for tabletop tents so diners view seasonal specials, wine pairings, and allergen charts comfortably on their own phones.',
        },
        {
          title: 'Salon & Spa Treatment Price Lists',
          description:
            'Front reception desks and glass windows direct walk-in clients straight to updated service packages and add-on rates.',
        },
        {
          title: 'Trade Show Spec Sheets & Wholesale Catalogs',
          description:
            'Exhibition visitors scan one tabletop PDF QR instead of hauling heavy paper catalogs across the conference floor.',
        },
        {
          title: 'Hotel In-Room Compendiums',
          description:
            'Replace worn room binders with a clean bedside QR linking to room service menus, spa bookings, and local dining recommendations.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Host Public Menus on HTTPS URLs',
          description:
            'Standard QR codes store up to ~2.2 KB of raw data directly; linking to your hosted PDF URL keeps the dot matrix simple and lets you update prices without reprinting.',
        },
        {
          title: 'Optimize PDFs for Mobile Screens',
          description:
            'Export single-column layouts with readable 14px+ text so diners never have to pinch-and-zoom awkwardly across tiny wide spreads.',
        },
        {
          title: 'Keep Contrast High in Dim Dining Rooms',
          description:
            'Candlelit dining spaces should pair solid dark black dots with matte white cardstock so overhead lights do not blind phone cameras.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Uploading a huge 15 MB print-press PDF that stalls for 20 seconds on weak cellular connections inside dining rooms.',
        'Printing a temporary browser-local preview URL instead of pasting a public hosted HTTPS PDF link before launching table tents.',
        'Wrapping table-tent QR codes in shiny glossy lamination right beneath bright pendant lights, creating camera glare.',
        'Requiring diners to download massive ZIPs or sign into private cloud drives just to view a lunch menu.',
      ],
    },
    faqs: [
      {
        q: 'Can a PDF file live completely inside a QR code without hosting?',
        a: 'Standard QR codes hold around 2.2 KB directly. For full multi-page menus, paste a public HTTPS link to your PDF (on your site, Google Drive, or cloud storage) so anyone can scan it.',
      },
      {
        q: 'Can I update my restaurant menu prices without reprinting the QR code?',
        a: 'Yes, if your QR links to a hosted PDF or menu URL where you replace the file at the exact same web address.',
      },
      {
        q: 'Which download format works best for table tents and menu stickers?',
        a: 'Export SVG for designers (Canva, Illustrator, Figma) or A4 PDF from QRBloom for crisp, ready-to-print tabletop signage.',
      },
      {
        q: 'Does QRBloom put watermarks or scan limits on menu QR codes?',
        a: 'Never. Every menu QR code is watermark-free with unlimited permanent scans.',
      },
    ],
    relatedLinks: [
      { to: '/wifi-qr-code-generator', label: 'Tabletop Guest WiFi QR Builder' },
      { to: '/upi-qr-code-generator', label: 'Table Checkout UPI QR Studio' },
      { to: '/google-review-qr-code-generator', label: 'Diner Google Review QR Standee' },
      { to: '/url-qr-code-generator', label: 'Online Ordering URL QR Tool' },
    ],
    templatesCta: {
      heading: 'Launch Cafe & Restaurant Menu Templates',
      description:
        'Start from curated restaurant menu and dining table designs in our templates gallery.',
      buttonLabel: 'Explore Menu QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'print-ready-qr-codes-svg-vs-png',
      label: 'Read Guide: Best Print Formats for Menu QR Codes',
    },
  },

  {
    path: '/wifi-qr-code-generator',
    qrType: 'wifi',
    badge: 'WPA / WPA2 / WPA3 · Browser-Private',
    shortLabel: 'WiFi QR Studio',
    h1: 'WiFi QR Code Generator',
    seoTitle: 'WiFi QR Code Generator for Guests & Cafes | QRBloom',
    metaDescription:
      'Free WiFi QR code generator for guests and cafes. Learn how to share WiFi password with QR code securely in your browser—download PNG, SVG, or PDF.',
    subtitle:
      'QRBloom is a browser-private WiFi QR code generator for guests, homes, and cafes. If you want to know how to share WiFi password with QR code safely, simply enter your SSID and password to create a one-scan WiFi QR code for cafe tables or guestrooms.',
    howTo: {
      heading: 'How to Share WiFi Password With QR Code (Step by Step)',
      intro:
        'Use our free WiFi QR code generator for guests to build a private, ready-to-print wireless sign directly inside your web browser in four simple steps with zero sign-up:',
      steps: [
        'Type your exact wireless Network Name (SSID) into the input box above, matching uppercase and lowercase letters precisely as broadcast by your router.',
        'Select your router Security Type (WPA/WPA2/WPA3 for modern routers, WEP for legacy hardware, or None for open public hotspots) and enter your guest password.',
        'Check "Hidden network" only if your router hides its SSID name from nearby devices, then customize dot shapes, dark ink contrast, and a "Scan for WiFi" frame.',
        'Confirm the live auto-scan check passes, test with one smartphone camera, and export crisp PNG for screens, SVG for designers, or printable A4 PDF.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a WiFi QR Code for Guests and Cafes',
      intro:
        'Printed signage from our WiFi QR code generator for guests saves staff time and eliminates repeated password spelling questions wherever visitors need fast wireless access:',
      examples: [
        {
          title: 'WiFi QR Code for Cafe Tables & Bakeries',
          description:
            'Place a clean WiFi QR code for cafe tabletop tents or register counters so patrons connect smoothly while waiting for drinks without asking baristas for the password.',
        },
        {
          title: 'Airbnb Rentals & Guest Suites',
          description:
            'Display a laminated welcome sign inside entryways or kitchen binders so arriving travelers get online right away without hunting through welcome packets.',
        },
        {
          title: 'Offices, Clinics & Meeting Rooms',
          description:
            'Place clean guest-network plaques on conference tables and reception desks so visiting clients connect quickly without touching your internal staff network.',
        },
        {
          title: 'Home Living Rooms & Studios',
          description:
            'Keep a subtle minimalist WiFi coaster or framed card on a hallway shelf so visiting friends and family join your home guest network effortlessly.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Use an Isolated Guest Network',
          description:
            'Broadcast a separate guest SSID restricted from office printers, smart locks, and internal NAS drives before placing public WiFi signage.',
        },
        {
          title: 'Choose High Contrast for Dim Interiors',
          description:
            'Deep charcoal, navy, or black dots against crisp white matte cardstock allow cameras to focus rapidly even inside moody evening restaurants.',
        },
        {
          title: 'Print Vector SVG or A4 PDF',
          description:
            'Vector SVG and PDF exports keep every module edge razor sharp when scaled onto acrylic table stands, wall plaques, or reception posters.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Misspelling uppercase letters, hyphens, or underscores in your network SSID, which prevents phones from locating the wireless access point.',
        'Putting your private home or office admin WiFi password on public plaques instead of enabling your router’s isolated guest network.',
        'Printing glossy laminated table cards directly under bright spotlights where harsh glare hides the QR finder eyes from smartphone cameras.',
        'Forgetting to reprint your framed sign after updating your router password or replacing wireless mesh hardware.',
      ],
    },
    faqs: [
      {
        q: 'Do iPhone and Android cameras join WiFi QR codes automatically?',
        a: 'Yes. Modern iOS and Android camera apps recognize standard WIFI: QR payloads natively and show a one-tap Join Network prompt.',
      },
      {
        q: 'Is my WiFi password uploaded to QRBloom servers?',
        a: 'Never. QRBloom generates the WiFi QR matrix locally inside your browser, so your SSID and password stay strictly on your device.',
      },
      {
        q: 'Does a WiFi QR code work when mobile data is turned off?',
        a: 'Yes. Because credentials live inside the static QR code, phones decode the network details offline and connect immediately.',
      },
      {
        q: 'What happens if I change my guest WiFi password later?',
        a: 'Static QR codes cannot update remotely, so simply generate and print a fresh WiFi QR code whenever you rotate your router passphrase.',
      },
    ],
    relatedLinks: [
      { to: '/pdf-menu-qr-code-generator', label: 'Tabletop PDF Menu QR Builder' },
      { to: '/location-qr-code-generator', label: 'Venue Map Pin QR Studio' },
      { to: '/google-review-qr-code-generator', label: 'Counter Google Review QR' },
      { to: '/url-qr-code-generator', label: 'Guest Portal URL QR Maker' },
    ],
    templatesCta: {
      heading: 'Style Guest WiFi Signs in Seconds',
      description:
        'Pick from clean cafe table cards, high-contrast palettes, and Scan for WiFi frames.',
      buttonLabel: 'Explore WiFi QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'wifi-qr-code-guide',
      label: 'Read Guide: How to Share WiFi Safely with QR Codes',
    },
  },

  {
    path: '/whatsapp-qr-code-generator',
    qrType: 'whatsapp',
    badge: 'Direct wa.me Chat · Pre-Filled Text',
    shortLabel: 'WhatsApp QR Studio',
    h1: 'WhatsApp QR Code Generator',
    seoTitle: 'WhatsApp QR Code Generator – Business & Chat Link | QRBloom',
    metaDescription:
      'Free WhatsApp QR code generator to make a QR code for WhatsApp chat link or WhatsApp Business QR code with pre-filled messages. Export PNG, SVG, or PDF.',
    subtitle:
      'Our free WhatsApp QR code generator turns storefront signs, flyers, business cards, and product packaging into a scannable QR code for WhatsApp chat links or a branded WhatsApp Business QR code with a custom pre-filled message.',
    howTo: {
      heading: 'How to Create a QR Code for a WhatsApp Chat Link',
      intro:
        'Use this WhatsApp QR code generator to launch direct customer chats on WhatsApp Messenger or build a WhatsApp Business QR code in four quick browser steps:',
      steps: [
        'Enter your active WhatsApp phone number including the full international country code (such as +1, +44, +91, or +92) without extra leading zeros.',
        'Write an optional Pre-filled Message like "Hi! I scanned your storefront flyer and want to request a quote" so customers never stare at a blank chat.',
        'Customize dot styles, emerald green corner eyes, or a WhatsApp center icon and add a clear label frame such as "Chat on WhatsApp".',
        'Verify the Live Auto-Scan Check passes, scan with your phone to confirm the exact chat opens, and download PNG, SVG, or A4 PDF.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a WhatsApp Business QR Code',
      intro:
        'Mobile shoppers prefer sending a quick message over waiting on hold—making a QR code for WhatsApp chat link powerful across everyday small business touchpoints:',
      examples: [
        {
          title: 'Storefront Windows & Closed Signs',
          description:
            'Let evening pedestrians scan a WhatsApp Business QR code window sticker after closing hours to ask about stock availability, sizing, or pickup reservations.',
        },
        {
          title: 'Product Packaging & Box Inserts',
          description:
            'Help unboxing buyers scan a QR code for WhatsApp chat link to reach warranty support, exchange desks, or reorder assistance directly from printed thank-you cards.',
        },
        {
          title: 'Real Estate & Local Service Vehicles',
          description:
            'Place large vector QR decals on yard signs, van doors, and brochures so prospects message your agent immediately with the listing name pre-filled.',
        },
        {
          title: 'Takeout Flyers & Catering Menus',
          description:
            'Route hungry customers straight to your order desk with a starter catering inquiry message ready to personalize and hit send.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Tag Offline Channels in Greeting Text',
          description:
            'Adjust your pre-filled message slightly for flyers, receipts, or trade booths so your support team immediately sees which channel drove the chat.',
        },
        {
          title: 'Double-Check Your Country Code',
          description:
            'Always test your international dialing prefix on both Android and iOS cameras before sending box inserts or yard banners to print.',
        },
        {
          title: 'Pair With an Action Label Frame',
          description:
            'Wrap your QR in a clear label like "Message on WhatsApp" so customers know scanning starts a chat rather than loading a generic webpage.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Omitting the country code or leaving a local trunk zero after the prefix, which breaks wa.me phone routing across international travelers.',
        'Putting a landline number without an active WhatsApp Business account linked to it.',
        'Writing a three-paragraph pre-filled greeting that creates dense dot grids and forces tiny print codes to fail autofocus.',
        'Placing a center WhatsApp sticker while leaving error correction set low at L instead of Q or H.',
      ],
    },
    faqs: [
      {
        q: 'Does a WhatsApp QR code require WhatsApp Business?',
        a: 'No. Static wa.me links work smoothly with both regular WhatsApp Messenger and WhatsApp Business accounts.',
      },
      {
        q: 'Can customers edit the pre-filled message before sending?',
        a: 'Yes. Scanning opens the chat window with your starter message typed in the box, and the user taps Send when ready.',
      },
      {
        q: 'Do QRBloom WhatsApp QR codes expire or limit scans?',
        a: 'Never. Your direct wa.me link lives permanently inside the QR pattern with unlimited free scans.',
      },
      {
        q: 'How should I format my phone number?',
        a: 'Include your country code plus full mobile digits (for example +15551234567). QRBloom strips spaces and dashes cleanly.',
      },
    ],
    relatedLinks: [
      { to: '/phone-qr-code-generator', label: 'Direct Phone Call QR Builder' },
      { to: '/sms-qr-code-generator', label: 'Pre-Filled SMS QR Studio' },
      { to: '/telegram-qr-code-generator', label: 'Telegram Chat QR Creator' },
      { to: '/instagram-qr-code-generator', label: 'Instagram Profile QR Maker' },
    ],
    templatesCta: {
      heading: 'Design Branded WhatsApp Counter Cards',
      description:
        'Load ready-made emerald palettes, center stickers, and call-to-action frames in one click.',
      buttonLabel: 'Explore WhatsApp QR Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'how-to-make-a-whatsapp-qr-code',
      label: 'Read Guide: Making High-Converting WhatsApp QR Codes',
    },
  },

  {
    path: '/upi-qr-code-generator',
    qrType: 'upi',
    badge: 'GPay · PhonePe · Paytm · BHIM Ready',
    shortLabel: 'UPI Payment QR Studio',
    h1: 'UPI QR Code Generator',
    seoTitle: 'UPI QR Code Generator Free for Shops & Amount | QRBloom',
    metaDescription:
      'Use our UPI QR code generator free to build a UPI QR code for shop counters or create UPI QR code with amount for GPay, PhonePe, and Paytm. No fees.',
    subtitle:
      'Use this UPI QR code generator free inside your browser to build a clean UPI QR code for shop counters or create UPI QR code with amount pre-filled—supporting Google Pay, PhonePe, Paytm, and BHIM using the official upi://pay specification.',
    howTo: {
      heading: 'How to Create a UPI QR Code for Shop Counters or With Amount',
      intro:
        'Build a clean QR code for payment shop desks or invoices in four browser-private steps with zero third-party payment aggregator commissions:',
      steps: [
        'Enter your verified UPI ID / Virtual Payment Address (such as yourshop@okaxis or name@ybl) along with your official Payee or Merchant Name.',
        'Leave Amount in INR blank for an open UPI QR code for shop counters, or enter a fixed rupee total and note to create UPI QR code with amount for set bills.',
        'Open Customize Design to pick high-contrast dark dot colors, custom corner frames, and a clean "Pay via UPI" banner frame.',
        'Verify the auto-scan test, complete a ₹1 test transfer across two UPI apps to confirm the verified bank name, and export PNG, SVG, or A4 PDF.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a UPI QR Code for Payment Shop Counters & Invoices',
      intro:
        'Direct static upi://pay codes eliminate manual VPA typing errors across physical shop counters, freelancers, and digital billing:',
      examples: [
        {
          title: 'Retail Counters & Acrylic Standees',
          description:
            'Display an open-amount UPI QR code for shop counters at checkout desks so buyers scan with any NPCI app and enter their bill total directly.',
        },
        {
          title: 'Freelance Invoices & Fixed-Price Orders',
          description:
            'Create UPI QR code with amount and invoice number pre-filled in the note so clients and parcel recipients settle exact rupee totals in seconds.',
        },
        {
          title: 'Cafes, Delivery Bags & Pop-Up Stalls',
          description:
            'Attach a waterproof laminated QR code for payment shop cash boxes, takeaway parcels, or weekend market booths for fast contactless checkout.',
        },
        {
          title: 'Community Events & Tuition Desks',
          description:
            'Collect fixed registration fees, workshop dues, or charity contributions with clear transaction notes to simplify reconciliation.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Always Run a ₹1 Live Verification',
          description:
            'Test printed artwork using Google Pay and PhonePe before displaying it at scale so you confirm the verified bank payee name matches cleanly.',
        },
        {
          title: 'Preserve Quiet Margins Around Edges',
          description:
            'Never trim acrylic frames or stick tape close to the white border around the QR square, as payment apps require intact quiet zones.',
        },
        {
          title: 'Keep High Error Correction With Badges',
          description:
            'Whenever placing your brand logo at the center, keep Error Correction at Q or H so worn counter cards still read swiftly.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Misspelling a single character or bank handle suffix in your VPA address, routing or failing payments at checkout.',
        'Printing a fixed INR amount on a general storefront counter sign where customers purchase items of varying prices.',
        'Using faint pastel dots on colored acrylic standees that fail low-light evening phone autofocus.',
        'Uploading a low-resolution screenshot to print shops instead of exporting crisp vector SVG or 2048px PNG from QRBloom.',
      ],
    },
    faqs: [
      {
        q: 'Which apps work with QRBloom UPI QR codes?',
        a: 'Every NPCI-compliant app—including Google Pay, PhonePe, Paytm, BHIM, Amazon Pay, and Indian bank mobile apps—supports standard upi://pay codes.',
      },
      {
        q: 'Does QRBloom charge any commission on UPI transactions?',
        a: 'No. Funds transfer directly from the customer’s bank to your linked UPI ID with zero platform fees or intermediaries.',
      },
      {
        q: 'Should I set a fixed amount or leave it blank?',
        a: 'Leave Amount blank for general counter signs where totals vary, and fill it in for fixed-price invoices, tickets, or donation tiers.',
      },
      {
        q: 'Is my UPI ID saved on any server?',
        a: 'No. QRBloom builds the payment QR string locally inside your browser and never stores your banking or VPA details.',
      },
    ],
    relatedLinks: [
      { to: '/paypal-qr-code-generator', label: 'Global PayPal Checkout QR' },
      { to: '/google-review-qr-code-generator', label: 'Google Review Counter QR' },
      { to: '/pdf-menu-qr-code-generator', label: 'Digital Menu PDF QR Tool' },
      { to: '/whatsapp-qr-code-generator', label: 'Order Confirmation WhatsApp QR' },
    ],
    templatesCta: {
      heading: 'Style Clean UPI Counter Standees',
      description:
        'Pick crisp dark-on-white templates and "Pay here" frames ready for checkout desks.',
      buttonLabel: 'Explore UPI Payment Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'how-to-create-upi-qr-code',
      label: 'Read Guide: Creating Branded UPI Payment QR Codes',
    },
  },

  {
    path: '/vcard-qr-code-generator',
    qrType: 'vcard',
    badge: 'One-Tap Contact Save · iOS & Android',
    shortLabel: 'vCard Contact QR Studio',
    h1: 'vCard QR Code Generator',
    seoTitle: 'vCard QR Code Generator – Digital Business Card Free | QRBloom',
    metaDescription:
      'Use our vCard QR code generator to build a digital business card QR code free with phone, email, company, and portfolio URL. Export SVG or PNG.',
    subtitle:
      'QRBloom’s vCard QR code generator lets you build an offline digital business card QR code free—storing your name, phone, email, job title, company, and portfolio link on paper cards, conference badges, or resumes.',
    howTo: {
      heading: 'How to Create a Digital Business Card QR Code Free',
      intro:
        'Use our vCard QR code generator to turn your contact information into a permanent, subscription-free digital business card QR code in four browser steps:',
      steps: [
        'Enter your First Name and Last Name plus essential Mobile Phone and Email fields in the vCard contact form above.',
        'Add optional Company, Job Title, Website or Freelancer Portfolio URL, and Office Address details—leaving unused fields blank to keep the grid spacious.',
        'Open Customize Design to apply your brand dot style, custom corner eye colors, or a subtle center monogram with H error correction.',
        'Verify the auto-scan test passes, scan once with your phone to inspect the Add to Contacts preview, and export vector SVG or crisp PNG.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a vCard & Digital Business Card QR Code',
      intro:
        'Static vCard codes from our vCard QR code generator work reliably inside convention halls, airplanes, and client offices where mobile reception is weak:',
      examples: [
        {
          title: 'Minimalist Paper Business Cards',
          description:
            'Print a crisp vector digital business card QR code free on the back of textured card stock so new leads save your contact details in one tap without typing.',
        },
        {
          title: 'Conference Lanyards & Name Badges',
          description:
            'Event speakers and exhibitors display badge codes so attendees capture contact info rapidly between busy networking sessions.',
        },
        {
          title: 'Resumes & Freelancer Portfolios',
          description:
            'Add a compact QR code for freelancer portfolio links alongside your vCard contact details right on your CV header so recruiters save your number and live work together.',
        },
        {
          title: 'Presentation Outro Slides & Booths',
          description:
            'Drop a high-contrast vCard QR on your final keynote slide so audience members save your contact card from across the room.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Keep Physical Print At Least 2.5 cm Wide',
          description:
            'Contact cards contain more data than short links, so giving the printed square at least 2.5 × 2.5 cm ensures fast autofocus.',
        },
        {
          title: 'Export Vector SVG for Business Cards',
          description:
            'Send scalable SVG artwork to your print designer or Canva file so small dots stay sharp on matte or coated 350gsm card stock.',
        },
        {
          title: 'Include Essential Fields Only',
          description:
            'Trimming extra long street notes keeps modules larger and easier for older smartphone cameras to lock onto in warm event lighting.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Shrinking a dense full-address vCard code below 1.8 cm in the corner of a busy business card layout.',
        'Including a long tracking query URL inside the Website field, unnecessarily inflating the QR dot grid density.',
        'Printing light gray or gold foil dots on dark card stock without testing autofocus across multiple camera apps.',
        'Paying recurring monthly fees for hosted digital cards when static vCard 3.0 works offline permanently.',
      ],
    },
    faqs: [
      {
        q: 'Do contacts need an app to scan a vCard QR code?',
        a: 'No. Both the built-in iPhone Camera app and Android cameras decode vCard 3.0 strings natively and offer a one-tap Save Contact sheet.',
      },
      {
        q: 'Does a vCard QR code work offline without internet?',
        a: 'Yes. Your contact details are embedded right inside the QR modules, so saving works even without WiFi or cellular reception.',
      },
      {
        q: 'Can I update a printed vCard QR if I change phone numbers?',
        a: 'Static vCard QR codes cannot be edited remotely once printed. For changeable info, link a URL QR code to your live web bio page.',
      },
      {
        q: 'Is my personal contact info stored by QRBloom?',
        a: 'Never. Everything encodes locally in your browser memory and leaves zero personal records on external servers.',
      },
    ],
    relatedLinks: [
      { to: '/email-qr-code-generator', label: 'Direct Email Contact QR' },
      { to: '/phone-qr-code-generator', label: 'Tap-to-Call Phone QR' },
      { to: '/social-media-qr-code-generator', label: 'Social Profile QR Studio' },
      { to: '/location-qr-code-generator', label: 'Office Map Pin QR Tool' },
    ],
    templatesCta: {
      heading: 'Browse Business Card QR Templates',
      description:
        'Start from clean corporate palettes, rounded dots, and monogram frames for print cards.',
      buttonLabel: 'Explore vCard QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'vcard-qr-code-for-business-cards',
      label: 'Read Guide: Designing Scannable Business Card QR Codes',
    },
  },

  {
    path: '/url-qr-code-generator',
    qrType: 'url',
    badge: 'Permanent Static Links · SVG, PNG & PDF',
    shortLabel: 'URL QR Studio',
    h1: 'URL QR Code Generator',
    seoTitle: 'Free URL QR Code Generator With Logo Online | QRBloom',
    metaDescription:
      'Create a URL QR code or QR code with logo free. Add logo to QR code online for websites, product packaging, and portfolios—export PNG, SVG, or PDF.',
    subtitle:
      'Create a permanent static URL QR code or custom QR code with logo free directly in your browser. Add logo to QR code online for websites, small business flyers, freelancer portfolios, and product packaging with zero expiration or redirect locks.',
    howTo: {
      heading: 'How to Create a URL QR Code & Add Logo to QR Code Online',
      intro:
        'Convert any live web address into a branded static QR code with logo free in four quick browser steps with zero login:',
      steps: [
        'Paste your complete destination web address (starting with https://) into the Website URL box above—the preview updates immediately as you type.',
        'Open Customize Design to add logo to QR code online via PNG/SVG upload or built-in stickers, plus pick dot shapes, corner eye colors, gradients, and frames.',
        'Watch the live contrast ratio and auto-scan badge confirm "Scan test passed" before choosing your target resolution.',
        'Download crisp PNG up to 4000px for digital slides, scalable vector SVG for product packaging proofs, or ready-to-print A4 PDF sheets.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a Branded URL QR Code With Logo',
      intro:
        'Direct website QR codes bridge physical print materials and digital customer journeys for small businesses, creators, and retail brands:',
      examples: [
        {
          title: 'QR Code for Product Packaging & Unboxing',
          description:
            'Print a crisp QR code for product packaging straight on labels and inserts to share setup manuals, batch ingredients, warranty forms, or care videos.',
        },
        {
          title: 'Freelancer Portfolios & Print Flyers',
          description:
            'Create a QR code for a freelancer portfolio, CV, or local business flyer so prospective clients launch your live work samples in one scan.',
        },
        {
          title: 'Restaurant Tables & Retail Shelves',
          description:
            'Link shelf talkers or dining cards directly to online ordering portals, seasonal catalogs, or digital gift card stores.',
        },
        {
          title: 'Classroom Handouts & Museums',
          description:
            'Direct students and gallery guests to interactive web simulations, primary source archives, or multi-language audio guides.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Always Include the https:// Prefix',
          description:
            'Starting links with https:// guarantees iOS and Android camera apps open your address directly as a clickable webpage.',
        },
        {
          title: 'Keep Destination URLs Concise',
          description:
            'Trimming long unused tracking queries creates larger, cleaner QR dots that scan quickly from greater distances on posters.',
        },
        {
          title: 'Protect Logo Clearance & Contrast',
          description:
            'When you add logo to QR code online, keep the center emblem around 18–22% width with white margin padding and Level Q or H error correction.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Using a third-party trial shortlink that expires or shows interstitial ads after 14 days on printed packaging.',
        'Typoing a missing slash or broken slug without scanning the final exported PNG or PDF once before bulk printing.',
        'Forgetting to add mobile-responsive landing pages, causing scanners to land on tiny unzoomed desktop layouts.',
        'Applying low-contrast light dots over busy photographic flyer backgrounds without placing a solid white card behind the QR.',
      ],
    },
    faqs: [
      {
        q: 'Do URL QR codes created on QRBloom ever expire?',
        a: 'No. Your exact URL is encoded directly into the QR modules without any middleman redirect server, so it works as long as your page stays live.',
      },
      {
        q: 'Can I track scans with Google Analytics?',
        a: 'Yes. Append UTM parameters using QRBloom’s UTM Link Builder before generating your static URL QR code to track offline traffic cleanly.',
      },
      {
        q: 'What is the best file format for printing URL QR codes?',
        a: 'Export SVG for graphic design tools and large banners, or high-resolution PNG/PDF for flyers, product packaging boxes, and stickers.',
      },
      {
        q: 'Can I make a QR code with logo free online?',
        a: 'Yes. Use Customize Design to add logo to QR code online via PNG/SVG upload or built-in vector stickers—QRBloom automatically keeps error correction high and clears a safe center cutout.',
      },
    ],
    relatedLinks: [
      { to: '/pdf-menu-qr-code-generator', label: 'PDF Document & Menu QR' },
      { to: '/youtube-qr-code-generator', label: 'YouTube Video QR Studio' },
      { to: '/app-store-qr-code-generator', label: 'Mobile App Store QR Tool' },
      { to: '/text-qr-code-generator', label: 'Offline Plain Text QR' },
    ],
    templatesCta: {
      heading: 'Style Website QR Codes in One Click',
      description:
        'Explore curated brand gradients, rounded dots, and Scan Me frames in our templates gallery.',
      buttonLabel: 'Explore URL QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'static-vs-dynamic-qr-codes',
      label: 'Read Guide: Why Static URL QR Codes Never Expire',
    },
  },

  {
    path: '/telegram-qr-code-generator',
    qrType: 'telegram',
    badge: 't.me Direct Link · Channels & Groups',
    shortLabel: 'Telegram QR Code Generator',
    h1: 'Telegram QR Code Generator',
    seoTitle: 'Free Telegram QR Code Generator (Chat/Group) | QRBloom',
    metaDescription:
      'Create a free Telegram QR code for your username, channel, or invite link so followers join chats in one scan. Export PNG, SVG, or PDF.',
    subtitle:
      'A Telegram QR code turns flyers, packaging, event slides, and social banners into instant t.me links—connecting users directly to your public handle, support bot, broadcast channel, or private group invite.',
    howTo: {
      heading: 'How to Create a Telegram QR Code',
      intro:
        'Connect offline readers directly to your Telegram profile, broadcast channel, or community group in four quick steps inside your browser:',
      steps: [
        'Enter your public @username, channel handle (such as @qrbloom_support), or full https://t.me/+ invite link into the Telegram input above.',
        'Open Customize Design below to pick Telegram-friendly blue dots, custom corner eyes, or upload a crisp center brand emblem.',
        'Add a recognizable frame prompt such as "Join Telegram" or "Message Support" so people know exactly what scanning opens.',
        'Check that the Live Auto-Scan Check reads "Scan test passed", then export high-resolution PNG, scalable vector SVG, or A4 PDF.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a Telegram QR Code',
      intro:
        'Community builders, support desks, and creators place Telegram QR codes wherever followers want quick updates without searching usernames:',
      examples: [
        {
          title: 'Meetup Slides & Tech Conferences',
          description:
            'Display a bold Telegram QR on stage welcome slides so attendees immediately join your event announcement channel or Q&A chat.',
        },
        {
          title: 'Creator Merch & Product Inserts',
          description:
            'Print compact stickers inside shipping boxes inviting buyers to join VIP release alerts or community troubleshooting groups.',
        },
        {
          title: 'Campus Clubs & Study Communities',
          description:
            'Post flyers on bulletin boards linking students directly to club sign-up chats, hackathon updates, or homework help bots.',
        },
        {
          title: 'Customer Support & Order Desks',
          description:
            'Give clients a direct support bot or service desk handle on receipts and warranties for fast file and screenshot sharing.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Keep Public Usernames Consistent',
          description:
            'Using your stable @handle rather than a temporary invite hash prevents printed posters from breaking if an invite expires.',
        },
        {
          title: 'Test Group Invite Privacy Settings',
          description:
            'Scan private t.me/+ invite links from an unjoined test account to verify admin approval or link expiration settings behave cleanly.',
        },
        {
          title: 'Maintain Crisp Contrast on Blue Palettes',
          description:
            'Deep royal blue or slate-navy modules over bright white frames scan far faster than pale sky-blue ink in indoor venues.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Typing your display profile title with spaces instead of your exact Telegram @username or t.me URL slug.',
        'Printing a single-use or time-limited group invite link on permanent packaging cards or storefront posters.',
        'Shrinking slide-deck QR codes too small for back-row attendees to scan cleanly from across a conference hall.',
        'Skipping high error correction (Q or H) after dropping a logo icon into the middle of the pattern.',
      ],
    },
    faqs: [
      {
        q: 'Can I make a QR code for a private Telegram group invite?',
        a: 'Yes. Paste the full https://t.me/+... invite URL generated inside your Telegram group settings directly into the input box.',
      },
      {
        q: 'Will scanning open the Telegram app automatically?',
        a: 'On iOS and Android devices with Telegram installed, t.me links prompt or launch straight inside the Telegram mobile app.',
      },
      {
        q: 'Does a Telegram QR code work for bots and channels too?',
        a: 'Yes. Any public @bot, @channel, or user handle formats into a standard https://t.me/ link automatically.',
      },
      {
        q: 'Are there scan limits or tracking redirects on QRBloom?',
        a: 'No. Your t.me link lives directly inside the static QR matrix with no QRBloom redirect tracking. Tracked Dynamic QR scan caps apply only if you opt into a Dynamic QR link.',
      },
    ],
    relatedLinks: [
      { to: '/whatsapp-qr-code-generator', label: 'WhatsApp Chat QR Studio' },
      { to: '/social-media-qr-code-generator', label: 'All Social Media QR Studio' },
      { to: '/sms-qr-code-generator', label: 'Direct SMS Message QR' },
      { to: '/url-qr-code-generator', label: 'Community Link URL QR' },
    ],
    templatesCta: {
      heading: 'Style Community & Messaging QR Codes',
      description:
        'Pick crisp blue palettes, rounded eye frames, and call-to-action banners in one click.',
      buttonLabel: 'Explore Messaging QR Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'how-to-make-a-whatsapp-qr-code',
      label: 'Read Guide: Messaging QR Best Practices',
    },
  },

  {
    path: '/zoom-meeting-qr-code-generator',
    qrType: 'meeting',
    badge: 'Zoom · Google Meet · Microsoft Teams',
    shortLabel: 'Zoom & Meeting QR Code Generator',
    h1: 'Zoom and Meeting QR Code Generator',
    seoTitle: 'Free Zoom & Google Meet QR Code Generator | QRBloom',
    metaDescription:
      'Create a free Zoom and Google Meet QR code for virtual meetings, classrooms, and Teams invites so attendees join in one quick phone scan.',
    subtitle:
      'A Zoom and meeting QR code turns hybrid conference rooms, printed agendas, and classroom slides into instant join links for Zoom, Google Meet, and Microsoft Teams—so attendees join on mobile without typing long meeting IDs.',
    howTo: {
      heading: 'How to Create a Zoom or Meeting QR Code',
      intro:
        'Build a scannable video call badge for conference rooms, hybrid classrooms, or webinar flyers in four quick browser steps:',
      steps: [
        'Pick Zoom, Google Meet, Microsoft Teams, or Other Link using the Video Platform switcher inside the generator card.',
        'Paste your full invite URL or type your numeric Zoom Room ID (or Google Meet abc-defg-hij code) so QRBloom formats the direct join URL.',
        'Style your QR code with clean dark modules, a recognizable "Join Meeting" label frame, and optional company logo with H error correction.',
        'Verify the Live Auto-Scan Check reads "Scan test passed", then export high-res PNG for slide decks or A4 PDF for printed room agendas.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a Meeting QR Code',
      intro:
        'Removing manual passcode and meeting-ID typing saves precious minutes at the start of workshops, classes, and hybrid check-ins:',
      examples: [
        {
          title: 'Hybrid Conference Rooms & Agendas',
          description:
            'Print a room’s recurring video bridge QR on tabletop placards or daily schedules so in-room participants join screen sharing silently.',
        },
        {
          title: 'University Lectures & Study Groups',
          description:
            'Display a Zoom or Google Meet QR on lecture hall screens so remote-access or review session links reach students in one scan.',
        },
        {
          title: 'Telehealth & Virtual Reception Desks',
          description:
            'Place appointment check-in cards at clinic lobbies or handouts for follow-up virtual consultations from home.',
        },
        {
          title: 'Printed Event Programs & Webinars',
          description:
            'Add a meeting QR to physical seminar booklets so attendees can connect to breakout rooms or live Q&A streams on their phones.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Include Passcode Parameters When Needed',
          description:
            'Pasting the complete Zoom ?pwd= invite link lets participants enter smoothly with one tap while still respecting waiting-room controls.',
        },
        {
          title: 'Label Date & Time Beneath the Frame',
          description:
            'Printed flyers should pair the QR with the session day, timezone, and host name so guests know when the room opens.',
        },
        {
          title: 'Size Projector QR Codes Generously',
          description:
            'When showing meeting links on presentation slides or TV screens, export 2048px PNG or SVG so back-row phones focus quickly.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Typing a personal meeting room ID without checking whether waiting rooms or passcodes block unauthenticated scans.',
        'Sharing an expired one-time calendar room link on permanent wall signage inside an office conference room.',
        'Displaying tiny low-resolution QR thumbnails in slide corners that blur when projected onto large classroom walls.',
        'Leaving high glare on glossy conference room door signs directly under fluorescent ceiling panels.',
      ],
    },
    faqs: [
      {
        q: 'Which video platforms does this QR generator support?',
        a: 'It formats Zoom, Google Meet, Microsoft Teams, and any custom Webex or Jitsi meeting URL cleanly.',
      },
      {
        q: 'Can I enter just a Zoom Meeting ID or Google Meet code?',
        a: 'Yes. Select Zoom or Google Meet and enter your room ID or code—QRBloom builds the official join URL automatically.',
      },
      {
        q: 'Does scanning launch the Zoom or Meet mobile app?',
        a: 'Yes. On smartphones with Zoom, Google Meet, or Teams installed, scanning opens the app directly into the meeting room prompt.',
      },
      {
        q: 'Are meeting links stored on QRBloom servers?',
        a: 'Never. Private room URLs and meeting passcodes stay strictly inside your browser while encoding.',
      },
    ],
    relatedLinks: [
      { to: '/event-qr-code-generator', label: 'Calendar Event QR Builder' },
      { to: '/wifi-qr-code-generator', label: 'Conference WiFi QR Studio' },
      { to: '/url-qr-code-generator', label: 'Webinar Page URL QR' },
      { to: '/vcard-qr-code-generator', label: 'Speaker vCard QR Maker' },
    ],
    templatesCta: {
      heading: 'Style Clean Webinar & Meeting Badges',
      description:
        'Apply crisp corporate palettes and bold scan frames to slides and printed schedules.',
      buttonLabel: 'Explore Event & Meeting Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'how-to-create-a-qr-code-for-free',
      label: 'Read Guide: Creating Permanent Static Link QR Codes',
    },
  },

  {
    path: '/paypal-qr-code-generator',
    qrType: 'paypal',
    badge: 'PayPal.Me Checkout · Multi-Currency',
    shortLabel: 'PayPal QR Code Generator',
    h1: 'PayPal QR Code Generator',
    seoTitle: 'Free PayPal QR Code Generator (PayPal.Me) | QRBloom',
    metaDescription:
      'Generate a free PayPal QR code from your PayPal.Me username or checkout link with optional fixed amount and currency. Export SVG, PNG, or PDF.',
    subtitle:
      'A PayPal QR code connects buyers, clients, and supporters straight to your PayPal.Me profile or checkout link—supporting optional preset amounts and USD, EUR, GBP, CAD, or AUD currencies without platform markups.',
    howTo: {
      heading: 'How to Create a PayPal QR Code',
      intro:
        'Turn your PayPal.Me handle or hosted checkout link into a scannable counter sign, invoice badge, or tip jar card in four steps:',
      steps: [
        'Enter your PayPal.Me username (for example qrbloom) or paste a full PayPal checkout URL into the form above.',
        'Leave Amount blank for open tips and donations, or specify an exact Amount and select your Currency (USD, EUR, GBP, CAD, or AUD).',
        'Customize dot shapes, crisp navy-blue colors, and an informative action frame such as "Pay with PayPal" or "Leave a Tip".',
        'Verify the auto-scan test passes, scan once with a phone to confirm your verified PayPal profile opens, and export PNG, SVG, or A4 PDF.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a PayPal QR Code',
      intro:
        'Scannable PayPal.Me badges remove awkward username spelling checks wherever customers pay or tip internationally:',
      examples: [
        {
          title: 'Freelance Invoices & Design Proposals',
          description:
            'Add a fixed-amount PayPal QR beside payment terms on PDF invoices so international clients settle retainers in seconds.',
        },
        {
          title: 'Craft Booths, Markets & Food Trucks',
          description:
            'Display an open-amount laminated PayPal standee beside card readers for shoppers who prefer paying from their PayPal balance.',
        },
        {
          title: 'Artist Tip Jars & Live Busking Signs',
          description:
            'Let street musicians, tour guides, and salon stylists accept cashless tips effortlessly from tourists carrying international cards.',
        },
        {
          title: 'Nonprofit Fundraisers & Club Dues',
          description:
            'Print crisp flyer codes preset to a suggested donation tier so supporters contribute right from event tables.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Verify Your PayPal.Me Link First',
          description:
            'Confirm your handle is active in your PayPal account settings and displays your preferred business name before printing counter signs.',
        },
        {
          title: 'Leave Amount Blank for Flexible Sales',
          description:
            'Omit the fixed amount for general checkout counters and tip jars so buyers can enter any custom total comfortably.',
        },
        {
          title: 'Use High Contrast for Booth Lighting',
          description:
            'Deep navy or pure black modules on white cardstock guarantee swift camera reads at outdoor pop-up stalls and night markets.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Entering your account login email instead of your actual PayPal.Me handle or PayPal checkout link.',
        'Selecting the wrong three-letter currency code for international invoices with fixed preset totals.',
        'Forgetting to test the printed PayPal QR code once with a real phone camera before packing for a weekend market.',
        'Adding oversized center logos that crowd quiet margins without keeping Error Correction set to Q or H.',
      ],
    },
    faqs: [
      {
        q: 'Does QRBloom take any fee from PayPal QR payments?',
        a: 'No. Your QR code links directly to your official PayPal.Me or PayPal checkout URL with zero extra commissions from QRBloom.',
      },
      {
        q: 'Can I pre-fill a specific amount and currency?',
        a: 'Yes. Enter any decimal amount and pick USD, EUR, GBP, CAD, or AUD—QRBloom builds the exact PayPal.Me/handle/amountCurrency URL.',
      },
      {
        q: 'Can buyers pay without typing my username?',
        a: 'Yes. Scanning opens your PayPal.Me profile directly so payers just confirm the total and tap Pay.',
      },
      {
        q: 'Are PayPal QR codes from QRBloom permanent?',
        a: 'Yes. Static PayPal.Me links live inside the QR pattern forever as long as your PayPal.Me handle stays active.',
      },
    ],
    relatedLinks: [
      { to: '/upi-qr-code-generator', label: 'India UPI Payment QR Studio' },
      { to: '/crypto-wallet-qr-code-generator', label: 'Crypto Wallet QR Builder' },
      { to: '/url-qr-code-generator', label: 'Checkout Link URL QR' },
      { to: '/vcard-qr-code-generator', label: 'Freelancer vCard QR Maker' },
    ],
    templatesCta: {
      heading: 'Style Clean Checkout & Tip Standees',
      description:
        'Load navy-and-white payment frames, rounded modules, and crisp borders in one click.',
      buttonLabel: 'Explore Payment QR Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'static-vs-dynamic-qr-codes',
      label: 'Read Guide: Static vs Dynamic Payment QR Codes',
    },
  },

  {
    path: '/crypto-wallet-qr-code-generator',
    qrType: 'crypto',
    badge: 'BTC · ETH · SOL · LTC · USDT',
    shortLabel: 'Crypto Wallet QR Code Generator',
    h1: 'Crypto Wallet QR Code Generator',
    seoTitle: 'Free Crypto Wallet QR Code Generator (BTC/ETH) | QRBloom',
    metaDescription:
      'Create a free crypto wallet QR code for Bitcoin, Ethereum, Solana, Litecoin, or USDT addresses directly in your browser with zero tracking.',
    subtitle:
      'A crypto wallet QR code turns long hexadecimal or Base58 public receiving addresses for Bitcoin, Ethereum, Solana, Litecoin, and USDT into a scannable payment URI—preventing costly clipboard or typing mistakes.',
    howTo: {
      heading: 'How to Create a Crypto Wallet QR Code',
      intro:
        'Generate a clean, browser-private receiving QR code for desktop payouts, retail counters, or hardware wallet backups in four steps:',
      steps: [
        'Choose your Cryptocurrency Network (Bitcoin, Ethereum, Solana, Litecoin, or USDT ERC-20) from the selector above.',
        'Paste your exact public receiving Wallet Address and optionally specify a transfer Amount if requesting an exact payment.',
        'Open Customize Design to keep crisp square or rounded high-contrast modules so mobile wallet apps read long addresses effortlessly.',
        'Confirm the encoded URI text matches your public address character-for-character, verify the auto-scan test, and export PNG, SVG, or PDF.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a Crypto Wallet QR Code',
      intro:
        'Scanning a verified receiving QR code is vastly safer and faster than manually reading or texting 40-character wallet strings:',
      examples: [
        {
          title: 'Tech-Friendly Retail & Cafe Counters',
          description:
            'Place an acrylic receiving card beside the point of sale so customers scan straight from mobile Bitcoin or Lightning-ready wallets.',
        },
        {
          title: 'Creator Tip Jars & Open-Source Repos',
          description:
            'Share crisp PNG receiving badges on livestream overlays, README pages, or hardware projects for quick peer-to-peer tips.',
        },
        {
          title: 'Invoices & Cross-Border Freelance Payouts',
          description:
            'Attach an Ethereum, Solana, or USDT address QR to digital invoices so clients scan directly from hardware wallet companion apps.',
        },
        {
          title: 'Cold-Storage Public Deposit Cards',
          description:
            'Print your public deposit address (never your private seed phrase) onto laminated wallet cards for clean recurring deposits.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Verify First and Last Six Characters',
          description:
            'Always cross-check the decoded output inside the Encoded Data bar and inside your wallet scan preview before sending funds.',
        },
        {
          title: 'State the Exact Network on the Frame',
          description:
            'Label frames clearly (for example "Send BTC Only" or "USDT ERC-20") so senders never transfer tokens on an incompatible chain.',
        },
        {
          title: 'Stick to Crisp High-Contrast Modules',
          description:
            'Wallet addresses hold dense character strings; classic black-on-white square or slightly rounded dots decode fastest across wallet cameras.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Accidentally encoding a private key or mnemonic seed phrase instead of your public receiving wallet address.',
        'Mixing incompatible chains such as sending BEP-20 or TRC-20 USDT to an ERC-20 Ethereum address without labeling the network.',
        'Shrinking long crypto addresses below 2.5 cm wide or adding heavy decorative star dots that obscure dense character modules.',
        'Printing a QR code without scanning and verifying the decoded address inside your own wallet app first.',
      ],
    },
    faqs: [
      {
        q: 'Is my public wallet address stored by QRBloom?',
        a: 'Never. All crypto URI formatting and QR rendering execute strictly inside your browser with zero server logging or analytics of your address.',
      },
      {
        q: 'Which coins and networks are supported?',
        a: 'QRBloom formats BIP-21 / EIP-681 style URIs for Bitcoin (BTC), Ethereum (ETH), Solana (SOL), Litecoin (LTC), and USDT (ERC-20).',
      },
      {
        q: 'Should I put an amount in a general donation crypto QR?',
        a: 'Leave Amount blank for flexible donations and counter tips; fill in Amount only for fixed-price invoices.',
      },
      {
        q: 'Which dot style scans most reliably for long addresses?',
        a: 'Solid black Square or subtle Rounded dots on a clean white background give wallet cameras the fastest possible read.',
      },
    ],
    relatedLinks: [
      { to: '/paypal-qr-code-generator', label: 'PayPal Checkout QR Studio' },
      { to: '/upi-qr-code-generator', label: 'UPI Payment QR Builder' },
      { to: '/text-qr-code-generator', label: 'Plain Text Checksum QR' },
      { to: '/url-qr-code-generator', label: 'Storefront URL QR Maker' },
    ],
    templatesCta: {
      heading: 'Print Crisp Payment & Wallet Cards',
      description:
        'Start from clean monochrome or gold-on-charcoal presets built for instant wallet scans.',
      buttonLabel: 'Explore Wallet QR Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'qr-code-size-and-contrast-guide',
      label: 'Read Guide: Sizing High-Density QR Codes Safely',
    },
  },

  {
    path: '/event-qr-code-generator',
    qrType: 'event',
    badge: 'iCalendar VEVENT · Apple & Google Calendar',
    shortLabel: 'Event QR Code Generator',
    h1: 'Calendar Event QR Code Generator',
    seoTitle: 'Free Calendar Event QR Code Generator (iCal) | QRBloom',
    metaDescription:
      'Build a free calendar event QR code with date, start time, venue, and notes so guests save invitations to iPhone or Google Calendar in one scan.',
    subtitle:
      'A calendar event QR code embeds a complete iCalendar VEVENT schedule—title, date, start and end times, venue address, and description—so guests add weddings, classes, and meetups straight to their phone calendar in one scan.',
    howTo: {
      heading: 'How to Create a Calendar Event QR Code',
      intro:
        'Turn printed save-the-date cards, workshop flyers, and conference badges into one-tap calendar reminders in four quick browser steps:',
      steps: [
        'Enter your Event Title along with the event Date, Start Time, and End Time inside the calendar form above.',
        'Add the physical street Venue or virtual meeting link under Location, plus short agenda or dress-code notes in Description.',
        'Customize dot colors, elegant rounded or classy frames, and an inviting frame label such as "Save the Date" or "Add to Calendar".',
        'Verify the Live Auto-Scan Check reads "Scan test passed", scan with iOS and Android to inspect the calendar popup, and export SVG, PNG, or PDF.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a Calendar Event QR Code',
      intro:
        'One-scan VEVENT QR codes turn casual poster glances into scheduled smartphone calendar reminders before guests forget the date:',
      examples: [
        {
          title: 'Weddings & Save-the-Date Cards',
          description:
            'Print a subtle gold or navy VEVENT QR on invitation inserts so guests save the ceremony date, start time, and venue address cleanly.',
        },
        {
          title: 'Community Flyers & Live Concerts',
          description:
            'Let passersby scan street posters for art openings, farmers markets, or live shows and save reminders instantly.',
        },
        {
          title: 'School Parent Nights & Clinics',
          description:
            'Include event QR codes on school newsletters and appointment reminder cards so busy families never miss start times.',
        },
        {
          title: 'Workshops, Trade Shows & Conferences',
          description:
            'Place calendar QR codes beside keynote listings in printed conference booklets so attendees lock favorite sessions into their schedules.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Keep Descriptions Brief on Small Cards',
          description:
            'Short event summaries keep the VEVENT QR grid uncluttered so smartphone cameras focus rapidly on compact invitation inserts.',
        },
        {
          title: 'Include Full Venue Street Names',
          description:
            'Putting a complete street address in Location lets guests tap straight from their saved calendar event into turn-by-turn maps.',
        },
        {
          title: 'Export Vector SVG for Formal Stationery',
          description:
            'Print designers working on wedding stationery or heavy matte programs should export SVG so curves and corners stay razor sharp.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Confusing AM and PM start or end times when entering 24-hour clock fields before sending invitations to press.',
        'Stuffing multi-paragraph RSVP policies into Description, producing dense dot grids that struggle on textured invitation paper.',
        'Printing light pastel ink on cream cardstock without keeping high contrast between modules and background.',
        'Forgetting to test the VEVENT popup on both Apple Calendar and Google Calendar before printing full invitation batches.',
      ],
    },
    faqs: [
      {
        q: 'Do Apple Calendar and Google Calendar support VEVENT QR codes?',
        a: 'Yes. Modern iPhone and Android cameras recognize standard BEGIN:VCALENDAR / VEVENT QR strings and prompt to save the event directly.',
      },
      {
        q: 'Does a calendar event QR code require internet access to scan?',
        a: 'No. Because title, date, times, and location live inside the static QR matrix, guests can save events completely offline.',
      },
      {
        q: 'Can I include a Zoom or Google Meet URL in the Location field?',
        a: 'Yes. Pasting a video meeting link in Location lets attendees open the call directly from their saved calendar reminder.',
      },
      {
        q: 'What if the event time changes after printing?',
        a: 'Static VEVENT codes cannot update remotely. If schedules are tentative, pair a URL QR linking to a live event page instead.',
      },
    ],
    relatedLinks: [
      { to: '/location-qr-code-generator', label: 'Venue Map Location QR' },
      { to: '/zoom-meeting-qr-code-generator', label: 'Zoom & Meet Join QR' },
      { to: '/vcard-qr-code-generator', label: 'Host Contact vCard QR' },
      { to: '/url-qr-code-generator', label: 'RSVP Form URL QR Tool' },
    ],
    templatesCta: {
      heading: 'Explore Wedding & Event QR Templates',
      description:
        'Start from gold, floral-inspired rounded corners, and crisp Save the Date frames.',
      buttonLabel: 'Browse Event QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'print-ready-qr-codes-svg-vs-png',
      label: 'Read Guide: Best Print Formats for Event Flyers',
    },
  },

  {
    path: '/social-media-qr-code-generator',
    qrType: 'instagram',
    badge: '7 Social Platforms · Center Icons Included',
    shortLabel: 'Social Media QR Code Generator',
    h1: 'Social Media QR Code Generator',
    seoTitle: 'Free Social Media QR Code Generator (7 Apps) | QRBloom',
    metaDescription:
      'Create a free social media QR code for Instagram, YouTube, TikTok, Facebook, X, LinkedIn, or Snapchat with matching icons and crisp print exports.',
    subtitle:
      'Our social media QR code generator brings seven major social channels—Instagram, YouTube, Facebook, TikTok, X (Twitter), LinkedIn, and Snapchat—into one focused workspace with matching vector center icons and crisp SVG, PNG, and PDF downloads.',
    howTo: {
      heading: 'How to Create a Social Media QR Code',
      intro:
        'Turn storefronts, merch hangtags, business cards, and livestream screens into direct profile follows across seven platforms in four steps:',
      steps: [
        'Choose your channel tab above—Instagram, YouTube, Facebook, TikTok, X (Twitter), LinkedIn, or Snapchat—to tailor the profile URL formatter.',
        'Type your @handle or paste a full profile, video, page, or add-friend link; keep the center platform icon checked for instant visual trust.',
        'Open Customize Design below to match your creator palette using rounded dots, gradient presets, and a "Follow us" label frame.',
        'Check that the Live Auto-Scan Check reads "Scan test passed", test on your phone camera, and export crisp PNG, SVG, or printable A4 PDF.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a Social Media QR Code',
      intro:
        'Printing a direct handle QR code lets happy shoppers, viewers, and event guests follow you immediately without searching handles:',
      examples: [
        {
          title: 'TikTok & Instagram Retail Packaging',
          description:
            'Add a compact "Follow & Tag Us" QR inside unboxing boxes or apparel hangtags to spark user-generated reviews and social shares.',
        },
        {
          title: 'LinkedIn Badges for Conferences & CVs',
          description:
            'Print a crisp LinkedIn QR on printed resumes, conference lanyards, and speaker slides so recruiters connect in one tap.',
        },
        {
          title: 'Facebook & Snapchat Local Flyers',
          description:
            'Direct community event attendees and local boutique shoppers straight to your Facebook page updates or Snapchat handle.',
        },
        {
          title: 'X (Twitter) & YouTube Creator Streams',
          description:
            'Drop high-contrast channel codes onto podcast backdrops, merch booths, and printed program sheets for instant follows.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Best Results',
      items: [
        {
          title: 'Print Your Handle Text Under the QR',
          description:
            'Showing your readable @username beside the frame reassures wary scanners and helps distant passersby look you up manually.',
        },
        {
          title: 'Keep Center Icons Paired With Level H',
          description:
            'Whenever placing a social app emblem in the center, QRBloom sets Error Correction to H so covered middle modules recover cleanly.',
        },
        {
          title: 'Avoid Pastel Foreground Gradients',
          description:
            'Brand gradients look sharp when anchored with dark charcoal, deep navy, or rich berry hues on pure white backgrounds.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Entering your public display nickname with spaces instead of the actual profile @slug used in your account URL.',
        'Generating a single tiny sticker without testing whether the platform app opens cleanly on both iOS and Android cameras.',
        'Changing your social @username later without updating printed packaging, table tents, or business cards.',
        'Crowding multiple social QR badges right next to each other without white quiet margins between them.',
      ],
    },
    faqs: [
      {
        q: 'Which platforms are included in the Social Media QR workspace?',
        a: 'You can build dedicated QR codes for Instagram, YouTube, Facebook, TikTok, X (Twitter), LinkedIn, and Snapchat—each with an optional center icon.',
      },
      {
        q: 'Can I paste a specific TikTok video, LinkedIn post, or X thread URL?',
        a: 'Yes. Paste any full https:// URL for a specific post, reel, or video instead of a handle and QRBloom encodes it verbatim.',
      },
      {
        q: 'Do you also have standalone Instagram and YouTube pages?',
        a: 'Yes. Visit our dedicated Instagram QR and YouTube QR workspaces anytime for focused channel tools and tailored tutorials.',
      },
      {
        q: 'Are social media QR codes permanent and free?',
        a: 'Yes. Every code encodes your direct social profile URL statically in your browser with zero redirects or scan limits.',
      },
    ],
    relatedLinks: [
      { to: '/instagram-qr-code-generator', label: 'Dedicated Instagram QR Tool' },
      { to: '/youtube-qr-code-generator', label: 'Dedicated YouTube QR Tool' },
      { to: '/whatsapp-qr-code-generator', label: 'WhatsApp Chat QR Studio' },
      { to: '/vcard-qr-code-generator', label: 'Digital vCard QR Builder' },
    ],
    templatesCta: {
      heading: 'Try Vibrant Social QR Templates',
      description:
        'Load ready-made creator gradients, platform stickers, and Follow Us frames in one click.',
      buttonLabel: 'Explore Social QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'qr-code-for-social-media-profiles',
      label: 'Read Guide: Social Media Profile QR Best Practices',
    },
  },
  {
    path: '/google-form-qr-code-generator',
    qrType: 'googleform',
    badge: 'Google Form QR',
    shortLabel: 'Google Form QR',
    h1: 'Free Google Form QR Code Generator',
    subtitle:
      'Turn any Google Form or short forms.gle link into a crisp, scannable QR code for surveys, event check-ins, classroom quizzes, and customer feedback. Export PNG, SVG, or PDF with zero login.',
    seoTitle: 'Free Google Form QR Code Generator – Survey & RSVP | QRBloom',
    metaDescription:
      'Create a free Google Form QR code from any docs.google.com/forms or forms.gle link. Perfect for feedback forms, RSVPs, and classrooms. No login, no expiry.',
    howTo: {
      heading: 'How to Create a Google Form QR Code in Seconds',
      intro:
        'A static QR code pointing directly to your Google Form removes friction for anyone filling out a survey, registration sheet, or order request on their phone. Because QRBloom encodes your link locally inside your browser, there is no redirect middleman and no account sign-up required.',
      steps: [
        'Open your Google Form and click Send, then switch to the link icon. Copy either the full docs.google.com/forms URL or check "Shorten URL" to copy the cleaner forms.gle link.',
        'Paste that copied URL into the Google Form URL field above. Make sure the form permissions allow anyone with the link to respond if it is intended for public guests or customers.',
        'Customize the QR appearance with your brand colors, a rounded light card background, a center icon, or a clear label frame such as "Scan for Survey" or "Leave Feedback".',
        'Verify strong contrast and test the live preview with your phone camera, then download a high-resolution PNG for slides and screens or a vector SVG/PDF for printed flyers and table tents.',
      ],
    },
    whereToUse: {
      heading: 'Where to Use a Google Form QR Code',
      intro:
        'Google Form QR codes save time anywhere people would otherwise struggle to type a long random URL on a tiny mobile keyboard. They work across retail counters, offices, schools, and community events.',
      examples: [
        {
          title: 'Customer Feedback & Service Ratings',
          description:
            'Place a small laminated card at checkout desks, hotel rooms, or salon mirrors so customers can answer a 30-second satisfaction survey before leaving.',
        },
        {
          title: 'Event Check-Ins, RSVPs & Registrations',
          description:
            'Print a bold QR poster at conference entrances or workshop doors so attendees register their name, email, and dietary preference directly into a linked Google Sheet.',
        },
        {
          title: 'Classroom Quizzes & Attendance Sheets',
          description:
            'Teachers and lecturers can drop a Google Form QR on the final slide of a presentation to collect instant exit tickets, homework submissions, or daily attendance.',
        },
        {
          title: 'Lead Capture & Custom Order Requests',
          description:
            'At trade shows, bakeries, or pop-up markets, let visitors scan once to submit quote requests, newsletter sign-ups, or custom product inquiries without paper clipboards.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Scannable Google Form QR Codes',
      items: [
        {
          title: 'Use Short forms.gle Links for Simpler Dots',
          description:
            'Google’s built-in short URL produces a much shorter string, resulting in fewer QR modules and larger, easier-to-scan dots at small print sizes.',
        },
        {
          title: 'Check Form Sharing Settings First',
          description:
            'Before printing posters, test your form inside an incognito browser window on mobile data to confirm respondents are not blocked by organization login walls.',
        },
        {
          title: 'Pair With a Clear Action Label',
          description:
            'People scan far more often when a frame tells them what happens next, such as "Scan to RSVP", "Submit Feedback", or "2-Minute Survey".',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Copying the private /edit URL from the browser address bar instead of the public /viewform or forms.gle share link.',
        'Leaving "Restrict to users in your organization" turned on when sharing a form with outside guests or shoppers.',
        'Printing the QR code smaller than 2 cm wide on event lanyards or table tents where dim lighting slows camera focus.',
        'Forgetting to close or update form instructions after an event date passes while keeping the same printed poster displayed.',
      ],
    },
    faqs: [
      {
        q: 'Does a Google Form QR code created on QRBloom expire?',
        a: 'No. QRBloom builds a static QR code that encodes your Google Form URL directly inside the pattern. It keeps working as long as your Google Form stays published and accepting responses.',
      },
      {
        q: 'Can I edit my Google Form questions after printing the QR code?',
        a: 'Yes. Editing titles, questions, or images inside Google Forms keeps the exact same form link, so every QR code you already printed will automatically open your updated form.',
      },
      {
        q: 'Should I use the full Google Form URL or the shortened forms.gle link?',
        a: 'Both work reliably. Using the shortened forms.gle link creates a less dense QR pattern with bigger dots, which is helpful on smaller stickers, flyers, and business cards.',
      },
      {
        q: 'Is my Google Form data sent to QRBloom servers?',
        a: 'No. QRBloom generates the QR code 100% locally in your browser. Neither your form URL nor any responses submitted to Google ever pass through QRBloom.',
      },
    ],
    relatedLinks: [
      { to: '/google-review-qr-code-generator', label: 'Google Review QR Tool' },
      { to: '/event-qr-code-generator', label: 'Calendar Event QR Builder' },
      { to: '/url-qr-code-generator', label: 'Custom URL QR Generator' },
      { to: '/qr-code-scanner', label: 'Live Camera QR Scanner' },
    ],
    templatesCta: {
      heading: 'Customize Your Survey Card',
      description:
        'Apply ready-made colors, rounded card backgrounds, and crisp frames designed for flyers and table tents.',
      buttonLabel: 'Explore QR Design Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'qr-code-size-and-contrast-guide',
      label: 'Read Guide: QR Code Size & Contrast Rules for Print',
    },
  },
  {
    path: '/mecard-free-contact-qr-code-generator',
    qrType: 'mecard',
    badge: 'MeCard Contact QR',
    shortLabel: 'MeCard QR',
    h1: 'Free MeCard Contact QR Code Generator',
    subtitle:
      'Generate a compact, fast-scanning MeCard QR code with your name, phone number, email, website, address, and note. Built privately in your browser with PNG, SVG, and PDF exports.',
    seoTitle: 'Free MeCard Contact QR Code Generator – Compact Card QR | QRBloom',
    metaDescription:
      'Create a free MeCard contact QR code that scans faster and uses simpler dots than bulky vCards. Share phone, email, URL, and address with zero login.',
    howTo: {
      heading: 'How to Create a MeCard Contact QR Code',
      intro:
        'MeCard is a lightweight contact-sharing format originally introduced for mobile phones. Unlike verbose vCard blocks, a MeCard payload fits your essential contact fields into a compact single line—producing a cleaner QR code with larger modules that cameras lock onto quickly.',
      steps: [
        'Enter your full name in the Name field. Add only the details you want printed permanently, such as your primary phone number, email address, website, street address, or a short role note.',
        'Review the live encoded MECARD string directly beneath the preview card to verify spelling, country code formatting, and capitalization.',
        'Style the card with dark, high-contrast dots on a white or light panel. Keep any optional center logo small (18%–22%) with Error Correction set to Q or H.',
        'Test scanning the preview with both Android and iPhone cameras to verify contact fields populate cleanly, then download PNG, SVG, or PDF for print.',
      ],
    },
    whereToUse: {
      heading: 'MeCard vs vCard: Where Compact MeCard Shines',
      intro:
        'Both MeCard and vCard let someone save your contact information with one scan without typing digits manually. Choose MeCard whenever space is tight and you need larger, simpler squares for reliable reading.',
      examples: [
        {
          title: 'Compact Business Cards & Mini Cards',
          description:
            'Standard cards often reserve only 2 to 2.5 cm for a QR square. Because MeCard uses far fewer characters than vCard 3.0, the resulting dots stay larger and sharper.',
        },
        {
          title: 'Conference Lanyards & Name Badges',
          description:
            'Attendees frequently scan badges from slightly farther away under mixed hall lighting. A less dense MeCard pattern locks into focus faster than a packed matrix.',
        },
        {
          title: 'Equipment Stickers & Repair Tags',
          description:
            'Field technicians, installers, and real estate agents can place tiny durable MeCard decals on boilers, signs, and hardware so clients call or email the right person.',
        },
        {
          title: 'Freelancer Portfolios & Invoices',
          description:
            'Embed a crisp MeCard badge beside your signature on printed estimates or portfolio handouts so prospects save your phone number and website immediately.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Reliable MeCard QR Codes',
      items: [
        {
          title: 'Always Include Your International Dial Code',
          description:
            'Start phone numbers with + and your country code (for example +1, +44, or +92) so overseas clients can call or message you without editing digits.',
        },
        {
          title: 'Keep Notes Concise',
          description:
            'Use a short job title or company label in the Note field rather than a paragraph so you preserve MeCard’s biggest advantage: low module density.',
        },
        {
          title: 'Use Vector SVG for Professional Printing',
          description:
            'When sending business card artwork to a print shop, attach the SVG download so every square edge renders at full press resolution without blur.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Mistakes to Avoid',
      items: [
        'Filling in unnecessary extra text when a phone number, email, and website already cover what clients need.',
        'Choosing pale pastel dots or low-contrast backgrounds that force phone cameras to struggle on matte paper stock.',
        'Skipping a real-world test scan on printed proof cards before ordering hundreds of copies.',
        'Confusing MeCard with dynamic digital cards—static MeCard QR codes cannot be edited after printing if your phone number changes.',
      ],
    },
    faqs: [
      {
        q: 'What is the difference between a MeCard QR code and a vCard QR code?',
        a: 'MeCard uses a much shorter syntax, which creates a simpler QR code with larger dots—great for small spaces. vCard 3.0 is slightly larger but supports separate first/last names, company, job title, and richer desktop CRM compatibility.',
      },
      {
        q: 'Do iPhone and Android cameras both recognize MeCard QR codes?',
        a: 'Yes. Modern iOS Camera and Android Google Lens/camera apps natively recognize standard MECARD: payloads and offer to save the contact directly to the address book.',
      },
      {
        q: 'Are MeCard contact QR codes private and free?',
        a: 'Yes. QRBloom encodes your personal details locally in your browser with zero server uploads, zero watermarks, and no account or subscription fee.',
      },
      {
        q: 'Can I still use a center logo or custom card background with MeCard?',
        a: 'Yes. Just keep the QR code on a light rounded panel with at least 4.5:1 contrast, keep the logo modest (around 18%–24%), and enable Error Correction Q or H.',
      },
    ],
    relatedLinks: [
      { to: '/vcard-qr-code-generator', label: 'Full vCard QR Generator' },
      { to: '/whatsapp-qr-code-generator', label: 'WhatsApp Chat QR Studio' },
      { to: '/email-qr-code-generator', label: 'Email QR Code Builder' },
      { to: '/phone-qr-code-generator', label: 'Phone Call QR Generator' },
    ],
    templatesCta: {
      heading: 'Browse Business Card QR Templates',
      description:
        'Start with clean executive color palettes, crisp frames, and high-contrast panels built for contact cards.',
      buttonLabel: 'Explore Business Card Templates',
      to: '/templates',
    },
    relatedBlog: {
      slug: 'vcard-qr-code-for-business-cards',
      label: 'Read Guide: Digital Contact QR Codes for Business Cards',
    },
  },
];



// Amounts behind the price range in step 3 of the booking form. All in USD. Change a number here and the form follows.
// The form adds everything up, then shows one range around the total (see "spread").
window.CAREABROAD_PRICES = {
  spread: 0.20,   // the range is the total minus and plus 20%
  // Flights, return, per traveller. "near" = Europe, the Gulf and Egypt's neighbours. "far" = everywhere else.
  flights: { near: { Basic: 500, Premium: 750, Luxury: 1500 }, far: { Basic: 900, Premium: 1200, Luxury: 2200 } },
  // Airport car, per ride: one pickup and one drop-off, with one car for every 3 travellers
  ride: { Basic: 40, Premium: 60, Luxury: 100 },
  // Hotel, per room per night (two travellers share a room)
  hotel: { Basic: 80, Premium: 120, Luxury: 300 },
  // Tours and activities, per traveller, for stays up to 3 days. Longer stays count double.
  tours: { Basic: 250, Premium: 350, Luxury: 550 },
  // Egypt median price per treatment (the same benchmark as the price comparison in home.js), per person treated.
  // Treatments that are missing here have no Egypt price yet: the form says they are priced in the quote.
  treatments: {
    'Root canal': 80, 'Wisdom tooth removal': 50, 'Veneers': 130, 'Crowns and bridges': 100, 'Braces': 590,
    'Invisalign': 1120, 'Teeth whitening': 100, 'Dental fillings': 30, 'Dental implants': 350,
    'Botox': 100, 'Laser skin resurfacing': 70, 'Acne and scar treatment': 50, 'Dermal fillers': 160,
    'Laser hair removal': 40, 'Chemical peel': 20,
    'Rhinoplasty': 1480, 'Eyelid surgery': 1050, 'Facelift': 2240, 'Breast augmentation': 2310, 'Breast lift': 1690,
    'Breast reduction': 1610, 'Liposuction': 1520, 'Tummy tuck': 1640, 'BBL': 2280, 'Mommy makeover': 3070,
    'Ear pinning': 1240, 'Gynaecomastia': 1030, 'Hair transplant (FUE)': 500,
    'Gastric sleeve': 1190, 'Gastric bypass': 1430, 'Mini gastric bypass': 1660, 'Gastric balloon': 1240, 'Gastric band': 4260,
    'LASIK': 260, 'PRK / LASEK': 170, 'Cataract surgery': 230, 'Eye consultation': 0,
    'IVF': 1880, 'ICSI': 2680, 'IUI': 400, 'Egg freezing': 2050, 'Embryo freezing': 120, 'PGD / PGT': 2680, 'Fertility consultation': 20
  },
  // Treatments priced per tooth: the form asks how many
  perTooth: ['Root canal', 'Wisdom tooth removal', 'Veneers', 'Crowns and bridges', 'Dental fillings', 'Dental implants'],
  // "Full mouth" button: how many the price range counts. Only treatments listed here get the button.
  // Veneers: 10 upper and 10 lower. Crowns: every tooth except wisdom teeth. Implants: 6 per jaw, which carry a full set.
  fullMouth: { 'Veneers': 20, 'Crowns and bridges': 28, 'Dental implants': 12 },
  // Nights for each answer to "How long are you staying?"
  nights: { '1 day': 1, '2 days': 2, '3 days': 3, '4 days': 4, '5 days': 5, '6 days': 6, '1 week': 7, '10 days': 10,
    '2 weeks': 14, '3 weeks': 21, '1 month': 30, 'More than a month': 30, 'Not sure yet': 7 },
  // Countries at the "near" flight price
  near: ['Albania', 'Andorra', 'Armenia', 'Austria', 'Azerbaijan', 'Belarus', 'Belgium', 'Bosnia and Herzegovina', 'Bulgaria', 'Croatia',
    'Cyprus', 'Czechia', 'Denmark', 'Estonia', 'Finland', 'France', 'Georgia', 'Germany', 'Greece', 'Hungary', 'Iceland', 'Ireland',
    'Italy', 'Kosovo', 'Latvia', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Malta', 'Moldova', 'Monaco', 'Montenegro', 'Netherlands',
    'North Macedonia', 'Norway', 'Poland', 'Portugal', 'Romania', 'Russia', 'San Marino', 'Serbia', 'Slovakia', 'Slovenia', 'Spain',
    'Sweden', 'Switzerland', 'Turkey', 'Ukraine', 'United Kingdom', 'Vatican City',
    'Bahrain', 'Kuwait', 'Oman', 'Qatar', 'Saudi Arabia', 'United Arab Emirates',
    'Algeria', 'Iran', 'Iraq', 'Israel', 'Jordan', 'Lebanon', 'Libya', 'Morocco', 'Palestine', 'Sudan', 'Syria', 'Tunisia', 'Yemen']
};

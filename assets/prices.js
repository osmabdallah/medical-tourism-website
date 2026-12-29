// Amounts behind the treatment price range in step 3 of the booking form. All in USD. Change a number here and the form follows.
// The form adds up the chosen treatments, then shows one range around the total (see "spread"). Travel is not included.
window.CAREABROAD_PRICES = {
  spread: 0.20,   // the range is the total minus and plus 20%
  // Egypt median price per treatment (the same benchmark as the price comparison in home.js), per person treated.
  // Treatments that are missing here have no Egypt price yet: no range is shown when one is ticked.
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
  // What the same treatment costs on average in the other countries of the price comparison (worked out from the
  // figures in home.js: update both together). Treatments without a comparison are missing here.
  elsewhere: {
    'Root canal': 396.7, 'Wisdom tooth removal': 243.3, 'Veneers': 521.7, 'Crowns and bridges': 441.7, 'Braces': 3284,
    'Invisalign': 3904, 'Teeth whitening': 278.3, 'Dental fillings': 111.7, 'Dental implants': 1412, 'Botox': 346,
    'Laser skin resurfacing': 330, 'Acne and scar treatment': 296, 'Dermal fillers': 390, 'Laser hair removal': 114, 'Chemical peel': 137.5,
    'Rhinoplasty': 4872, 'Eyelid surgery': 3046, 'Facelift': 6760, 'Breast augmentation': 5556, 'Breast lift': 5642,
    'Breast reduction': 6858, 'Liposuction': 3744, 'Tummy tuck': 6754, 'BBL': 7140, 'Mommy makeover': 12392,
    'Ear pinning': 3396, 'Gynaecomastia': 4548, 'Hair transplant (FUE)': 2433.3, 'Gastric sleeve': 9142.5, 'Gastric bypass': 10590,
    'Mini gastric bypass': 9883.3, 'Gastric balloon': 3537.5, 'Gastric band': 6804, 'LASIK': 1810, 'PRK / LASEK': 1370,
    'Cataract surgery': 2123.3, 'IVF': 4055, 'ICSI': 2926.7, 'IUI': 696.7, 'Egg freezing': 3290,
    'Embryo freezing': 590, 'Fertility consultation': 200
  },
  // Treatments priced per tooth: the form asks how many
  perTooth: ['Root canal', 'Wisdom tooth removal', 'Veneers', 'Crowns and bridges', 'Dental fillings', 'Dental implants'],
  // "Full mouth" button: how many the price range counts. Only treatments listed here get the button.
  // Veneers: 10 upper and 10 lower. Crowns: every tooth except wisdom teeth. Implants: 6 per jaw, which carry a full set.
  fullMouth: { 'Veneers': 20, 'Crowns and bridges': 28, 'Dental implants': 12 }
};

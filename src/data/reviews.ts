export interface Review {
  id: string;
  productId: string;
  author: string;
  location: string;
  rating: number; // 1 to 5
  title: string;
  comment: string;
  date: string;
  verified: boolean;
  helpfulCount: number;
}

const BROTHER_REVIEWS: Review[] = [
  {
    id: 'rev-b1',
    productId: 'brother-bt5000-4-bottle-multipack',
    author: 'Rajesh Sharma',
    location: 'Mumbai, Maharashtra',
    rating: 5,
    title: '100% Genuine Brother OEM Inks – Flawless Quality!',
    comment:
      'Purchased for my Brother DCP-T520W. Verified the security hologram on Brother’s portal before unboxing. Print quality is razor sharp with deep rich blacks and vibrant color charts. Over 1,200 pages printed so far with zero head clogging. Delivered in 2 days by VED-HUB in secure air-bubble packing.',
    date: '26 Oct 2026',
    verified: true,
    helpfulCount: 38,
  },
  {
    id: 'rev-b2',
    productId: 'brother-bt5000-4-bottle-multipack',
    author: 'Pooja Hegde',
    location: 'Bengaluru, Karnataka',
    rating: 5,
    title: 'Best value 4-bottle combo available online',
    comment:
      'Getting all 4 genuine OEM bottles at ₹1,899 is a massive saving compared to local computer hardware shops where each bottle is sold near MRP. Easy, mess-free refill nozzles. Clean hands, no dripping.',
    date: '22 Oct 2026',
    verified: true,
    helpfulCount: 24,
  },
  {
    id: 'rev-b3',
    productId: 'brother-bt5000-4-bottle-multipack',
    author: 'Amitabh Sen',
    location: 'Kolkata, West Bengal',
    rating: 4,
    title: 'Authentic product, took 3 days for eastern delivery',
    comment:
      'Product is 100% authentic Brother ink with fresh manufacturing date (August 2026). Print yield on 75gsm JK Copier paper is crisp. Giving 4 stars only because standard courier transit took 3 full days to reach South Kolkata.',
    date: '18 Oct 2026',
    verified: true,
    helpfulCount: 15,
  },
  {
    id: 'rev-b4',
    productId: 'brother-bt5000-4-bottle-multipack',
    author: 'Suresh Nair',
    location: 'Kochi, Kerala',
    rating: 3,
    title: 'Good OEM ink, but outer cardboard had corner dent',
    comment:
      'The individual ink bottles were completely safe and vacuum sealed with no leakage. However, the outer courier cardboard box had a corner dent from transit handling. Thankfully the inner shock-absorbing padding kept bottles intact, but courier handling could be gentler.',
    date: '12 Oct 2026',
    verified: true,
    helpfulCount: 19,
  },
  {
    id: 'rev-b5',
    productId: 'brother-bt5000-4-bottle-multipack',
    author: 'Meera Krishnan',
    location: 'Chennai, Tamil Nadu',
    rating: 2,
    title: 'Wish Cyan, Magenta and Yellow were 100ml like the black',
    comment:
      'The ink itself is original OEM and prints flawlessly. But note that the Black bottle is 108ml while the Cyan, Magenta, and Yellow bottles are only 48.8ml each. If your office prints high-coverage full-color brochures, you will run out of color ink much faster than black.',
    date: '04 Oct 2026',
    verified: true,
    helpfulCount: 31,
  },
  {
    id: 'rev-b6',
    productId: 'brother-bt5000-4-bottle-multipack',
    author: 'Karan Malhotra',
    location: 'Jaipur, Rajasthan',
    rating: 1,
    title: 'Courier delay by local delivery hub',
    comment:
      'The ink is authentic Brother factory merchandise once opened. But the courier delivery agent falsely updated "Customer Not Available" on the first delivery attempt even though our commercial clinic was open all day. Store customer support intervened promptly to reschedule next morning.',
    date: '28 Sep 2026',
    verified: true,
    helpfulCount: 12,
  },
];

export const INITIAL_REVIEWS: Record<string, Review[]> = {
  // Brother BT5000 4-Bottle Ink Multipack
  'brother-bt5000-4-bottle-multipack': BROTHER_REVIEWS,
  'brother-bt5000-set4': BROTHER_REVIEWS,

  // 2. Silver Cuff Bracelet Reviews
  'artisan-silver-cuff-bracelet': [
    {
      id: 'rev-s1',
      productId: 'artisan-silver-cuff-bracelet',
      author: 'Sunita Rao',
      location: 'Hyderabad, Telangana',
      rating: 5,
      title: 'Stunning handcrafted tribal finish!',
      comment:
        'Looks even more beautiful in person than on screen! The oxidised silver antique finish gives it a vintage royal aesthetic. Fits my 6.2 inch wrist comfortably and does not pinch.',
      date: '24 Oct 2026',
      verified: true,
      helpfulCount: 18,
    },
    {
      id: 'rev-s2',
      productId: 'artisan-silver-cuff-bracelet',
      author: 'Nidhi Agrawal',
      location: 'Indore, Madhya Pradesh',
      rating: 4,
      title: 'Solid build and good weight',
      comment:
        'Not flimsy at all, feels like 40+ grams of solid alloy. Has a protective coating so skin doesn’t turn green even in humid weather.',
      date: '19 Oct 2026',
      verified: true,
      helpfulCount: 9,
    },
    {
      id: 'rev-s3',
      productId: 'artisan-silver-cuff-bracelet',
      author: 'Preeti Roy',
      location: 'Delhi NCR',
      rating: 2,
      title: 'Stiff to bend if you have very small wrists',
      comment:
        'The metal is thick and sturdy, which is great for durability, but bending it to fit a very slender 5-inch wrist took considerable hand strength. Better suited for medium to large wrists.',
      date: '09 Oct 2026',
      verified: true,
      helpfulCount: 14,
    },
  ],

  // 3. Bridal Henna Cone Reviews
  'bridal-henna-cone-set': [
    {
      id: 'rev-h1',
      productId: 'bridal-henna-cone-set',
      author: 'Farida Khan',
      location: 'Lucknow, Uttar Pradesh',
      rating: 5,
      title: 'Deep dark maroon stain within 24 hours!',
      comment:
        'Applied for Karwa Chauth. The paste flows smoothly through the micro-pin without getting jammed. Dark rich reddish-brown stain that darkened to deep mahogany next day. Zero chemical burning smell, only pure eucalyptus aroma.',
      date: '27 Oct 2026',
      verified: true,
      helpfulCount: 42,
    },
    {
      id: 'rev-h2',
      productId: 'bridal-henna-cone-set',
      author: 'Deepika Joshi',
      location: 'Udaipur, Rajasthan',
      rating: 4,
      title: 'Smooth consistency, 1 cone tip was slightly loose',
      comment:
        'Natural Sojat henna leaves quality. The stain lasted for almost 12 days. In one of the 6 cones the cellophane tip tape was slightly loose, but easily fixed with scotch tape.',
      date: '15 Oct 2026',
      verified: true,
      helpfulCount: 11,
    },
    {
      id: 'rev-h3',
      productId: 'bridal-henna-cone-set',
      author: 'Shalini Verma',
      location: 'Chandigarh, Punjab',
      rating: 3,
      title: 'Takes overnight to darken fully (must keep lemon-sugar mix)',
      comment:
        'Because this is 100% natural chemical-free henna, it doesn’t give instant black stain like toxic chemical cones. You must keep it on for at least 4-5 hours and apply mustard oil or lemon sugar to get the deep color.',
      date: '05 Oct 2026',
      verified: true,
      helpfulCount: 22,
    },
  ],
};


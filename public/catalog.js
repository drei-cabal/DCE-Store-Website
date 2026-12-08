// Update this file to manage the catalog. See docs/maintenance.md for the release checklist.
export const previewMode = true;

export const products = [
  {
    id: 'department-shirt',
    name: 'Department Shirt',
    category: 'Apparel',
    price: null,
    description: 'Official department apparel. Sizes and specifications will be announced.',
    status: 'preview',
    images: [
      { src: 'assets/preview/shirt.webp', alt: 'Illustrative dark crew-neck shirt with lime DCE lettering', width: 720, height: 480 }
    ],
    orderUrl: '',
    displayOrder: 10
  },
  {
    id: 'department-jersey',
    name: 'Department Jersey',
    category: 'Apparel',
    price: null,
    description: 'Department event jersey. Check the official release for available designs.',
    status: 'preview',
    images: [
      { src: 'assets/preview/jersey.webp', alt: 'Illustrative off-white jersey with forest-green trim', width: 720, height: 480 }
    ],
    orderUrl: '',
    displayOrder: 20
  },
  {
    id: 'official-id-lanyard',
    name: 'Official ID Lanyard',
    category: 'Accessories',
    price: null,
    description: 'Department ID accessory. Ordering details will be announced.',
    status: 'preview',
    images: [
      { src: 'assets/preview/lanyard.webp', alt: 'Illustrative dark woven lanyard with lime stripes and a silver clip', width: 720, height: 480 }
    ],
    orderUrl: '',
    displayOrder: 30
  }
];

export default function manifest() {
  return {
    name: 'The Harvard Academy - Fee Manager',
    short_name: 'Fee Manager',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#F8FAFC',
    theme_color: '#172554',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
    shortcuts: [
      { name: 'Fee jama karein', url: '/fees', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
      { name: 'Add Student', url: '/students/new', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
    ],
  };
}

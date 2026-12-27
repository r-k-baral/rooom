import { MetadataRoute } from 'next';

const manifest = (): MetadataRoute.Manifest => ({
  id: '/',
  name: 'Room',
  short_name: 'Room',
  description: 'Video meetings, tasks and notes.',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: '#4A0E1C',
  theme_color: '#4A0E1C',
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    {
      src: '/icons/icon-maskable-512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
  // A long press on the app icon shows these
  shortcuts: [
    { name: 'Tasks', url: '/tasks' },
    { name: 'Notes', url: '/notes' },
    { name: 'Calendar', url: '/calendar' },
  ],
});

export default manifest;

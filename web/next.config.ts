import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const config: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  async redirects() {
    return [
      {source:'/balkonik-room',destination:'/en/balcony-room',permanent:true},
      {source:'/:locale(en|id|ru|uz)/balkonik-room',destination:'/:locale/balcony-room',permanent:true},
      {source:'/news/:slug',destination:'/en/news/:slug',permanent:true},
      {source: '/', destination: '/en', permanent: false},
      {source: '/reviews', destination: '/en/stories-and-highlights', permanent: true},
      {source: '/:locale(en|id|ru|uz)/reviews', destination: '/:locale/stories-and-highlights', permanent: true},
      ...['suites-and-rooms','cafe-and-dining','news','stories-and-highlights','gallery','standard-room','balcony-room','saji-nusantara','7oz-espresso'].map(page=>({source:`/${page}`,destination:`/en/${page}`,permanent:true})),
    ];
  },
  async headers() {
    return [{source:'/:path*',headers:[
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
      {key:'X-Frame-Options',value:'SAMEORIGIN'},
    ]},{source:'/images/:path*',headers:[{key:'Cache-Control',value:'public, max-age=86400, stale-while-revalidate=604800'}]},
    {source:'/docs/mecca-hotel-profile.pdf',headers:[
      {key:'Content-Type',value:'application/pdf'},
      {key:'Content-Disposition',value:'attachment; filename="Mecca-Hotel-Profile.pdf"'},
    ]}];
  },
};
export default createNextIntlPlugin('./src/i18n/request.ts')(config);

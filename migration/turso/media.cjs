'use strict';
// Byte-verified local copies of the four portfolio media objects that existed
// at the initial migration snapshot. New admin uploads go to Vercel Blob.
const base='https://wbkkqejbihdnwqychgsq.supabase.co/storage/v1/object/public/portfolio-media/';
const paths={
 'spendly-banner.jpg':'/assets/projects/spendly-banner.jpg',
 '247sparkle-screenshot.jpg':'/assets/projects/247sparkle-screenshot.jpg',
 'about-portrait.jpg':'/assets/about-portrait.jpg',
 'd8ae1a1b-b815-4095-808d-4e5cbd6703c9.png':'/assets/migrated-skill-logo.png',
};
function mapMedia(value){
 if(typeof value==='string' && value.startsWith(base)) return paths[value.slice(base.length)] || value;
 if(Array.isArray(value))return value.map(mapMedia);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,mapMedia(v)]));
 return value;
}
module.exports={mapMedia};

import { NextResponse } from 'next/server';
import { checkMediaAccess } from './lib/media-access.mjs';

export const config = {
  matcher: [
    '/_next/image', '/api/gallery/:path*', '/media/:path*',
    // Next wymaga stałych wzorców i rozróżnia wielkość liter, także w nazwach z aparatu.
    '/((?!panel-galerii/).*\\.(?:[jJ][pP][eE]?[gG]|[jJ][fF][iI][fF]|[aA]?[pP][nN][gG]|[wW][eE][bB][pP]|[aA][vV][iI][fF]|[gG][iI][fF]|[hH][eE][iI][cCfF]|[tT][iI][fF][fF]?|[sS][vV][gG]|[bB][mM][pP]|[jJ][xX][lL]))',
    '/((?!panel-galerii/).*\\.(?:[mM][pP]4|[wW][eE][bB][mM]|[mM][oO][vV]|[mM]4[vV]|[oO][gG][vV]|[aA][vV][iI]|[mM][kK][vV]|[mM][pP][eE]?[gG]|[wW][mM][vV]))',
    '/((?!panel-galerii/).*\\.(?:[mM][pP]3|[mM]4[aA]|[oO][gG][gG]|[wW][aA][vV]|[fF][lL][aA][cC]|[aA][aA][cC]|[gG][lL][bB]|[gG][lL][tT][fF]|[uU][sS][dD][zZ]))',
  ],
};

export function proxy(request: Request) {
  const denied = checkMediaAccess(request);
  if (denied) return denied;
  const response = NextResponse.next();
  // Osadzenia partnerskie i obce mogą mieć taki sam Sec-Fetch-Site.
  if (!new URL(request.url).pathname.startsWith('/api/')) {
    response.headers.set('Vary', 'Accept, Sec-Fetch-Dest, Sec-Fetch-Site, Origin, Referer');
  }
  return response;
}

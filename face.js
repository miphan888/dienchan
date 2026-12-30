/* Diện Chẩn — realistic semi-photographic vector face for the point map.
   Geometry follows the official grid: 12 equal horizontal rows 0..XII and the
   vertical columns O..N (face centre x=320, viewBox 640x840):
   hairline top y≈88, brow row IV y=292, pupil row V y=344 (x = 320 ± 72),
   nose bridge top VI y=396, nose wings VIII y=500, philtrum IX y=552,
   mouth line X y=604, chin curve XI y=656, chin tip XII y=708.
   Points are placed by tools/build_data.py; this file only draws the face. */
(function () {
  'use strict';

  // ------------------------------------------------------------------ front
  var FACE_FRONT =
    'M 150 252 ' +
    'C 146 270 144 290 146 310 ' +
    'C 139 336 136 364 140 392 ' +
    'C 142 420 142 446 143 470 ' +
    'C 146 498 151 520 157 540 ' +
    'C 163 562 170 582 178 600 ' +
    'C 186 618 196 634 206 650 ' +
    'C 214 668 222 682 232 690 ' +
    'C 246 704 256 716 268 721 ' +
    'C 285 727 302 728 320 728 ' +
    'C 338 728 355 727 372 721 ' +
    'C 384 716 394 704 406 690 ' +
    'C 416 682 424 668 432 650 ' +
    'C 442 634 452 618 460 600 ' +
    'C 468 582 475 562 481 540 ' +
    'C 487 520 492 498 495 470 ' +
    'C 497 446 497 420 499 392 ' +
    'C 503 364 500 336 493 310 ' +
    'C 495 290 493 270 490 252 ' +
    'A 170 164 0 0 0 150 252 Z';

  var HAIR_OUTER_BACK = 'M 124 356 C 108 220 190 32 320 16 C 450 32 532 220 516 356 C 508 312 496 282 480 264 L 160 264 C 144 282 132 312 124 356 Z';
  var HAIR_CAP = 'M 124 352 C 110 258 146 116 218 56 C 258 24 300 16 320 16 C 340 16 382 24 422 56 C 494 116 530 258 516 352 C 508 306 498 272 486 252 C 472 208 442 164 396 128 C 362 104 342 95 320 93 C 298 95 278 104 244 128 C 198 164 168 208 154 252 C 144 272 134 306 124 352 Z';

  // ---- every gradient/clip/filter shared by front and side (one defs block) --
  var FACE_SIDE =
    'M 148 84 ' +
    'C 124 100 106 148 103 200 ' +
    'C 101 234 97 262 104 286 ' +
    'C 110 308 120 322 124 340 ' +
    'C 114 362 96 422 74 460 ' +
    'C 68 476 82 492 98 500 ' +
    'C 104 512 106 524 104 536 ' +
    'C 100 552 90 566 86 576 ' +
    'C 92 584 102 592 108 600 ' +
    'C 96 612 92 624 100 636 ' +
    'C 108 646 118 650 124 656 ' +
    'C 110 668 104 684 108 700 ' +
    'C 112 714 126 722 146 722 ' +
    'C 192 720 252 640 294 580 ' +
    'C 308 556 318 536 324 510 ' +
    'L 312 440 ' +
    'C 304 400 296 360 288 318 ' +
    'C 270 200 226 108 148 84 Z';

  var SIDE_NECK = 'M 146 720 C 154 764 164 806 176 840 L 386 840 C 376 780 366 706 356 636 L 332 560 L 260 600 Z';

  var DEFS =
    '<defs>' +
    '<clipPath id="fsSideClip"><path d="' + FACE_SIDE + '"/></clipPath>' +
    '<clipPath id="fsSideNeckClip"><path d="' + SIDE_NECK + '"/></clipPath>' +
    '<radialGradient id="fsSSkin" cx="30%" cy="34%" r="85%">' +
    '<stop offset="0%" stop-color="#fdeadd"/><stop offset="46%" stop-color="#f5d2b9"/>' +
    '<stop offset="80%" stop-color="#e5b493"/><stop offset="100%" stop-color="#cc9371"/></radialGradient>' +
    '<linearGradient id="fsSHair" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#4f392a"/><stop offset="45%" stop-color="#2d1f16"/>' +
    '<stop offset="100%" stop-color="#150e09"/></linearGradient>' +
    '<filter id="fsSB2" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2"/></filter>' +
    '<filter id="fsSB4" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4.5"/></filter>' +
    '<filter id="fsSB8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>' +
    '<clipPath id="fsFaceClip"><path d="' + FACE_FRONT + '"/></clipPath>' +
    '<clipPath id="fsEyeClip"><path d="M 361 346 C 370 334.6 384 328.6 398 328.2 C 412 328.6 422.6 334.6 428.6 343.8 C 421 350.4 406 355.6 390 355.6 C 378 355.6 367.6 351.4 361 346 Z"/></clipPath>' +
    '<radialGradient id="fsSkin" cx="44%" cy="34%" r="80%">' +
    '<stop offset="0%" stop-color="#fdeadd"/><stop offset="42%" stop-color="#f7d5bd"/>' +
    '<stop offset="76%" stop-color="#e9b999"/><stop offset="100%" stop-color="#d29b79"/></radialGradient>' +
    '<linearGradient id="fsEar" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#e7b291"/><stop offset="100%" stop-color="#c58b69"/></linearGradient>' +
    '<linearGradient id="fsNeck" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0%" stop-color="#b07a59"/><stop offset="34%" stop-color="#d3a181"/>' +
    '<stop offset="100%" stop-color="#eec9ad"/></linearGradient>' +
    '<linearGradient id="fsCloth" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0%" stop-color="#f6f7f9"/><stop offset="100%" stop-color="#e1e5eb"/></linearGradient>' +
    '<linearGradient id="fsHair" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#523c2c"/><stop offset="42%" stop-color="#2f2017"/>' +
    '<stop offset="100%" stop-color="#170f0a"/></linearGradient>' +
    '<radialGradient id="fsIris" cx="46%" cy="40%" r="64%">' +
    '<stop offset="0%" stop-color="#b07c46"/><stop offset="40%" stop-color="#7d4d25"/>' +
    '<stop offset="78%" stop-color="#4a2911"/><stop offset="100%" stop-color="#1f1007"/></radialGradient>' +
    '<linearGradient id="fsSclera" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0%" stop-color="#cfc5bb"/><stop offset="28%" stop-color="#f1ece6"/>' +
    '<stop offset="100%" stop-color="#ffffff"/></linearGradient>' +
    '<linearGradient id="fsLipUp" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0%" stop-color="#c26c62"/><stop offset="100%" stop-color="#96423d"/></linearGradient>' +
    '<linearGradient id="fsLipLo" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0%" stop-color="#c8766b"/><stop offset="45%" stop-color="#c06058"/>' +
    '<stop offset="100%" stop-color="#9c4744"/></linearGradient>' +
    '<radialGradient id="fsBlush" cx="50%" cy="50%" r="50%">' +
    '<stop offset="0%" stop-color="#e58b7b" stop-opacity=".36"/><stop offset="100%" stop-color="#e58b7b" stop-opacity="0"/></radialGradient>' +
    '<filter id="fsB2" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2"/></filter>' +
    '<filter id="fsB4" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4.5"/></filter>' +
    '<filter id="fsB8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>' +
    '</defs>';

  var MIR = 'translate(640 0) scale(-1 1)';
  function mirrored(s) { return '<g transform="' + MIR + '">' + s + '</g>'; }
  function both(s) { return s + mirrored(s); }

  // --- ear (right side, mirrored for the left)
  var EAR =
    '<path d="M 500 360 C 526 340 550 376 550 418 C 550 460 528 494 502 502 Z" fill="url(#fsEar)"/>' +
    '<path d="M 512 368 C 532 382 540 414 532 446 C 526 464 516 476 506 480" fill="none" stroke="#b98262" stroke-width="7" opacity=".55" filter="url(#fsB2)"/>' +
    '<ellipse cx="521" cy="430" rx="11" ry="25" fill="#8a5030" opacity=".42" filter="url(#fsB2)"/>' +
    '<path d="M 508 404 C 516 414 518 432 512 448" fill="none" stroke="#7c4528" stroke-width="3" opacity=".5" stroke-linecap="round"/>' +
    '<path d="M 500 428 C 509 424 514 432 512 444 C 510 452 504 456 500 452" fill="none" stroke="#7c4528" stroke-width="3.4" opacity=".5" stroke-linecap="round"/>' +
    '<ellipse cx="504" cy="490" rx="9" ry="12" fill="#9a5c3c" opacity=".38" filter="url(#fsB2)"/>';

  // --- eye (right side): socket, sclera, clipped iris, lids, lashes, crease
  var EYE =
    '<ellipse cx="394" cy="330" rx="64" ry="38" fill="#9a5d3b" opacity=".27" filter="url(#fsB8)"/>' +
    '<path d="M 361 346 C 370 334.6 384 328.6 398 328.2 C 412 328.6 422.6 334.6 428.6 343.8 C 421 350.4 406 355.6 390 355.6 C 378 355.6 367.6 351.4 361 346 Z" fill="url(#fsSclera)"/>' +
    '<g clip-path="url(#fsEyeClip)">' +
    '<circle cx="392" cy="343.2" r="16.6" fill="url(#fsIris)"/>' +
    '<circle cx="392" cy="343.2" r="16.6" fill="none" stroke="#1d0e06" stroke-width="1.8" opacity=".85"/>' +
    '<circle cx="392" cy="343.2" r="6.6" fill="#0f0805"/>' +
    '<path d="M392 335.6v4.4M400 338.6l-3.4 3.1M404.8 344.8l-4.6 1M402 351.2l-3.8-2.4M385.8 338.8l2.8 3.2M379 345.2l4.7.9M382 351.2l3.5-2.4" stroke="#d9a25c" stroke-width="1.1" opacity=".5" fill="none" stroke-linecap="round"/>' +
    '<circle cx="386.2" cy="336.6" r="3.6" fill="#ffffff" opacity=".95"/>' +
    '<circle cx="398.8" cy="349.6" r="1.6" fill="#ffffff" opacity=".55"/>' +
    '<ellipse cx="392" cy="329" rx="44" ry="9" fill="#3a1d10" opacity=".35" filter="url(#fsB2)"/>' +
    '</g>' +
    '<path d="M 359.4 346.8 C 367.6 333.8 383 326 398.6 326.8 C 413.4 327.6 424.6 334.2 431.4 345 C 424.6 338.8 412.4 333.4 398.2 332.6 C 384 332 369.6 337.4 359.4 346.8 Z" fill="#24140c"/>' +
    '<path d="M 424.6 333.8 C 428.6 335.6 432 339.2 434.8 343.2" stroke="#24140c" stroke-width="2.8" fill="none" stroke-linecap="round"/>' +
    '<path d="M 418 329.6 C 422.6 330.8 427.4 333.6 430.6 337" stroke="#24140c" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>' +
    '<path d="M 364 332.4 C 378 318.8 402.6 315.6 421 322.6 C 428.4 325.6 433.4 330.4 435.6 334.8" fill="none" stroke="#8b5233" stroke-width="2.2" opacity=".5" filter="url(#fsB2)" stroke-linecap="round"/>' +
    '<path d="M 366 350.6 C 378.6 357.4 405 357.6 424.6 347.4" fill="none" stroke="#98603f" stroke-width="1.8" opacity=".6" stroke-linecap="round"/>' +
    '<path d="M 368 361 C 386 369 412 368 430 357.6" fill="none" stroke="#fdeee1" stroke-width="5.5" opacity=".5" filter="url(#fsB2)" stroke-linecap="round"/>' +
    '<path d="M 361 346 C 362.8 343.2 365.6 343 366.6 345.4 C 366.2 347.8 363.4 348.6 361 346 Z" fill="#d98f86" opacity=".9"/>';

  // --- eyebrow (right side) with individual hairs
  var browHairs = '';
  for (var bx = 354; bx <= 456; bx += 7) {
    var t = (bx - 350) / 112;
    var along = Math.sin(Math.min(1, t * 1.08) * Math.PI * 0.92);
    var baseY = 302 - along * 23;
    var len = 10 + 9 * along;
    var dx = 4 + 9 * t, dy = -len;
    browHairs += '<path d="M' + bx.toFixed(1) + ' ' + (baseY + 3).toFixed(1) + ' q ' + (dx * 0.45).toFixed(1) + ' ' + (dy * 0.6).toFixed(1) + ' ' + dx.toFixed(1) + ' ' + dy.toFixed(1) + '" fill="none" stroke="#2a180d" stroke-width="1.7" opacity=".5" stroke-linecap="round"/>';
  }
  var BROW =
    '<path d="M 349 303 C 360 283 388 269.6 420 273.4 C 441 276.4 457 286.6 467 300.4 C 456.6 296 440 290.6 420 289.6 C 392 288.4 367.6 294.4 349 308 Z" fill="#3a2416" opacity=".88" filter="url(#fsB2)"/>' +
    browHairs;

  // --- nose wing + nostril (right side)
  var NOSE_WING =
    '<path d="M 362 472 C 367 491 357 509.6 340 513 C 331.6 514.4 325 511.4 321 505" fill="none" stroke="#995b38" stroke-width="2.8" opacity=".42" stroke-linecap="round"/>' +
    '<ellipse cx="304.6" cy="499.4" rx="6.8" ry="3.6" fill="#381c11" opacity=".72" transform="rotate(-14 304.6 499.4)"/>';

  // --- cheek / temple shading (right side, mirrored)
  var CHEEK_SHADE =
    '<path d="M 502 300 C 508 384 490 456 440 566" fill="none" stroke="#a4653f" stroke-width="28" opacity=".22" filter="url(#fsB8)" stroke-linecap="round"/>' +
    '<path d="M 486 468 C 474 520 452 562 424 602" fill="none" stroke="#a4653f" stroke-width="14" opacity=".16" filter="url(#fsB8)" stroke-linecap="round"/>' +
    '<ellipse cx="424" cy="430" rx="44" ry="32" fill="url(#fsBlush)"/>' +
    '<ellipse cx="394" cy="332" rx="60" ry="34" fill="#9a5d3b" opacity=".14" filter="url(#fsB8)"/>';

  var NECK_PATH = 'M 262 700 C 256 756 252 802 248 840 L 392 840 C 388 802 384 756 378 700 Z';

  var FRONT_BASE =
    DEFS +
    // shoulders + neck
    '<path d="M 248 840 C 238 810 204 797 156 797 C 110 797 72 812 46 840 Z" fill="url(#fsCloth)"/>' +
    '<path d="M 392 840 C 402 810 436 797 484 797 C 530 797 568 812 594 840 Z" fill="url(#fsCloth)"/>' +
    '<path d="M 248 840 C 238 810 204 797 156 797 C 110 797 72 812 46 840 M 392 840 C 402 810 436 797 484 797 C 530 797 568 812 594 840" fill="none" stroke="#d3d7de" stroke-width="2"/>' +
    '<path d="' + NECK_PATH + '" fill="url(#fsNeck)"/>' +
    '<ellipse cx="320" cy="722" rx="66" ry="22" fill="#7c4a2f" opacity=".42" filter="url(#fsB8)"/>' +
    '<path d="M 254 834 C 276 806 300 792 320 787 C 340 792 364 806 386 834" fill="none" stroke="#cfd3da" stroke-width="2" opacity=".85"/>' +
    // hair behind the head (mass)
    '<path d="' + HAIR_OUTER_BACK + '" fill="url(#fsHair)"/>' +
    // ears
    both(EAR) +
    // face
    '<path class="fc-skin" d="' + FACE_FRONT + '" fill="url(#fsSkin)" stroke="#b47c5a" stroke-opacity=".4" stroke-width="1.3"/>' +
    // shading clipped inside the face
    '<g clip-path="url(#fsFaceClip)">' +
    '<ellipse cx="320" cy="106" rx="164" ry="36" fill="#a3643d" opacity=".28" filter="url(#fsB8)"/>' +
    both(CHEEK_SHADE) +
    '<ellipse cx="322" cy="186" rx="84" ry="42" fill="#fff4e8" opacity=".22" filter="url(#fsB8)"/>' +
    '<ellipse cx="212" cy="404" rx="34" ry="22" fill="#fff2e4" opacity=".2" filter="url(#fsB8)"/>' +
    '<ellipse cx="428" cy="404" rx="34" ry="22" fill="#fff2e4" opacity=".2" filter="url(#fsB8)"/>' +
    both('<path d="M 444 648 C 424 682 388 712 352 724 C 384 712 418 684 434 644 Z" fill="#93583a" opacity=".26" filter="url(#fsB4)"/>') +
    '<ellipse cx="320" cy="666" rx="34" ry="22" fill="#fff2e4" opacity=".28" filter="url(#fsB8)"/>' +
    // nose side shadows
    '<path d="M 313 392 C 311 420 308 446 303 464" fill="none" stroke="#a5643e" stroke-width="8" opacity=".25" filter="url(#fsB4)" stroke-linecap="round"/>' +
    '<path d="M 330 392 C 335 424 341 452 347 472" fill="none" stroke="#a05f39" stroke-width="12" opacity=".38" filter="url(#fsB4)" stroke-linecap="round"/>' +
    '<ellipse cx="320" cy="512" rx="22" ry="6" fill="#8f5130" opacity=".22" filter="url(#fsB4)"/>' +
    '</g>' +
    // nose bridge + tip highlights, wings, nostrils
    '<path d="M 315 388 C 313 420 311 446 311.6 462" fill="none" stroke="#fff4e8" stroke-width="6.5" opacity=".55" filter="url(#fsB4)" stroke-linecap="round"/>' +
    '<ellipse cx="318.6" cy="464" rx="11" ry="9" fill="#fff4e8" opacity=".52" filter="url(#fsB4)"/>' +
    '<path d="M 300 511 C 308 518 314 515 320 507 C 326 515 332 518 340 511" fill="none" stroke="#8a4e30" stroke-width="3" opacity=".5" filter="url(#fsB2)" stroke-linecap="round"/>' +
    both(NOSE_WING) +
    // philtrum
    '<path d="M 314 516 C 315 528 316 540 317 549" fill="none" stroke="#b27652" stroke-width="4" opacity=".32" filter="url(#fsB2)" stroke-linecap="round"/>' +
    '<path d="M 326 516 C 325 528 324 540 323 549" fill="none" stroke="#b27652" stroke-width="4" opacity=".32" filter="url(#fsB2)" stroke-linecap="round"/>' +
    // mouth
    '<path d="M 260 604 C 278 590 299 582 320 589.6 C 341 582 362 590 380 604 C 356 601 336 599.4 320 602.4 C 304 599.4 284 601 260 604 Z" fill="url(#fsLipUp)"/>' +
    '<path d="M 263 606 C 281 626.6 302 634.6 320 634.6 C 338 634.6 359 626.6 377 606 C 352 611 288 611 263 606 Z" fill="url(#fsLipLo)"/>' +
    '<path d="M 257 604 C 286 600 354 600 383 604" fill="none" stroke="#5a2924" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>' +
    '<circle cx="259" cy="605" r="4.5" fill="#7a3d30" opacity=".4" filter="url(#fsB2)"/>' +
    '<circle cx="381" cy="605" r="4.5" fill="#7a3d30" opacity=".4" filter="url(#fsB2)"/>' +
    '<ellipse cx="320" cy="618" rx="25" ry="6.5" fill="#ffe9e2" opacity=".5" filter="url(#fsB2)"/>' +
    '<path d="M 288 643 C 302 652 338 652 352 643" fill="none" stroke="#9a5c39" stroke-width="7" opacity=".3" filter="url(#fsB4)" stroke-linecap="round"/>' +
    '<path d="M 296 563 C 305 575 335 575 344 563" fill="none" stroke="#a86843" stroke-width="3" opacity=".26" filter="url(#fsB2)" stroke-linecap="round"/>' +
    // eyes + brows (both sides)
    both(EYE) +
    both(BROW) +
    // front hair cap — outer silhouette and hairline meet at the temple corners
    '<path d="' + HAIR_CAP + '" fill="url(#fsHair)"/>' +
    '<path d="M 204 150 C 242 86 298 48 358 36" fill="none" stroke="#a07a57" stroke-width="20" opacity=".26" filter="url(#fsB8)" stroke-linecap="round"/>' +
    '<path d="M 282 74 C 304 54 334 44 364 40" fill="none" stroke="#8a6446" stroke-width="3" opacity=".35" stroke-linecap="round"/>' +
    '<path d="M 228 108 C 252 78 288 56 326 48" fill="none" stroke="#7d5a3f" stroke-width="2.4" opacity=".3" stroke-linecap="round"/>' +
    '<path d="M 398 58 C 428 74 452 102 468 136" fill="none" stroke="#6f4f37" stroke-width="2.4" opacity=".28" stroke-linecap="round"/>' +
    '<path d="M 130 330 C 128 296 134 268 146 244" fill="none" stroke="#6f4f37" stroke-width="2.2" opacity=".3" stroke-linecap="round"/>' +
    '<path d="M 510 330 C 512 296 506 268 494 244" fill="none" stroke="#6f4f37" stroke-width="2.2" opacity=".3" stroke-linecap="round"/>' +
    // soft hairline shadow on the forehead
    '<path d="M 162 222 C 198 170 250 122 320 114 C 390 122 442 170 478 222 C 446 194 396 158 320 150 C 244 158 194 194 162 222 Z" fill="#8f5738" opacity=".22" filter="url(#fsB4)"/>';

  // ------------------------------------------------------------------ side view (profile facing left)
  var SIDE_BASE =
    DEFS +
    // neck + shoulder
    '<path d="' + SIDE_NECK + '" fill="url(#fsNeck)"/>' +
    '<g clip-path="url(#fsSideNeckClip)"><ellipse cx="262" cy="660" rx="86" ry="30" fill="#7c4a2f" opacity=".45" filter="url(#fsSB8)"/></g>' +
    '<path d="M 184 840 C 200 796 232 780 262 778 L 262 840 Z" fill="url(#fsCloth)"/>' +
    '<path d="M 184 840 C 200 796 232 780 262 778" fill="none" stroke="#d3d7de" stroke-width="2"/>' +
    // hair mass (skull top, back, nape) — rounded nape
    '<path d="M 148 84 C 150 58 190 32 258 34 C 350 38 426 110 440 226 C 450 312 434 400 416 452 C 406 488 392 524 376 548 C 360 566 336 560 320 544 C 300 500 286 440 276 392 C 262 442 258 470 250 496 C 246 430 236 400 226 372 C 216 330 206 296 198 262 C 188 222 176 160 148 84 Z" fill="url(#fsSHair)"/>' +
    '<path d="M 220 96 C 288 70 366 106 408 190" fill="none" stroke="#a07a57" stroke-width="20" opacity=".22" filter="url(#fsSB8)" stroke-linecap="round"/>' +
    // face
    '<path d="' + FACE_SIDE + '" fill="url(#fsSSkin)" stroke="#b47c5a" stroke-opacity=".35" stroke-width="1.3"/>' +
    // shading clipped to profile
    '<g clip-path="url(#fsSideClip)">' +
    '<ellipse cx="196" cy="330" rx="70" ry="120" fill="#a3643d" opacity=".18" filter="url(#fsSB8)"/>' +
    '<ellipse cx="300" cy="420" rx="80" ry="120" fill="#9a5c39" opacity=".28" filter="url(#fsSB8)"/>' +
    '<ellipse cx="224" cy="640" rx="70" ry="40" fill="#93583a" opacity=".24" filter="url(#fsSB8)"/>' +
    '<ellipse cx="150" cy="250" rx="40" ry="60" fill="#fff4e8" opacity=".22" filter="url(#fsSB8)"/>' +
    '<ellipse cx="140" cy="450" rx="26" ry="18" fill="#fff2e4" opacity=".28" filter="url(#fsSB4)"/>' +
    '</g>' +
    // ear
    '<path d="M 238 338 C 272 314 306 336 308 386 C 310 440 297 488 274 506 C 256 518 234 508 228 480 C 220 446 224 396 238 338 Z" fill="url(#fsEar)" stroke="#b17a59" stroke-width="1.4" stroke-opacity=".45"/>' +
    '<path d="M 252 368 C 274 354 290 376 290 410 C 290 444 280 470 262 478" fill="none" stroke="#a5684a" stroke-width="7" opacity=".42" filter="url(#fsSB4)"/>' +
    '<ellipse cx="258" cy="428" rx="13" ry="22" fill="#7c4528" opacity=".36" filter="url(#fsSB4)"/>' +
    '<path d="M 244 398 C 262 390 276 404 274 424 C 272 442 262 452 248 452" fill="none" stroke="#8a4f32" stroke-width="3.2" opacity=".5" stroke-linecap="round"/>' +
    '<path d="M 226 434 C 236 428 243 434 241 445 C 239 453 233 456 229 452" fill="none" stroke="#7c4528" stroke-width="3.6" opacity=".5" stroke-linecap="round"/>' +
    // eye (profile)
    '<path d="M 120 346 C 128 333 145 328.6 158 335 C 162 338.4 163 344 160.6 348.4 C 146 355 131 353.6 120 346 Z" fill="url(#fsSclera)"/>' +
    '<circle cx="144" cy="343" r="11" fill="url(#fsIris)"/>' +
    '<circle cx="144" cy="343" r="11" fill="none" stroke="#1d0e06" stroke-width="1.5" opacity=".85"/>' +
    '<circle cx="144" cy="343" r="4.4" fill="#0f0805"/>' +
    '<circle cx="139.8" cy="338.8" r="2.6" fill="#ffffff" opacity=".92"/>' +
    '<path d="M 117 347 C 126 331.6 145 326.6 159.6 334 C 163.4 337.6 164.4 343.4 161 348 C 150 335.6 132 335 117 347 Z" fill="#24140c"/>' +
    '<path d="M 158 333.4 C 162.6 334.6 166 337.6 168 341" fill="none" stroke="#24140c" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M 124 327.6 C 134 320 150 319 161 324.6" fill="none" stroke="#8b5233" stroke-width="2" opacity=".5" filter="url(#fsSB2)" stroke-linecap="round"/>' +
    '<path d="M 124 360.6 C 137 368 153 368 163 361" fill="none" stroke="#fdeee1" stroke-width="4.5" opacity=".45" filter="url(#fsSB4)" stroke-linecap="round"/>' +
    // eyebrow
    '<path d="M 122 300 C 132 285 156 280.6 180 286.6 C 192 290 200 296 204 302.6 C 189 297 166 295.6 148 298.6 C 138 300 128 302.6 122 306 Z" fill="#3a2416" opacity=".86"/>' +
    '<path d="M 128 300 q 6 -8 14 -10 M 140 296 q 7 -8 16 -9 M 154 293 q 8 -6 17 -5 M 170 290 q 8 -3 16 0 M 186 290 q 8 -1 15 3" fill="none" stroke="#2a180d" stroke-width="1.7" opacity=".5" stroke-linecap="round"/>' +
    // nose wing shadow + nostril + tip highlight
    '<path d="M 112 480 C 118 494 104 502 96 500" fill="none" stroke="#94593a" stroke-width="4" opacity=".5" stroke-linecap="round"/>' +
    '<ellipse cx="95" cy="491.6" rx="6.6" ry="3.4" fill="#381c11" opacity=".75" transform="rotate(-8 95 491.6)"/>' +
    '<path d="M 78 462 C 84 468 92 470 98 468" fill="none" stroke="#fff4e8" stroke-width="5" opacity=".5" filter="url(#fsSB4)" stroke-linecap="round"/>' +
    // lips (profile) — clipped to the profile outline so nothing protrudes
    '<g clip-path="url(#fsSideClip)">' +
    '<path d="M 86 576 C 92 566 104 563 112 570 C 108 582 104 592 106 600 C 96 596 90 586 86 576 Z" fill="url(#fsLipUp)"/>' +
    '<path d="M 104 601 C 113 602 119 606 122 612 C 113 622 102 631 96 632 C 95 618 98 608 104 601 Z" fill="url(#fsLipLo)"/>' +
    '<ellipse cx="106" cy="617" rx="9" ry="4" fill="#ffe9e2" opacity=".45" filter="url(#fsSB2)"/>' +
    '</g>' +
    '<path d="M 101 598 C 107 601 113 604 120 605" fill="none" stroke="#5a2924" stroke-width="2.2" opacity=".85" stroke-linecap="round"/>' +
    // chin crease + jaw shading (clipped to the face so nothing smears outside)
    '<path d="M 100 636 C 112 643 122 646 132 648" fill="none" stroke="#9a5c39" stroke-width="5" opacity=".32" filter="url(#fsSB4)" stroke-linecap="round"/>' +
    '<g clip-path="url(#fsSideClip)"><path d="M 164 690 C 212 676 262 612 300 562" fill="none" stroke="#93583a" stroke-width="16" opacity=".26" filter="url(#fsSB8)" stroke-linecap="round"/></g>';

  // grid line coordinates (same numbers as tools/build_data.py)
  var ROW_Y0 = 84, ROW_DY = 52, CX = 320;
  var FRONT_DX = { O: 0, A: 7, B: 17, C: 30, D: 42, E: 56, G: 72, H: 88, K: 106, L: 122, M: 140, N: 158 };
  var SIDE_X = { L: 104, M: 146, N: 176, P: 208, Q: 242 };

  window.DC_FACE = {
    front: { w: 640, h: 840, base: FRONT_BASE, facePath: FACE_FRONT, clip: 'fclip' },
    side: { w: 480, h: 840, base: SIDE_BASE, facePath: FACE_SIDE, clip: 'sclip' },
    grid: { rowY0: ROW_Y0, rowDy: ROW_DY, cx: CX, frontDx: FRONT_DX, sideX: SIDE_X }
  };
})();

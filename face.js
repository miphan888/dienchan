/* Diện Chẩn — schematic face artwork (SVG) for the point map.
   The geometry follows the official grid: 12 equal horizontal rows 0..XII and
   vertical columns O, A, B, C, D, E, G, H, K, L, M, N, P, Q defined by
   anatomical landmarks (pupil line = G, inner eye corner = D, ...).
   Points are placed on the grid by tools/build_data.py; the grid lines drawn
   here are the reference rows/columns, not anatomy. */
(function () {
  'use strict';

  // --- front view -----------------------------------------------------------
  var FACE_FRONT =
    'M 160 230 ' +
    'C 152 262 150 282 152 300 ' +
    'C 154 330 156 350 158 372 ' +
    'C 162 410 168 440 176 470 ' +
    'C 186 508 198 545 214 580 ' +
    'C 232 618 250 652 272 684 ' +
    'C 288 706 304 718 320 720 ' +
    'C 336 718 352 706 368 684 ' +
    'C 390 652 408 618 426 580 ' +
    'C 442 545 454 508 464 470 ' +
    'C 472 440 478 410 482 372 ' +
    'C 484 350 486 330 488 300 ' +
    'C 490 282 488 262 480 230 ' +
    'A 160 146 0 0 0 160 230 Z';

  var FRONT_BASE =
    // neck + shoulders
    '<path class="skin" d="M 246 688 C 240 752 238 800 234 840 L 406 840 C 402 800 400 752 394 688 Z"/>' +
    '<path class="cloth" d="M 234 840 C 206 806 160 792 84 800 L 60 840 Z"/>' +
    '<path class="cloth" d="M 406 840 C 434 806 480 792 556 800 L 580 840 Z"/>' +
    '<path class="soft" d="M 234 840 C 262 800 300 784 320 780 C 340 784 378 800 406 840" />' +
    // ears
    '<path class="skin" d="M 158 352 C 128 340 112 376 114 414 C 116 454 132 486 156 490 Z"/>' +
    '<path class="skin" d="M 482 352 C 512 340 528 376 526 414 C 524 454 508 486 484 490 Z"/>' +
    '<path class="soft" d="M 140 380 C 128 404 128 440 140 462"/>' +
    '<path class="soft" d="M 500 380 C 512 404 512 440 500 462"/>' +
    // face
    '<path class="skin facepath" d="' + FACE_FRONT + '"/>' +
    // hair
    '<path class="hair" d="M 138 318 C 128 214 190 62 320 38 C 450 62 512 214 502 318 C 496 282 492 254 480 230 A 160 146 0 0 0 160 230 C 148 254 144 282 138 318 Z"/>' +
    '<path class="hair" d="M 160 230 C 148 252 142 292 140 330 C 148 300 152 266 160 246 Z"/>' +
    '<path class="hair" d="M 480 230 C 492 252 498 292 500 330 C 492 300 488 266 480 246 Z"/>' +
    // eyebrows
    '<path class="hair" d="M 348 300 C 362 279 392 269 424 275 C 442 279 456 288 464 301 C 446 292 420 288 396 291 C 376 293 360 298 348 305 Z"/>' +
    '<path class="hair" d="M 292 300 C 278 279 248 269 216 275 C 198 279 184 288 176 301 C 194 292 220 288 244 291 C 264 293 280 298 292 305 Z"/>' +
    // eyes (right = viewer right, left)
    '<path class="sclera" d="M 360 346 C 372 330 398 327 418 335 C 424 338 428 342 430 345 C 418 354 392 357 376 352 C 368 350 363 348 360 346 Z"/>' +
    '<circle class="iris" cx="392" cy="344" r="14"/><circle class="pupil" cx="392" cy="344" r="6"/><circle class="glint" cx="387" cy="339" r="3"/>' +
    '<path class="line" d="M 360 346 C 372 330 398 327 418 335 C 424 338 428 342 430 345"/>' +
    '<path class="soft" d="M 426 348 C 410 356 384 357 368 351"/>' +
    '<path class="sclera" d="M 280 346 C 268 330 242 327 222 335 C 216 338 212 342 210 345 C 222 354 248 357 264 352 C 272 350 277 348 280 346 Z"/>' +
    '<circle class="iris" cx="248" cy="344" r="14"/><circle class="pupil" cx="248" cy="344" r="6"/><circle class="glint" cx="243" cy="339" r="3"/>' +
    '<path class="line" d="M 280 346 C 268 330 242 327 222 335 C 216 338 212 342 210 345"/>' +
    '<path class="soft" d="M 214 348 C 230 356 256 357 272 351"/>' +
    // nose
    '<path class="soft" d="M 311 372 C 308 400 304 430 298 460"/>' +
    '<path class="soft" d="M 329 372 C 332 400 336 430 342 460"/>' +
    '<path class="line thin" d="M 362 476 C 364 494 354 508 338 510 C 330 511 324 508 321 503"/>' +
    '<path class="line thin" d="M 278 476 C 276 494 286 508 302 510 C 310 511 316 508 319 503"/>' +
    '<path class="soft" d="M 300 510 C 308 515 314 512 320 506 C 326 512 332 515 340 510"/>' +
    '<path class="soft" d="M 306 466 C 312 473 328 473 334 466"/>' +
    '<ellipse class="nostril" cx="305" cy="497" rx="6" ry="3.1"/>' +
    '<ellipse class="nostril" cx="335" cy="497" rx="6" ry="3.1"/>' +
    // philtrum
    '<path class="soft" d="M 313 514 C 314 526 315 536 316 546"/>' +
    '<path class="soft" d="M 327 514 C 326 526 325 536 324 546"/>' +
    // mouth
    '<path class="lips" d="M 262 604 C 282 589 302 582 320 589 C 338 582 358 589 378 604 C 356 601 336 599 320 602 C 304 599 284 601 262 604 Z"/>' +
    '<path class="lips lower" d="M 266 606 C 286 623 304 631 320 631 C 336 631 354 623 374 606 C 352 610 288 610 266 606 Z"/>' +
    '<path class="line thin" d="M 260 604 C 290 600 350 600 380 604"/>' +
    '<path class="soft" d="M 266 611 C 292 617 348 617 374 611"/>' +
    // chin crease
    '<path class="soft" d="M 283 652 C 300 661 340 661 357 652"/>';

  // --- side view (profile facing left) ---------------------------------------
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

  var SIDE_BASE =
    // neck
    '<path class="skin" d="M 168 690 C 172 756 178 800 184 840 L 386 840 C 376 780 366 706 356 636 Z"/>' +
    '<path class="cloth" d="M 184 840 C 200 796 232 780 262 778 L 262 840 Z"/>' +
    // hair (skull top + back + nape)
    '<path class="hair" d="M 148 84 C 150 60 190 34 258 36 C 350 40 424 110 438 226 C 448 312 432 400 414 452 C 402 490 384 534 372 566 C 366 590 368 620 372 650 C 360 610 344 570 322 548 C 300 500 286 440 276 392 C 262 442 258 470 250 496 C 246 430 236 400 226 372 C 216 330 206 296 198 262 C 188 222 176 160 148 84 Z"/>' +
    // face skin
    '<path class="skin facepath" d="' + FACE_SIDE + '"/>' +
    // ear
    '<path class="skin" d="M 236 336 C 270 310 308 332 310 384 C 312 440 298 490 274 508 C 256 520 232 510 226 480 C 218 446 222 394 236 336 Z"/>' +
    '<path class="soft" d="M 250 372 C 272 358 290 378 290 412 C 290 446 280 470 262 478"/>' +
    '<path class="soft" d="M 246 398 C 262 392 276 404 275 424 C 274 440 264 452 250 452"/>' +
    '<path class="soft" d="M 228 432 C 238 426 244 432 242 444 C 240 452 234 456 230 452"/>' +
    // eye (profile)
    '<path class="sclera" d="M 122 346 C 130 334 148 331 160 338 C 164 342 164 347 160 350 C 146 355 132 354 122 346 Z"/>' +
    '<circle class="iris" cx="146" cy="344" r="12"/><circle class="pupil" cx="146" cy="344" r="5"/><circle class="glint" cx="142" cy="339" r="2.6"/>' +
    '<path class="line" d="M 122 346 C 130 334 148 331 160 338 C 164 342 164 347 160 350"/>' +
    // eyebrow
    '<path class="hair" d="M 122 300 C 132 286 156 282 178 288 C 190 292 198 297 202 303 C 188 298 166 296 148 299 C 138 300 128 302 122 305 Z"/>' +
    // nostril
    '<ellipse class="nostril" cx="96" cy="492" rx="7" ry="3.2"/>' +
    // mouth line, chin crease
    '<path class="line thin" d="M 86 576 C 96 590 104 598 112 602"/>' +
    '<path class="soft" d="M 100 636 C 112 642 122 646 130 648"/>' +
    '<path class="soft" d="M 108 600 C 116 604 122 606 128 606"/>';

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

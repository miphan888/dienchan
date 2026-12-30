/* Diện Chẩn — interactive diagram artwork (đồ hình phản chiếu / đồng ứng).
   Coordinates follow face.js (front face viewBox 0 0 640 840):
   rows 0..XII at y = 84 + 52*i ; columns dx from centre x=320:
   O 0, A 7, B 17, C 30, D 42, E 56, G 72, H 88, K 106, L 122, M 140, N 158.
   Shapes are schematic illustrations of the descriptions in the lectures;
   zone `m: true` means the shape is mirrored across the face midline (x=320). */
(function () {
  'use strict';

  var M = 640; // mirror axis transform: translate(640 0) scale(-1 1)

  // ------------------------------------------------------------------ nội tạng
  var noiTang = {
    view: 'front',
    groups: [{
      name: 'Trên mặt', zones: [
        { n: '1', name: 'Tim, động mạch phổi', face: 'Đầu mũi đến Sơn căn', lx: 346, ly: 492,
          shape: '<ellipse cx="320" cy="466" rx="15" ry="15"/><rect x="316.5" y="378" width="7" height="80" rx="3.5"/>' },
        { n: '2', name: 'Phổi', face: 'Vùng dưới ngọa tàm (mí mắt dưới)', lx: 450, ly: 360, m: true,
          shape: '<path d="M366 350 C384 367 420 367 432 349 C428 375 376 382 366 350 Z"/>' },
        { n: '3', name: 'Gan – Mật', face: 'Mép phải, dưới xương gò má bên mặt (dưới vùng phổi)', lx: 232, ly: 438,
          shape: '<ellipse cx="232" cy="438" rx="34" ry="26"/>' },
        { n: '4', name: 'Dạ dày, lách', face: 'Cũng vùng trên nhưng bên trái', lx: 408, ly: 438,
          shape: '<ellipse cx="408" cy="438" rx="34" ry="26"/>' },
        { n: '5', name: 'Dạ dày, lá mía (tụy tạng)', face: 'Bờ môi trên', lx: 320, ly: 584,
          shape: '<path d="M268 600 C286 584 304 578 320 586 C336 578 354 584 372 600 C350 596 290 596 268 600 Z"/>' },
        { n: '6', name: 'Ruột non', face: 'Viền trắng quanh môi trên và phần dưới của bờ môi dưới', lx: 406, ly: 644,
          shape: '<path d="M320 571 C358 571 388 584 388 606 C388 631 356 647 320 647 C284 647 252 631 252 606 C252 584 282 571 320 571 Z" class="outline"/>' },
        { n: '7', name: 'Tử cung, noãn sào, bọng đái', face: 'Chỗ lồi nhất của ụ cằm xuống chót cằm', lx: 320, ly: 694,
          shape: '<path d="M286 664 C298 655 342 655 354 664 C360 688 350 712 320 719 C290 712 280 688 286 664 Z"/>' },
        { n: '8', name: 'Thận – tuyến thượng thận', face: 'Từ phần khóe trở lên đụng đường ngang qua giữa Nhân trung', lx: 250, ly: 522, m: true,
          shape: '<ellipse cx="272" cy="534" rx="20" ry="12"/>' },
        { n: '9', name: 'Bờ sườn', face: 'Từ nếp nhăn mũi má chéo xuống dưới xương gò má (giữa rãnh Nhân trung)', lx: 260, ly: 586, m: true,
          shape: '<path d="M298 506 L280 598" class="stroke"/>' },
        { n: '10', name: 'Xương ức – Thực quản, khí quản', face: 'Sống mũi', lx: 360, ly: 404,
          shape: '<path d="M309 358 C306 400 300 438 296 468 L344 468 C340 438 334 400 331 358 Z" class="outline"/>' }
      ]
    }]
  };

  // ------------------------------------------------------------------ ngoại vi Âm (hình người đàn bà)
  var am = {
    view: 'front',
    groups: [{
      name: 'Đồ hình Âm — hình người đàn bà', zones: [
        { n: '1', name: 'Đỉnh đầu', face: 'Khu vực giữa mí tóc trán', lx: 320, ly: 76,
          shape: '<ellipse cx="320" cy="98" rx="16" ry="9"/>' },
        { n: '2', name: 'Hai mắt', face: 'Khu vực nằm hai bên vùng giữa trán', lx: 374, ly: 118, m: true,
          shape: '<circle cx="374" cy="118" r="13"/>' },
        { n: '3', name: 'Mũi', face: 'Đoạn từ giữa trán đến ấn đường', lx: 320, ly: 190,
          shape: '<rect x="310" y="128" width="20" height="132" rx="10"/>' },
        { n: '4', name: 'Nhân trung', face: 'Đoạn từ ấn đường đến Sơn căn', lx: 320, ly: 296,
          shape: '<rect x="313" y="266" width="14" height="58" rx="7"/>' },
        { n: '5', name: 'Môi, miệng, lưỡi', face: 'Sơn căn (chỗ thấp nhất sống mũi giữa hai mắt)', lx: 356, ly: 338,
          shape: '<ellipse cx="320" cy="340" rx="17" ry="8"/>' },
        { n: '6', name: 'Cằm', face: 'Khu vực sống mũi sát với sơn căn', lx: 320, ly: 376,
          shape: '<rect x="314" y="356" width="12" height="34" rx="6"/>' },
        { n: '7', name: 'Khớp vai', face: 'Chỗ hõm dưới cung gò má (vùng huyệt hạ quan)', lx: 400, ly: 486, m: true,
          shape: '<circle cx="400" cy="486" r="12"/>' },
        { n: '8', name: 'Hai vú', face: 'Hai gò má', lx: 412, ly: 428, m: true,
          shape: '<ellipse cx="412" cy="428" rx="20" ry="18"/>' },
        { n: '9', name: 'Cánh tay, cùi chỏ', face: 'Đoạn từ hõm dưới cung gò má chéo 45° xuống dưới và ra trước đến ngang dái tai, viền mũi rồi theo nếp nhăn mũi má đến quá khóe miệng ~1 cm', lx: 406, ly: 562, m: true,
          shape: '<path d="M406 500 C394 530 380 560 368 594" class="stroke"/>' },
        { n: '10', name: 'Âm hộ (âm đạo – tử cung)', face: 'Nhân trung', lx: 320, ly: 548,
          shape: '<ellipse cx="320" cy="548" rx="10" ry="14"/>' },
        { n: '11', name: 'Noãn sào', face: 'Hai bên nhân trung', lx: 363, ly: 548, m: true,
          shape: '<circle cx="297" cy="548" r="8"/>' },
        { n: '12', name: 'Háng', face: 'Viền mũi', lx: 320, ly: 514,
          shape: '<path d="M298 504 C306 518 334 518 342 504" class="stroke"/>' },
        { n: '13', name: 'Vùng đùi, gối', face: 'Vùng từ đầu trên mũi xuống bờ môi trên, kéo dài ra đến đầu xương quai hàm (huyệt giáp xa)', lx: 258, ly: 660, m: true,
          shape: '<path d="M340 514 C352 540 364 566 378 590" class="stroke thin"/>' },
        { n: '14', name: 'Đầu gối và cẳng chân', face: 'Từ huyệt giáp xa chéo 45° xuống dưới và ra trước đến bờ dưới xương hàm dưới', lx: 254, ly: 618, m: true,
          shape: '<path d="M372 600 C366 632 354 660 342 682" class="stroke"/>' },
        { n: '15', name: 'Các ngón chân', face: 'Dọc theo bờ dưới xương hàm dưới đến cằm (ngón cái về phía quai hàm, ngón út về phía quai hàm)', lx: 300, ly: 716, m: true,
          shape: '<path d="M262 648 C282 678 300 702 316 718" class="stroke dots"/>' }
      ]
    }]
  };

  // ------------------------------------------------------------------ ngoại vi Dương (hình người đàn ông)
  var duong = {
    view: 'front',
    groups: [{
      name: 'Đồ hình Dương — hình người đàn ông', zones: [
        { n: '1', name: 'Đỉnh đầu', face: 'Giữa trán', lx: 320, ly: 190,
          shape: '<circle cx="320" cy="190" r="24"/>' },
        { n: '2', name: 'Chẩm và cổ gáy', face: 'Phần trên ấn đường', lx: 320, ly: 250,
          shape: '<rect x="303" y="234" width="34" height="24" rx="11"/>' },
        { n: '3', name: 'Hai cánh tay', face: 'Hai chân mày và gờ cung mày', lx: 420, ly: 262, m: true,
          shape: '<path d="M356 292 C386 272 420 268 452 284" class="stroke"/>' },
        { n: '4', name: 'Khớp vai', face: 'Đầu mày', lx: 340, ly: 276, m: true,
          shape: '<circle cx="352" cy="292" r="10"/>' },
        { n: '5', name: 'Cùi chỏ', face: 'Góc nhọn của chân mày', lx: 366, ly: 300, m: true,
          shape: '<circle cx="366" cy="308" r="7"/>' },
        { n: '6', name: 'Cổ tay', face: 'Chỗ hõm dưới gờ chân mày', lx: 386, ly: 318, m: true,
          shape: '<circle cx="378" cy="320" r="6"/>' },
        { n: '7', name: 'Bàn tay (úp) và các ngón', face: 'Từ cuối chân mày ra thái dương và theo viền tóc mai xuống đến ngang đỉnh xương má (ngón cái ở thái dương, ngón út ngang đỉnh xương gò má)', lx: 462, ly: 344, m: true,
          shape: '<path d="M446 284 C470 298 478 330 476 376 C466 382 452 376 448 364 C452 336 446 310 434 296 Z"/>' },
        { n: '8', name: 'Cột sống (sống lưng)', face: 'Sống mũi', lx: 320, ly: 418,
          shape: '<rect x="312" y="374" width="16" height="84" rx="8"/>' },
        { n: '9', name: 'Mông', face: 'Cánh mũi', lx: 356, ly: 492, m: true,
          shape: '<circle cx="355" cy="492" r="14"/>' },
        { n: '10', name: 'Hậu môn', face: 'Đầu trên rãnh nhân trung', lx: 320, ly: 524,
          shape: '<circle cx="320" cy="524" r="6"/>' },
        { n: '11', name: 'Dương vật', face: 'Nhân trung', lx: 320, ly: 560,
          shape: '<rect x="314" y="532" width="12" height="26" rx="6"/>' },
        { n: '12', name: 'Dịch hoàn', face: 'Hai bên nhân trung', lx: 344, ly: 549, m: true,
          shape: '<circle cx="304" cy="548" r="6.5"/>' },
        { n: '13', name: 'Háng – đùi', face: 'Từ viền mũi qua bờ môi trên', lx: 374, ly: 590, m: true,
          shape: '<ellipse cx="298" cy="590" rx="21" ry="9"/>' },
        { n: '14', name: 'Nhượng chân và gối', face: 'Khóe miệng và khu vực bọng má', lx: 248, ly: 632, m: true,
          shape: '<circle cx="262" cy="606" r="15"/>' },
        { n: '15', name: 'Cẳng chân, cổ chân, bàn chân, ngón chân', face: 'Từ bọng má chéo xuống cằm', lx: 296, ly: 676, m: true,
          shape: '<path d="M272 622 C280 650 294 678 312 700" class="stroke"/>' },
        { n: '16', name: 'Gót chân', face: 'Bờ cong ụ cằm', lx: 352, ly: 668,
          shape: '<path d="M280 654 C298 668 342 668 360 654" class="stroke"/>' },
        { n: '17', name: 'Các đầu ngón chân', face: 'Từ chóp cằm ra theo bờ dưới xương hàm dưới', lx: 280, ly: 716, m: true,
          shape: '<circle cx="306" cy="717" r="5"/><circle cx="296" cy="712" r="5"/><circle cx="286" cy="707" r="5"/>' }
      ]
    }]
  };

  // ------------------------------------------------------------------ não bộ
  var naoBo = {
    view: 'front',
    groups: [{
      name: 'Não bộ', zones: [
        { n: '1', name: 'Bán cầu đại não', face: 'Hai bên trán', lx: 384, ly: 196, m: true,
          shape: '<ellipse cx="384" cy="196" rx="40" ry="44"/>' },
        { n: '2', name: 'Thân não, tiểu não', face: 'Vùng sơn căn – ấn đường', lx: 366, ly: 330,
          shape: '<ellipse cx="320" cy="330" rx="22" ry="22"/>' },
        { n: '3', name: 'Não trung gian', face: 'Vùng trên ấn đường', lx: 320, ly: 270,
          shape: '<ellipse cx="320" cy="270" rx="16" ry="19"/>' },
        { n: '4', name: 'Tủy sống', face: 'Sống mũi', lx: 320, ly: 412,
          shape: '<rect x="312" y="370" width="16" height="86" rx="8"/>' }
      ]
    }]
  };

  // ------------------------------------------------------------------ sinh dục nam / nữ
  var sinhDuc = {
    view: 'front',
    groups: [
      { name: 'Nam', zones: [
        { n: '1', name: 'Ống dẫn tiểu', face: 'Viền lông mày', lx: 420, ly: 270, m: true,
          shape: '<path d="M350 292 C384 276 420 274 456 288" class="stroke"/>' },
        { n: '2', name: 'Bàng quang', face: 'Ổ mắt', lx: 452, ly: 344, m: true,
          shape: '<ellipse cx="392" cy="344" rx="36" ry="17"/>' },
        { n: '3', name: 'Bộ phận sinh dục', face: 'Nguyên lỗ mũi', lx: 366, ly: 500,
          shape: '<circle cx="305" cy="497" r="12"/><circle cx="335" cy="497" r="12"/>' }
      ] },
      { name: 'Nữ', zones: [
        { n: '1', name: 'Vòi trứng', face: 'Lông mày', lx: 420, ly: 270, m: true,
          shape: '<path d="M350 292 C384 276 420 274 456 288" class="stroke"/>' },
        { n: '2', name: 'Buồng trứng', face: 'Ổ mắt', lx: 452, ly: 344, m: true,
          shape: '<ellipse cx="392" cy="344" rx="36" ry="17"/>' },
        { n: '3', name: 'Đáy tử cung', face: 'Giữa hai lông mày', lx: 320, ly: 262,
          shape: '<circle cx="320" cy="290" r="11"/>' },
        { n: '4', name: 'Tử cung', face: 'Sống mũi', lx: 320, ly: 420,
          shape: '<rect x="311" y="350" width="18" height="100" rx="9"/>' },
        { n: '5', name: 'Âm hộ', face: 'Lỗ mũi', lx: 366, ly: 500,
          shape: '<circle cx="305" cy="497" r="12"/><circle cx="335" cy="497" r="12"/>' }
      ] }
    ]
  };

  // ------------------------------------------------------------------ 6 vùng bạch huyết
  var bachHuyet = {
    view: 'front',
    groups: [{
      name: '6 vùng phản chiếu hệ bạch huyết', zones: [
        { n: '1', name: 'Vùng 1 — chữ V từ đầu mày xuống hai bên sơn căn', face: 'Gạch từ đầu mày xuống 2 bên sơn căn (vùng sống mũi giữa 2 viền mũi)', lx: 320, ly: 356,
          shape: '<path d="M350 294 C342 316 332 330 320 342 C308 330 298 316 290 294" class="stroke"/>' },
        { n: '2', name: 'Vùng 2 — dọc sống mũi', face: 'Gạch dọc sống mũi từ sơn căn đến đầu mũi', lx: 320, ly: 424,
          shape: '<path d="M320 356 L320 466" class="stroke"/>' },
        { n: '3', name: 'Vùng 3 — hai viền mũi', face: 'Gạch 2 viền mũi', lx: 376, ly: 516, m: true,
          shape: '<path d="M292 466 C288 490 302 508 318 510" class="stroke"/>' },
        { n: '4', name: 'Vùng 4 — hai pháp lệnh', face: 'Gạch 2 pháp lệnh (nếp nhăn mũi – má) xuống quá khóe miệng', lx: 254, ly: 560, m: true,
          shape: '<path d="M296 500 C282 540 272 574 262 614" class="stroke"/>' },
        { n: '5', name: 'Vùng 5 — viền cong quanh ụ cằm', face: 'Gạch viền cong quanh ụ cằm', lx: 320, ly: 678,
          shape: '<path d="M276 650 C296 672 344 672 364 650" class="stroke"/>' },
        { n: '6', name: 'Vùng 6 — quanh tai', face: 'Gạch quanh tai (trước và sau) từ huyệt 16 → 14 → vòng qua phía sau tai đi qua huyệt 15, 54, 55 rồi vòng ra huyệt 16 trở lại', lx: 548, ly: 420, m: true,
          shape: '<ellipse cx="512" cy="420" rx="26" ry="84" class="outline dots"/>' }
      ]
    }]
  };

  // ------------------------------------------------------------------ đồng ứng bàn tay
  function handArt() {
    var zones = [];
    var tips = [
      ['Ngón trỏ', 160, 124], ['Ngón giữa', 213, 86], ['Ngón áp út', 266, 110], ['Ngón út', 315, 158], ['Ngón cái', 68, 268]
    ];
    tips.forEach(function (t, i) {
      zones.push({ n: String(i + 1), name: 'Đầu ' + t[0].toLowerCase(), desc: 'Đầu mỗi ngón tay tương ứng với đầu con người. Đau đầu: ấn sinh huyệt hoặc hơ ngải cứu ở đầu các ngón tay (thường dùng ngón giữa — ngón giữa cũng ứng với đỉnh đầu).', x: t[1], y: t[2], lx: t[1] + 4, ly: t[2] - 22 });
    });
    var joints = [
      ['Khớp ngón trỏ', 160, 172], ['Khớp ngón trỏ (gốc)', 160, 210], ['Khớp ngón giữa', 213, 150], ['Khớp ngón giữa (gốc)', 213, 200],
      ['Khớp ngón áp út', 266, 162], ['Khớp ngón áp út (gốc)', 266, 206], ['Khớp ngón út', 315, 186], ['Khớp ngón út (gốc)', 315, 215],
      ['Khớp ngón cái', 86, 292], ['Khớp ngón cái (gốc)', 112, 326]
    ];
    joints.forEach(function (t, i) {
      zones.push({ n: String(i + 6), name: t[0], desc: 'Các khớp ngón tay tương ứng với khớp vai và khớp gối. Đau vai, đau khớp gối: tác động vào các khớp ngón tay (ấn sinh huyệt hoặc hơ ngải cứu).', x: t[1], y: t[2], joint: true, lx: t[1] + 22, ly: t[2] + 4 });
    });
    var base =
      '<g class="hand">' +
      '<path class="skin" d="M120 252 C120 232 134 220 152 220 L308 220 C326 220 340 232 340 252 L340 424 C340 462 312 488 274 488 L186 488 C148 488 120 462 120 424 Z"/>' +
      '<path class="skin" d="M178 486 L282 486 L290 560 L170 560 Z"/>' +
      '<path class="skin" d="M138 232 L138 126 C138 110 148 100 162 100 C176 100 186 110 186 126 L186 232 Z"/>' +
      '<path class="skin" d="M190 232 L190 88 C190 70 200 60 214 60 C228 60 238 70 238 88 L238 232 Z"/>' +
      '<path class="skin" d="M243 232 L243 112 C243 96 253 86 267 86 C281 86 291 96 291 112 L291 232 Z"/>' +
      '<path class="skin" d="M296 232 L296 160 C296 146 304 138 316 138 C328 138 336 146 336 160 L336 232 Z"/>' +
      '<path class="skin" d="M124 354 C98 342 66 308 56 278 C50 260 64 244 82 252 C104 262 122 286 138 310 Z"/>' +
      '<path class="soft" d="M144 322 C190 306 252 308 316 326"/>' +
      '<path class="soft" d="M150 364 C200 356 262 360 310 376"/>' +
      '<path class="soft" d="M200 280 C196 330 196 400 204 470"/>' +
      '</g>';
    return {
      view: 'hand', base: base, w: 460, h: 580, title: 'Đồ hình đồng ứng bàn tay',
      groups: [{
        name: 'Bàn tay — các đầu ngón và khớp ngón', zones: zones,
        notes: ['Bàn tay úp đồng ứng với não bộ — hơ ngải cứu trên lưng bàn tay hỗ trợ tuần hoàn máu não.',
                'Nắm tay giơ ngón cái đồng ứng với trái tim — mở ra, nắm lại bàn tay tác động tốt đến nhịp tim, hỗ trợ hạ huyết áp.']
      }]
    };
  }

  window.DC_ART = {
    'noi-tang': noiTang,
    'ngoai-vi': { view: 'front', groups: [am.groups[0], duong.groups[0]] },
    'ngoai-vi-am': am,
    'ngoai-vi-duong': duong,
    'nao-bo': naoBo,
    'sinh-duc': sinhDuc,
    'bach-huyet': bachHuyet,
    'dong-ung': handArt()
  };
})();

/* ===== Dữ liệu Bài 1 (theo bản thiết kế đã duyệt) ===== */
/* Timestamp: suy ra từ khoảng lặng, mọi mục đều là "cần đối chiếu" cho tới khi người dạy nghe xác nhận. */

const CFG = {
  screen4: true,   // Màn 4 Chữ Hán (tuỳ chọn). Đặt false để bỏ, bài còn 11 màn.
  verify: false    // Chế độ kiểm tra timestamp: bật bằng nút "Kiểm tra audio" hoặc ?verify=1
};

const GROUPS = {
  1: { file: '01-2', title: 'Bài khoá 1', key: 'g1' },
  2: { file: '01-4', title: 'Bài khoá 2', key: 'g2' },
  3: { file: '01-6', title: 'Bài khoá 3', key: 'g3' }
};

const WORDS = [
  { id: 'nihao', zh: '你好', py: 'nǐ hǎo', vi: 'xin chào', pos: 'cụm chào hỏi', g: 1, seg: [[0, 0.96], [1.84, 2.78]] },
  { id: 'wanglaoshi', zh: '王老师', py: 'Wáng lǎoshī', vi: 'cô Vương', pos: 'danh từ riêng', g: 1, seg: [[3.54, 4.44], [5.36, 6.32]] },
  { id: 'dajia', zh: '大家', py: 'dàjiā', vi: 'mọi người', pos: 'đại từ', g: 2, seg: [[0, 0.82], [1.57, 2.34]] },
  { id: 'hao', zh: '好', py: 'hǎo', vi: 'tốt, khoẻ', pos: 'tính từ', g: 2, seg: [[2.79, 3.42], [3.85, 4.59]] },
  { id: 'xuesheng', zh: '学生', py: 'xuéshēng', vi: 'học sinh', pos: 'danh từ', g: 2, seg: [[5.09, 5.81], [6.26, 7.13]] },
  { id: 'men', zh: '们', py: 'men', vi: 'thêm sau đại từ hoặc danh từ chỉ người để chỉ số nhiều', pos: 'hậu tố', note: 'Hậu tố số nhiều: 你们, 同学们', g: 2, seg: [[8.29, 8.47], [9.15, 9.4]] },
  { id: 'laoshi', zh: '老师', py: 'lǎoshī', vi: 'giáo viên', pos: 'danh từ', g: 2, seg: [[10.81, 11.49], [12.15, 12.99]] },
  { id: 'nin', zh: '您', py: 'nín', vi: 'ngài, bạn (kính trọng)', pos: 'đại từ', note: 'Kính trọng, dùng với thầy cô, người lớn tuổi', g: 2, seg: [[13.64, 14.14], [14.88, 15.45]] },
  { id: 'nimen', zh: '你们', py: 'nǐmen', vi: 'các bạn', pos: 'đại từ', g: 2, seg: [[16.33, 16.83], [17.47, 18.3]] },
  { id: 'xiexie', zh: '谢谢', py: 'xièxie', vi: 'cảm ơn', pos: 'động từ', g: 3, seg: [[0, 0.87], [1.62, 2.37]] },
  { id: 'bukeqi', zh: '不客气', py: 'bú kèqi', vi: 'không có gì, đừng khách sáo', pos: 'cụm từ', g: 3, seg: [[3.2, 4.02], [4.78, 5.68]] },
  { id: 'tongxue', zh: '同学', py: 'tóngxué', vi: 'bạn học', pos: 'danh từ', g: 3, seg: [[6.27, 7.11], [7.74, 8.67]] },
  { id: 'zaijian', zh: '再见', py: 'zàijiàn', vi: 'tạm biệt', pos: 'động từ', g: 3, seg: [[9.22, 10.01], [10.64, 11.68]] }
];
WORDS.forEach(w => { w.file = GROUPS[w.g].file; });
const W = Object.fromEntries(WORDS.map(w => [w.id, w]));

const ROLES = {
  wang: { zh: '王一飞', vi: 'cô Vương', img: 'Bai_01/avatar-wang.png', alt: 'Cô Vương' },
  yu: { zh: '小语', vi: 'Tiểu Ngữ', img: 'Bai_01/avatar-xiaoyu.png', alt: 'Trợ lý AI Tiểu Ngữ' },
  stu: { zh: '学生们', vi: 'các học sinh', img: 'Bai_01/avatar-students.png', alt: 'Nhóm học sinh' }
};

const DIALOGS = [
  {
    id: 'd1', file: '01-1', key: 'd1',
    scene: 'Bai_01/L1-office-greeting.webp', alt: 'Cô Vương ngồi ở bàn làm việc vẫy tay chào Tiểu Ngữ trong văn phòng',
    title: 'Hội thoại 1: Chào ở văn phòng', zh: '课文 1', py: 'kèwén yī',
    sub: 'Ngày đầu đi học, ở văn phòng, cô Vương chào trợ lý AI Tiểu Ngữ.',
    roles: ['wang', 'yu'],
    lines: [
      { r: 'wang', zh: 'AI小语，你好！', py: 'AI Xiǎoyǔ, nǐ hǎo!', vi: 'Chào AI Tiểu Ngữ!', seg: [0.47, 2.68] },
      { r: 'yu', zh: '王老师，你好！', py: 'Wáng lǎoshī, nǐ hǎo!', vi: 'Chào cô Vương!', seg: [4.03, 5.88] }
    ]
  },
  {
    id: 'd2', file: '01-3', key: 'd2',
    scene: 'Bai_01/L1-class-greeting.webp', alt: 'Cô Vương và Tiểu Ngữ đứng trước lớp, ba học sinh ngồi nghe',
    title: 'Hội thoại 2: Chào ở lớp học', zh: '课文 2', py: 'kèwén èr',
    sub: 'Ngày đầu đi học, trên lớp, học sinh học cách chào hỏi.',
    roles: ['wang', 'yu', 'stu'],
    lines: [
      { r: 'wang', zh: '大家好！', py: 'Dàjiā hǎo!', vi: 'Chào cả lớp!', seg: [0, 1.01] },
      { r: 'stu', zh: '老师，您好！', py: 'Lǎoshī, nín hǎo!', vi: 'Chào cô ạ!', seg: [2.22, 4.21], nin: true },
      { r: 'yu', zh: '你们好！', py: 'Nǐmen hǎo!', vi: 'Chào các bạn!', seg: [5.44, 6.27] },
      { r: 'stu', zh: '你好，小语！', py: 'Nǐ hǎo, Xiǎoyǔ!', vi: 'Chào Tiểu Ngữ!', seg: [7.36, 9.14] }
    ]
  },
  {
    id: 'd3', file: '01-5', key: 'd3',
    scene: 'Bai_01/L1-thanks-bye.webp', alt: 'Học sinh vẫy tay tạm biệt, cô Vương và Tiểu Ngữ vẫy lại',
    title: 'Hội thoại 3: Cảm ơn và tạm biệt', zh: '课文 3', py: 'kèwén sān',
    sub: 'Ngày đầu đi học, trên lớp, học sinh học cách nói cảm ơn và tạm biệt.',
    roles: ['wang', 'yu', 'stu'],
    lines: [
      { r: 'stu', zh: '谢谢！', py: 'Xièxie!', vi: 'Cảm ơn ạ!', seg: [0, 0.93] },
      { r: 'yu', zh: '不客气！', py: 'Bú kèqi!', vi: 'Không có gì!', seg: [2.17, 2.8] },
      { r: 'wang', zh: '同学们，再见！', py: 'Tóngxuémen, zàijiàn!', vi: 'Các em, tạm biệt!', seg: [4.28, 5.76] },
      { r: 'stu', zh: '老师，再见！', py: 'Lǎoshī, zàijiàn!', vi: 'Cô ơi, tạm biệt ạ!', seg: [7.19, 8.8] }
    ]
  }
];

/* Màn 2: Khởi động */
const Q_WARM = [
  { img: 'Bai_01/L1-office-greeting.webp', alt: 'Văn phòng: cô Vương chào Tiểu Ngữ',
    q: 'Ngày đầu đến lớp, bạn gặp cô Vương. Bạn nói gì?',
    o: [{ t: '王老师，你好！', s: 'Wáng lǎoshī, nǐ hǎo!', ok: true }, { t: '不客气！', s: 'Bú kèqi!' }, { t: '再见！', s: 'Zàijiàn!' }],
    aud: ['01-1', 4.03, 5.88], ans: '王老师，你好！' },
  { img: 'Bai_01/L1-class-greeting.webp', alt: 'Lớp học: học sinh chào hỏi',
    q: 'Bạn học nói 谢谢！ với bạn. Bạn đáp lại thế nào?',
    o: [{ t: '你好！', s: 'Nǐ hǎo!' }, { t: '不客气！', s: 'Bú kèqi!', ok: true }, { t: '大家好！', s: 'Dàjiā hǎo!' }],
    aud: ['01-5', 2.17, 2.8], ans: '不客气！' },
  { img: 'Bai_01/L1-thanks-bye.webp', alt: 'Lớp học: cuối giờ vẫy tay tạm biệt',
    q: 'Hết giờ học, bạn chào thầy cô bằng câu nào?',
    o: [{ t: '谢谢！', s: 'Xièxie!' }, { t: '老师，再见！', s: 'Lǎoshī, zàijiàn!', ok: true }, { t: '你们好！', s: 'Nǐmen hǎo!' }],
    aud: ['01-5', 7.19, 8.8], ans: '老师，再见！' }
];

/* Màn 5: Mẫu câu */
const PAT1 = [
  { zh: '你好！', py: 'nǐ hǎo', vi: 'chào bạn (thân mật)', file: '01-2', seg: [0, 0.96], id: 'p-nihao' },
  { zh: '老师，您好！', py: 'Lǎoshī, nín hǎo', vi: 'chào thầy cô, người lớn tuổi (kính trọng)', file: '01-3', seg: [2.22, 4.21], id: 'p-ninhao' },
  { zh: '你们好！', py: 'nǐmen hǎo', vi: 'chào các bạn', file: '01-3', seg: [5.44, 6.27], id: 'p-nimenhao' },
  { zh: '大家好！', py: 'dàjiā hǎo', vi: 'chào mọi người', file: '01-3', seg: [0, 1.01], id: 'p-dajiahao' }
];
const PAT2 = [
  { base: '你', men: '们', res: '你们', py: 'nǐ → nǐmen', vi: 'bạn → các bạn', file: '01-4', seg: [16.33, 16.83], id: 'm-nimen' },
  { base: '学生', men: '们', res: '学生们', py: 'xuéshēng → xuéshēngmen', vi: 'học sinh → các học sinh', id: 'm-xuesheng', none: true },
  { base: '同学', men: '们', res: '同学们', py: 'tóngxué → tóngxuémen', vi: 'bạn học → các bạn học', file: '01-5', seg: [4.28, 4.96], id: 'm-tongxue' }
];

/* Màn 4: Chữ Hán */
const HANZI = [
  { zh: '好', py: 'hǎo', strokes: 6, parts: [['女', 'nǚ', 'phụ nữ'], ['子', 'zǐ', 'con']], tip: 'Người mẹ ở cạnh con thì “tốt, khoẻ”.', file: '01-4', seg: [3.85, 4.59] },
  { zh: '们', py: 'men', strokes: 5, parts: [['亻', 'rén', 'người'], ['门', 'mén', 'cửa']], tip: 'Nhiều người đứng ở cửa là “số nhiều”.', file: '01-4', seg: [8.29, 8.47] }
];

/* Màn 9: Luyện nghe (cần cắt từng câu từ audio, nên chờ xác minh timestamp) */
const Q_LISTEN = [
  { q: 'Ai đang chào ai?', aud: ['01-3', 2.22, 4.21],
    o: [{ t: 'Học sinh chào cô giáo', ok: true }, { t: 'Cô giáo chào học sinh' }, { t: 'Hai bạn học chào nhau' }],
    line: { zh: '老师，您好！', py: 'Lǎoshī, nín hǎo!', vi: 'Chào cô ạ!' }, ans: 'Học sinh chào cô giáo' },
  { q: 'Người nói đang đáp lại điều gì?', aud: ['01-5', 2.17, 2.8],
    o: [{ t: 'Lời chào' }, { t: 'Lời cảm ơn', ok: true }, { t: 'Lời tạm biệt' }],
    line: { zh: '不客气！', py: 'Bú kèqi!', vi: 'Không có gì!' }, ans: 'Lời cảm ơn' },
  { q: 'Học sinh nói câu này lúc nào?', aud: ['01-5', 7.19, 8.8],
    o: [{ t: 'Đầu giờ học' }, { t: 'Khi được giúp đỡ' }, { t: 'Cuối giờ học', ok: true }],
    line: { zh: '老师，再见！', py: 'Lǎoshī, zàijiàn!', vi: 'Cô ơi, tạm biệt ạ!' }, ans: 'Cuối giờ học' },
  { q: 'Chọn chữ bạn vừa nghe', aud: ['01-6', 0, 0.87], zhOpts: true,
    o: [{ t: '谢谢', ok: true }, { t: '再见' }, { t: '你好' }],
    line: { zh: '谢谢', py: 'xièxie', vi: 'cảm ơn' }, ans: '谢谢' }
];

/* Màn 10: Luyện tập (7 câu) */
const Q_PRACTICE = [
  { type: 'mc', shuffle: true, q: 'Pinyin đúng của 谢谢 là gì?', hint: 'Gợi ý: 谢谢 nghĩa là “cảm ơn”.',
    o: [{ t: 'xièxie', ok: true }, { t: 'zàijiàn' }, { t: 'tóngxué' }], ans: 'xièxie',
    why: '谢谢 đọc là xièxie, nghĩa là “cảm ơn”. 再见 là zàijiàn (tạm biệt), 同学 là tóngxué (bạn học).' },
  { type: 'mc', shuffle: true, q: '“您” dùng khi nào?', hint: 'Gợi ý: 您 là cách nói kính trọng.',
    o: [{ t: 'Nói với thầy cô, người lớn tuổi', ok: true }, { t: 'Nói với bạn thân cùng tuổi' }, { t: 'Nói với nhiều người cùng lúc' }], ans: 'Nói với thầy cô, người lớn tuổi',
    why: '您 là cách nói kính trọng của 你, dùng với thầy cô, người lớn tuổi hoặc người cần tôn trọng.' },
  { type: 'mc', shuffle: true, q: '你们 nghĩa là gì?', hint: 'Gợi ý: 们 chỉ số nhiều.',
    o: [{ t: 'các bạn', ok: true }, { t: 'tôi' }, { t: 'giáo viên' }], ans: 'các bạn',
    why: '们 đặt sau 你 để chỉ số nhiều: 你们 = các bạn.' },
  { type: 'mc', shuffle: true, zhOpts: true, q: 'Điền vào chỗ trống: 老师，___好！', hint: 'Gợi ý: nói với thầy cô thì dùng từ kính trọng.',
    o: [{ t: '您', ok: true }, { t: '们' }, { t: '谢' }], ans: '您',
    why: 'Nói với thầy cô thì dùng 您: 老师，您好！' },
  { type: 'mc', shuffle: true, zhOpts: true, q: 'Điền vào chỗ trống: 同学们，___！', hint: 'Gợi ý: câu này nói lúc chia tay.',
    o: [{ t: '再见', ok: true }, { t: '不客气' }, { t: '学生' }], ans: '再见',
    why: 'Cuối giờ, thầy cô chào học sinh bằng 同学们，再见！' },
  { type: 'order', q: 'Chạm theo thứ tự để thành câu: 再见 / ， / 老师', hint: 'Gợi ý: gọi người trước, rồi mới nói lời chào.',
    tiles: ['老师', '，', '再见'], ans: '老师，再见！', ansPy: 'Lǎoshī, zàijiàn!',
    why: 'Gọi người trước rồi mới chào: 老师，再见！' },
  { type: 'pair', q: 'Ghép mỗi từ với nghĩa của nó',
    pairs: [{ id: 'a', zh: '大家', vi: 'mọi người' }, { id: 'b', zh: '同学', vi: 'bạn học' }, { id: 'c', zh: '学生', vi: 'học sinh' }],
    ans: '大家 = mọi người, 同学 = bạn học, 学生 = học sinh',
    why: '大家 = mọi người, 同学 = bạn học, 学生 = học sinh.' }
];

/* Màn 11: câu xoắn lưỡi */
const TWISTER = {
  file: '01-7',
  lines: [
    { zh: '妈种麻，我放马。', py: 'Mā zhòng má, wǒ fàng mǎ.', vi: 'Mẹ trồng cây gai, con chăn ngựa.', seg: [[0.31, 1.27], [1.85, 3.01]], seg2: [[8.93, 10.11], [10.8, 12.16]] },
    { zh: '马吃麻，妈骂马。', py: 'Mǎ chī má, mā mà mǎ.', vi: 'Ngựa ăn cây gai, mẹ mắng ngựa.', seg: [[4.04, 5.14], [5.71, 6.99]], seg2: [[12.91, 14.28], [15.13, 16.55]] }
  ]
};

/* Màn 12: game ghép từ */
const GAME_PAIRS = [
  { id: 'nihao', zh: '你好', vi: 'xin chào' },
  { id: 'xiexie', zh: '谢谢', vi: 'cảm ơn' },
  { id: 'bukeqi', zh: '不客气', vi: 'không có gì' },
  { id: 'zaijian', zh: '再见', vi: 'tạm biệt' },
  { id: 'laoshi', zh: '老师', vi: 'giáo viên' },
  { id: 'tongxue', zh: '同学', vi: 'bạn học' }
];

/* Danh sách kiểm tra audio (mục 3 của bản thiết kế). Tất cả: cần đối chiếu. */
const VERIFY_ROWS = (() => {
  const rows = [];
  DIALOGS.forEach(d => d.lines.forEach((l, i) => rows.push({ file: d.file, a: l.seg[0], b: l.seg[1], text: l.zh, use: d.title + ', lượt ' + (i + 1) })));
  WORDS.forEach(w => w.seg.forEach((s, i) => rows.push({ file: w.file, a: s[0], b: s[1], text: w.zh + (i ? ' (lần 2)' : ' (lần 1)'), use: 'Từ mới' })));
  TWISTER.lines.forEach((l, i) => {
    rows.push({ file: TWISTER.file, a: l.seg[0][0], b: l.seg[1][1], text: l.zh + ' (lần 1)', use: 'Câu xoắn lưỡi' });
    rows.push({ file: TWISTER.file, a: l.seg2[0][0], b: l.seg2[1][1], text: l.zh + ' (lần 2)', use: 'Câu xoắn lưỡi' });
  });
  rows.push({ file: '01-4', a: 3.85, b: 4.59, text: '好 (Màn 4)', use: 'Chữ Hán' });
  rows.push({ file: '01-4', a: 8.29, b: 8.47, text: '们 (Màn 4, rất ngắn)', use: 'Chữ Hán' });
  return rows.sort((x, y) => x.file.localeCompare(y.file) || x.a - y.a);
})();


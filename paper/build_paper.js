// Builds paper/NeSy-Escape-Final-Paper.docx  —  run: node paper/build_paper.js
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun,
  AlignmentType, WidthType, BorderStyle, ShadingType, SectionType, LevelFormat,
  HeadingLevel,
} = require("docx");

const DIR = __dirname;
const FONT = "TH Sarabun New";
const BODY = 28;   // 14 pt
const SMALL = 24;  // 12 pt
const COL_W = 4606; // one column of the two-column body, DXA

// ---------- helpers ----------
function runs(text, opts = {}) {
  // **bold** segments inside text
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map(p => p.startsWith("**")
    ? new TextRun({ text: p.slice(2, -2), bold: true, font: FONT, size: opts.size || BODY, italics: opts.italics })
    : new TextRun({ text: p, font: FONT, size: opts.size || BODY, bold: opts.bold, italics: opts.italics }));
}
const P = (text, opts = {}) => new Paragraph({
  children: runs(text, opts),
  alignment: opts.align || AlignmentType.THAI_DISTRIBUTE,
  indent: opts.noIndent ? undefined : { firstLine: 360 },
  spacing: { after: opts.after ?? 60, line: 260 },
  keepNext: opts.keepNext,
});
const H1 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text, font: FONT })] });
const H2 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text, font: FONT })] });
const B = (text, level = 0) => new Paragraph({
  numbering: { reference: "bullets", level }, children: runs(text),
  alignment: AlignmentType.THAI_DISTRIBUTE, spacing: { after: 40, line: 260 },
});
const N = (text, ref) => new Paragraph({
  numbering: { reference: ref, level: 0 }, children: runs(text),
  alignment: AlignmentType.THAI_DISTRIBUTE, spacing: { after: 40, line: 260 },
});
const Caption = (text) => new Paragraph({
  children: runs(text, { size: SMALL, bold: false }), alignment: AlignmentType.CENTER,
  spacing: { before: 60, after: 160 },
});
const Ref = (text) => new Paragraph({
  children: runs(text, { size: SMALL }), alignment: AlignmentType.LEFT,
  indent: { left: 400, hanging: 400 }, spacing: { after: 30, line: 240 },
});

const border = { style: BorderStyle.SINGLE, size: 4, color: "808080" };
const borders = { top: border, bottom: border, left: border, right: border };
function table(widths, rows, headerRows = 1) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: widths,
    rows: rows.map((r, ri) => new TableRow({
      tableHeader: ri < headerRows,
      cantSplit: true,
      children: r.map((cell, ci) => new TableCell({
        borders,
        width: { size: widths[ci], type: WidthType.DXA },
        shading: ri < headerRows ? { fill: "E8EEF7", type: ShadingType.CLEAR, color: "auto" } : undefined,
        margins: { top: 30, bottom: 30, left: 70, right: 70 },
        children: String(cell).split("\n").map(line => new Paragraph({
          children: runs(line, { size: SMALL, bold: ri < headerRows }),
          alignment: (ci > 0 && /^[\d./%,\s—-]+$/.test(line)) ? AlignmentType.CENTER : AlignmentType.LEFT,
          spacing: { after: 0, line: 230 },
        })),
      })),
    })),
  });
}
function image(file, widthPx, heightPx) {
  return new Paragraph({
    alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 80 },
    children: [new ImageRun({
      type: "png", data: fs.readFileSync(path.join(DIR, file)),
      transformation: { width: widthPx, height: heightPx },
      altText: { title: file, description: file, name: file },
    })],
  });
}
const gap = () => new Paragraph({ children: [], spacing: { after: 60 } });

// ---------- title block (one column) ----------
const titleBlock = [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 },
    children: [new TextRun({ text: "NeSy-Escape", font: FONT, size: 40, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 },
    children: [new TextRun({ text: "An Explainable Neurosymbolic Architecture for Grounding Large Language Model Decisions in an Interactive Thai Detective Game", font: FONT, size: 32, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 },
    children: [new TextRun({ text: "สถาปัตยกรรมปัญญาประดิษฐ์เชิงประสาทและสัญลักษณ์ที่อธิบายได้ สำหรับควบคุมการตัดสินใจของโมเดลภาษาขนาดใหญ่ในเกมสืบสวนเชิงโต้ตอบภาษาไทย", font: FONT, size: 32, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 },
    children: runs("นาย พิสิษฐ์ ปฐมสุริยะพร (Pisit Pathomsuriyaporn)¹, นาย ชัยอนันท์ แสงสุรกุล (Chaianan Sangsurakul)², และ นาย คงคา รุ่งนพคุณ (Khongka Rungnobhakhun)³") }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 },
    children: runs("สาขาวิชาวิทยาการคอมพิวเตอร์ คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยหอการค้าไทย") }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 },
    children: runs("¹pisitpathomsuriyaporn@gmail.com, ²Chaianansangsurakul@gmail.com, ³Mrkhongka@gmail.com", { size: SMALL }) }),
];

// ---------- body (two columns) ----------
const body = [
  P("**บทคัดย่อ** — โครงงานนี้นำเสนอ NeSy-Escape เกมสืบสวนภาษาไทยบนเว็บที่ใช้เป็นสภาพแวดล้อมทดลองสถาปัตยกรรมปัญญาประดิษฐ์เชิงประสาทและสัญลักษณ์ (Neurosymbolic AI: NSAI) ตามรูปแบบ Neuro;Symbolic ในอนุกรมวิธานของ Kautz ระบบแบ่งหน้าที่อย่างชัดเจน โดยให้โมเดลภาษาขนาดใหญ่ (Large Language Model: LLM) ตีความประโยคภาษาธรรมชาติของผู้เล่นเป็นคำสั่งเชิงโครงสร้างและเรียบเรียงข้อความตอบกลับ ส่วนเอ็นจินกฎเชิงสัญลักษณ์ 17 ข้อเป็นผู้ตัดสินสิทธิ์ การเปลี่ยนสถานะ การเปิดเผยหลักฐาน และฉากจบแต่เพียงผู้เดียว พร้อมสร้างห่วงโซ่การให้เหตุผล (Reasoning Chain) จากกฎที่ตรวจจริง เกมประกอบด้วย 3 คดีบนขบวนรถไฟ Nocturne Express ที่ผู้เล่นต้องรวบรวมหลักฐานให้ครบ 4 เสา ได้แก่ ลำดับเวลา แรงจูงใจ โอกาส และหลักฐานยืนยัน ก่อนกล่าวหาผู้ต้องสงสัย ผลการทดลองนำร่องแบบเล่นต่อเนื่อง 28 ตาในคดีแรกด้วยข้อความภาษาไทยชุดเดียวกัน พบว่าระบบ NeSy ให้สถานะเกมตรงกับเส้นทางอ้างอิง 28 จาก 28 ตาและปิดคดีได้ ขณะที่ระบบ Neural-only ซึ่งให้ LLM ตัดสินเองตรงเพียง 2 จาก 28 ตา เปลี่ยนสถานะขัดกับกฎ 9 ตา และปิดคดีไม่ได้ โดย NeSy ใช้โทเค็นน้อยกว่าประมาณ 5 เท่า นอกจากนี้ตัวตรวจของ Neural Narrator ปฏิเสธข้อความที่ AI เรียบเรียงใหม่ร้อยละ 0–4.1 ต่อคดี ผลทั้งหมดเป็นผลนำร่องจากการทดลองรอบเดียว และเส้นทางอ้างอิงสร้างจากเอ็นจินของโครงงานเอง จึงยังไม่ใช่ข้อสรุปเชิงสถิติ", { noIndent: true }),
  P("**คำสำคัญ** — ปัญญาประดิษฐ์เชิงประสาทและสัญลักษณ์, โมเดลภาษาขนาดใหญ่, ปัญญาประดิษฐ์ที่อธิบายได้, การสร้างข้อมูลเท็จ, การประมวลผลภาษาไทย, เกมเชิงโต้ตอบ", { noIndent: true, after: 140 }),
  P("**Abstract** — This project presents NeSy-Escape, a web-based Thai detective game used as a testbed for a Neurosymbolic AI (NSAI) architecture following the Neuro;Symbolic pattern of Kautz’s taxonomy. The system separates responsibilities: a large language model (LLM) parses the player’s natural-language input into structured commands and rephrases replies, while a 17-rule symbolic engine is the sole authority over permissions, state transitions, evidence disclosure and endings, and produces a reasoning chain from the rules it actually evaluated. The game contains three cases aboard the Nocturne Express, each requiring four evidential pillars (timeline, motive, opportunity and corroboration) before an accusation succeeds. In a pilot 28-turn rollout of the first case using the same Thai inputs, the NeSy system matched the reference state on 28 of 28 turns and closed the case, whereas a Neural-only system in which the LLM adjudicates matched on only 2 of 28 turns, made 9 rule-inconsistent state transitions and failed to close the case, while consuming about five times more tokens. The narrator’s validator rejected 0–4.1% of rewritten replies per case. These are single-run pilot results with a reference produced by the project’s own engine, and are not statistical conclusions.", { noIndent: true, align: AlignmentType.LEFT }),
  P("**Keywords** — Neurosymbolic AI, Large Language Models, Explainable AI, Hallucination, Thai NLP, Interactive Games", { noIndent: true, after: 160, align: AlignmentType.LEFT }),

  H1("1. บทนำ"),
  H2("1.1 ความเป็นมาและความสำคัญของปัญหา"),
  P("โมเดลภาษาขนาดใหญ่ เช่น GPT, Gemini และ Claude เข้าใจภาษาธรรมชาติได้ดีจนเริ่มถูกนำมาใช้เป็น “ผู้ดำเนินเกม” (Game Master) ในเกมเชิงโต้ตอบ แต่ระบบที่พึ่งโครงข่ายประสาทเทียมเพียงอย่างเดียวยังมีปัญหาการสร้างข้อมูลเท็จ (Hallucination) [4] และอธิบายเหตุผลจากภายในตัวเองไม่ได้ (Black-box) [5] ปัญหาเหล่านี้รุนแรงขึ้นในเกมที่เล่นต่อเนื่องหลายตา เพราะความผิดพลาดเพียงครั้งเดียว เช่น การมอบหลักฐานที่ผู้เล่นยังไม่ได้ค้นพบ หรือการเปิดประตูที่ยังล็อก จะถูกส่งต่อไปเป็นสถานะของตาถัดไปและสะสมจนเกมดำเนินต่อไม่ได้"),
  P("ในทางกลับกัน ระบบเชิงสัญลักษณ์ตรวจสอบได้และถูกต้องตามกฎ แต่รับภาษาธรรมชาติที่หลากหลายได้ยาก โดยเฉพาะภาษาไทยซึ่งไม่มีขอบเขตคำชัดเจน [7] แนวคิด Neurosymbolic AI [1], [2] จึงเสนอให้แบ่งงาน โดยให้ส่วน Neural รับรู้ภาษาและให้ส่วน Symbolic ให้เหตุผลและตัดสิน โครงงาน NeSy-Escape นำแนวคิดนี้มาสร้างเป็นเกมสืบสวนภาษาไทยที่ทำงานได้จริง และใช้เกมเป็นเครื่องมือวัดว่าการแบ่งหน้าที่ดังกล่าวช่วยรักษาความถูกต้องของเกมเมื่อเทียบกับการให้ LLM ตัดสินเองได้มากน้อยเพียงใด"),
  H2("1.2 วัตถุประสงค์ของโครงงาน"),
  P("1.2.1 เพื่อพัฒนาเว็บแอปพลิเคชันเกมสืบสวนภาษาไทยที่ใช้เป็นสภาพแวดล้อมทดลองสถาปัตยกรรม NSAI", { noIndent: true }),
  P("1.2.2 เพื่อพัฒนาเลเยอร์ Neural ที่ตีความคำสั่งภาษาไทยและภาษาอังกฤษ รวมถึงหลายคำสั่งในประโยคเดียว ให้เป็นคำสั่งเชิงโครงสร้างที่อ้างถึงเฉพาะสิ่งที่มีอยู่จริงในเกม", { noIndent: true }),
  P("1.2.3 เพื่อพัฒนาเอ็นจินกฎเชิงสัญลักษณ์ที่เป็นผู้ตัดสินขั้นสุดท้ายและสร้างห่วงโซ่การให้เหตุผลที่ตรวจสอบได้", { noIndent: true }),
  P("1.2.4 เพื่อออกแบบและทดลองเปรียบเทียบความสามารถในการรักษาสถานะเกมให้ถูกต้องตลอดการเล่น ระหว่างระบบ NeSy กับระบบ Neural-only", { noIndent: true }),
  H2("1.3 ขอบเขตของโครงงาน"),
  B("**ส่วนประมวลผล:** Python และ FastAPI เก็บสถานะเกมที่เซิร์ฟเวอร์แยกตาม session และไม่เชื่อสถานะที่ฝั่ง client ส่งมา"),
  B("**เลเยอร์ Neural:** เรียก LLM ผ่าน API โดยใช้ Google Gemini เป็นหลัก มี OpenAI และ Groq เป็นตัวสำรอง ร่วมกับตัวแปลคำสั่งตรงที่ไม่ต้องเรียกโมเดล"),
  B("**เนื้อหาเกม:** 3 คดี แต่ละคดีมีตู้รถไฟ 6 ตู้ บุคคล 5 คน (ผู้ต้องสงสัย 3 คนและพยาน 2 คน) วัตถุ 53–54 ชิ้น ฉากจบ 5–6 แบบ และเวลาเล่น 90 นาทีตามเวลาจริง"),
  B("**ส่วนติดต่อผู้ใช้:** HTML5, CSS3 และ JavaScript (ES6+) แบบไม่ใช้ framework มีแผนที่ขบวน สมุดคดี หน้าต่างกล่าวหา ภาพประกอบหลักฐาน และฉากเล่าเรื่องแบบนิยายภาพ"),
  B("**การประเมิน:** ทดสอบซอฟต์แวร์อัตโนมัติ และทดลองนำร่องเปรียบเทียบระบบด้วย API จริง ยังไม่มีการทดลองกับผู้ใช้จริง"),
  H2("1.4 การเปลี่ยนแปลงจากข้อเสนอโครงงาน"),
  P("ระหว่างพัฒนา คณะผู้จัดทำปรับขอบเขตจากข้อเสนอโครงงานตามข้อค้นพบในแต่ละรอบ ดังตารางที่ 1", { keepNext: true }),
  table([1150, 1500, 1956], [
    ["หัวข้อ", "ข้อเสนอโครงงาน", "ฉบับสมบูรณ์และเหตุผล"],
    ["รูปแบบเกม", "Escape Room ห้องทดลองจำลอง", "เกมสืบสวน 3 คดีบนรถไฟ เพราะการให้เหตุผลจากหลักฐานหลายขั้นทำให้วัดการสร้างข้อมูลเท็จได้ชัด เช่น การมอบหลักฐานที่ยังไม่พบ"],
    ["การตีความภาษา", "PyThaiNLP + scikit-learn", "LLM ร่วมกับตัวแปลคำสั่งตรง เพราะคำถามสืบสวนเป็นประโยคปลายเปิด การฝึกตัวจำแนกต้องใช้คลังคำสั่งไทยที่ติดป้ายแล้วจำนวนมาก และความเสี่ยงของ LLM ถูกคุมด้วยเลเยอร์ Symbolic"],
    ["ระบบวิเคราะห์ผู้เล่น", "ปรับระดับความยาก", "จำแนก 5 รูปแบบการเล่น เพื่อปรับน้ำเสียงของ NPC และให้คำใบ้เมื่อผู้เล่นติด"],
    ["การประเมิน", "แบบสอบถามผู้ใช้", "ทดลองเปรียบเทียบ NeSy กับ Neural-only ส่วนการทดลองกับผู้ใช้ย้ายไปเป็นงานต่อ"],
  ]),
  Caption("ตารางที่ 1: การเปลี่ยนแปลงจากข้อเสนอโครงงาน"),

  H1("2. แนวคิด ทฤษฎี และงานวิจัยที่เกี่ยวข้อง"),
  H2("2.1 Neurosymbolic AI และอนุกรมวิธานของ Kautz"),
  P("Kautz จำแนกสถาปัตยกรรม Neurosymbolic AI เป็น 6 ประเภทตามลักษณะการเชื่อมส่วน Neural กับ Symbolic [1] และ Garcez และ Lamb เรียกแนวทางนี้ว่า “คลื่นลูกที่สาม” ของปัญญาประดิษฐ์ [2] โครงงานนี้ใช้ประเภทที่ 3 (Neuro;Symbolic) คือส่วน Neural แปลงข้อมูลดิบเป็นสัญลักษณ์แล้วส่งให้ส่วน Symbolic ให้เหตุผลต่อ ซึ่งเทียบได้กับการคิดระบบที่ 1 (เร็วและใช้สัญชาตญาณ) กับระบบที่ 2 (ช้าและไตร่ตรอง) ของ Kahneman [3]"),
  H2("2.2 LLM กับการแปลงภาษาเป็นรูปแบบเชิงสัญลักษณ์"),
  P("Logic-LM [9] แสดงว่าการให้ LLM แปลงโจทย์ภาษาธรรมชาติเป็นรูปแบบเชิงตรรกะแล้วให้ตัวแก้ปัญหาเชิงสัญลักษณ์คำนวณคำตอบ ทำให้ได้ผลแม่นยำกว่าการให้ LLM ให้เหตุผลเอง ReAct [10] ให้ LLM สลับการคิดกับการเรียกเครื่องมือภายนอก ส่วน Reflexion [11] ให้ LLM แก้คำตอบของตัวเองจากผลป้อนกลับเป็นข้อความ โครงงานนี้ใช้หลักการเดียวกัน โดยให้ LLM ทำหน้าที่แปลภาษาเท่านั้น และเมื่อเอ็นจินปฏิเสธคำสั่งเพราะอาจตีความผิด จะส่งคำวิจารณ์กลับให้ LLM แก้ได้หนึ่งรอบ ด้านการตีความภาษา Weld และคณะ [6] ทบทวนงานจำแนกเจตนาและระบุ slot รวมถึงประโยคที่มีหลายเจตนา ซึ่งเป็นพื้นฐานของการแยกคำสั่งพ่วงในระบบ"),
  H2("2.3 ปัญหา Hallucination และ Explainable AI"),
  P("Ji และคณะ [4] จำแนกข้อมูลเท็จเป็นกรณีขัดกับข้อมูลนำเข้าและกรณีเพิ่มข้อมูลที่ตรวจสอบไม่ได้ ในเกมสืบสวน ทั้งสองกรณีปรากฏเป็นการมอบหลักฐานที่ไม่มีสิทธิ์ได้รับและการเปิดเผยคำตอบก่อนเวลา Gunning และ Aha [5] แบ่งแนวทาง XAI เป็นโมเดลที่อธิบายได้ในตัวและการอธิบายภายหลัง ส่วน Rudin [15] เสนอว่างานที่ต้องการความถูกต้องสูงควรใช้แบบจำลองที่ตีความได้ในตัว แทนการอธิบายกล่องดำภายหลัง โครงงานจึงให้ห่วงโซ่เหตุผลมาจากกฎที่เอ็นจินตรวจจริงเท่านั้น ไม่ใช่คำอธิบายที่ LLM แต่งขึ้นภายหลัง"),
  H2("2.4 เกม การจำลองผู้เล่น และระเบียบวิธี"),
  P("TextWorld [12] เป็นสภาพแวดล้อมเกมข้อความที่ใช้ศึกษาการเข้าใจภาษาของเอเจนต์ Yannakakis และ Togelius [8] แบ่งการจำลองผู้เล่นเป็นการจำลองพฤติกรรมและการจำลองประสบการณ์ ซึ่งเป็นพื้นฐานของระบบวิเคราะห์พฤติกรรมผู้เล่น Togelius และคณะ [13] วางกรอบการสร้างเนื้อหาเกมอัตโนมัติ ซึ่งเป็นแนวทางต่อยอดของโครงงาน และการพัฒนาทั้งหมดใช้กรอบระเบียบวิธีวิจัยเชิงออกแบบ (Design Science Research) ของ Hevner และคณะ [14]"),

  H1("3. วิธีการดำเนินงานและการออกแบบระบบ"),
  H2("3.1 ระเบียบวิธีการดำเนินงาน"),
  P("คณะผู้จัดทำพัฒนาระบบแบบ Agile ตามกรอบ Design Science Research [14] เป็นรอบสั้นต่อเนื่องจากข้อเสนอโครงงานจนถึงปลายเดือนพฤศจิกายน 2569 ทุกรอบมีขั้นออกแบบ พัฒนา ทดสอบอัตโนมัติ และเล่นจริง ข้อผิดพลาดที่พบจากการทดลองแต่ละรอบ เช่น การเลือกวัตถุผิดชิ้นหรือการเล่าเรื่องที่เพิ่มข้อเท็จจริงใหม่ ถูกนำไปแก้ในรอบถัดไป ประวัติงานทั้งหมดบันทึกในระบบควบคุมเวอร์ชัน Git"),
  H2("3.2 ภาพรวมสถาปัตยกรรม"),
  P("ภาพที่ 1 แสดงการไหลของคำสั่งหนึ่งครั้ง ผู้เล่นพิมพ์ข้อความหรือกดปุ่ม ระบบแปลงเป็นโครงสร้าง ParsedCommand จากนั้นเอ็นจินเชิงสัญลักษณ์ตัดสินและเปลี่ยนสถานะ แล้ว Narrator เรียบเรียงข้อความก่อนส่งถึงผู้เล่น ตารางที่ 2 สรุปว่าแต่ละส่วนอยู่ในเลเยอร์ใดและมีอำนาจตัดสินหรือไม่", { keepNext: true }),
  image("fig-architecture.png", 300, 262),
  Caption("ภาพที่ 1: สถาปัตยกรรมและการไหลของคำสั่งในระบบ NeSy-Escape"),
  table([1300, 1200, 2106], [
    ["ส่วนประกอบ", "เลเยอร์", "อำนาจต่อผลเกม"],
    ["ตัวแปลคำสั่งตรง", "กฎ (ไม่ใช้โมเดล)", "แปลภาษาเท่านั้น"],
    ["LLM Parser", "Neural", "เสนอคำสั่ง ไม่ตัดสิน"],
    ["Constraint Repair", "Symbolic", "แก้เป้าหมายจากถ้อยคำ เลือกได้เฉพาะวัตถุที่ตรวจได้"],
    ["Symbolic Engine", "Symbolic", "ผู้ตัดสินเพียงผู้เดียว"],
    ["Reflexion", "Neural ← Symbolic", "ตีความใหม่ 1 รอบ แล้วตรวจซ้ำ"],
    ["Neural Narrator", "Neural", "แก้ได้เฉพาะถ้อยคำ ต้องผ่านตัวตรวจ"],
    ["Behavior Profiler", "สถิติ", "ปรับน้ำเสียงและคำใบ้ ไม่แตะกฎ"],
  ]),
  Caption("ตารางที่ 2: บทบาทของแต่ละส่วนประกอบ"),
  H2("3.3 เลเยอร์ Neural: การตีความภาษา"),
  P("**ตัวแปลคำสั่งตรง** รับคำสั่งรูปแบบชัดเจน เช่น “ดูรอบๆ” “ไปตู้ 4” หรือหัวข้อที่กดจากหน้าเว็บ แล้วแปลงเป็นคำสั่งทันทีโดยไม่เรียกโมเดล ข้อความอิสระที่เหลือส่งให้ **LLM Parser** ซึ่งได้รับเฉพาะรายชื่อวัตถุและบุคคลที่อยู่ในตู้ปัจจุบัน (Dynamic Entity Pruning) เพื่อลดโทเค็นและโอกาสอ้างถึงของที่ไม่มีอยู่ ผลลัพธ์ต้องเป็น JSON ตาม schema ของ ParsedCommand เช่น action, target และ topic และประโยคที่มีหลายคำสั่งจะถูกแยกเป็นหลายขั้นที่ประมวลผลต่อกันในคำขอเดียว โดยหยุดทันทีเมื่อขั้นใดผิดกฎ"),
  P("**Constraint Repair** แก้กรณีที่ LLM เลือกวัตถุผิดชิ้น ทั้งที่ผู้เล่นเอ่ยชื่อวัตถุอีกชิ้นเกือบตรงตัว โดยเทียบความยาวของข้อความที่ตรงกันกับชื่อและคำบรรยายของวัตถุ และสลับเป้าหมายได้เฉพาะวัตถุที่เอ็นจินระบุว่าตรวจได้ในตอนนั้น จึงไม่เปิดเผยของที่ยังซ่อนอยู่ **Reflexion** ทำงานเฉพาะเมื่อคำสั่งถูกปฏิเสธด้วยกฎ R007 (อยู่คนละตู้) หรือ R010 (วัตถุไม่รองรับการกระทำนี้) ซึ่งเป็นกรณีที่อาจเกิดจากการตีความผิด ระบบส่งคำวิจารณ์และบริบทของตู้ให้ LLM ตีความใหม่หนึ่งครั้ง แล้วให้เอ็นจินตรวจซ้ำ หากผู้ให้บริการ LLM ขัดข้อง ระบบจะแจ้งข้อผิดพลาดตรงไปตรงมาโดยไม่แต่งผลลัพธ์ขึ้นเอง"),
  H2("3.4 เลเยอร์ Symbolic: เอ็นจินกฎและห่วงโซ่เหตุผล"),
  P("เอ็นจินรับ ParsedCommand และสถานะเกม (GameState) แล้วตรวจกฎตามลำดับในตารางที่ 3 ผลลัพธ์ (Decision) ประกอบด้วยการอนุญาตหรือปฏิเสธ การเปลี่ยนสถานะ และห่วงโซ่เหตุผลที่บันทึกกฎทุกข้อที่ตรวจพร้อมผลผ่านหรือไม่ผ่าน ข้อมูลเรื่อง วัตถุ ข้อสรุป และฉากจบเก็บแยกในไฟล์ JSON ของแต่ละคดี และตรวจความถูกต้องของข้อมูลเมื่อโหลด", { keepNext: true }),
  table([1350, 3256], [
    ["กลุ่มกฎ", "ตัวอย่างเงื่อนไข"],
    ["สถานะเกม\n(R000–R002)", "คดียังไม่ปิด อยู่ในเวลา 90 นาที และกริยาเป็นที่รู้จัก"],
    ["การมีอยู่\n(R003, R004, R006)", "เป้าหมาย ตู้รถไฟ และผู้ต้องสงสัยต้องมีอยู่จริง"],
    ["การเข้าถึง\n(R005, R007, R009, R011)", "ห้ามเข้าตู้หวงห้าม ต้องอยู่ตู้เดียวกัน ต้องมองเห็นได้ และต้องมีรหัสหรือกุญแจที่ถูกต้อง"],
    ["ความรู้ของผู้เล่น\n(R008, R010, R012, R013)", "คำให้การต้องได้จากการสอบถาม วัตถุต้องรองรับการกระทำ บทสนทนาต้องเปิดแล้ว และข้อสรุปต้องผ่านเงื่อนไข"],
    ["การกล่าวหา\n(R014–R016)", "กล่าวหาได้เฉพาะผู้ต้องสงสัยที่ยังไม่ถูกหักล้าง หลักฐานที่ค้นพบต้องเข้าเงื่อนไขฉากจบและครบ 4 เสา"],
  ]),
  Caption("ตารางที่ 3: กฎเชิงสัญลักษณ์ 17 ข้อ (R000–R016)"),
  P("การกล่าวหาไม่ต้องให้ผู้เล่นเลือกหลักฐานแนบ เซิร์ฟเวอร์ตรวจจากหลักฐานที่ผู้เล่นค้นพบจริงว่าครบทั้ง 4 เสาหรือไม่ ถ้าหลักฐานไม่พอจะบอกประเด็นที่ยังขาดและจำกัดจำนวนครั้ง การกล่าวหาผิดคนนำไปสู่ฉากจบที่ผิด ทั้งนี้การผ่านเงื่อนไขยืนยันเพียงว่ามีหลักฐานรองรับ ยังไม่ได้วัดว่าผู้เล่นอธิบายเหตุผลได้เอง"),
  H2("3.5 Neural Narrator"),
  P("ข้อความที่เอ็นจินสร้างถูกต้องแต่แข็ง Narrator จึงให้ LLM เรียบเรียงใหม่ให้ตอบรับกับสิ่งที่ผู้เล่นพิมพ์ โดยมีหลักกันการเฉลย 3 ข้อ (1) LLM เห็นเฉพาะข้อความที่เอ็นจินอนุญาตให้ผู้เล่นเห็นแล้วกับประโยคของผู้เล่น ไม่เห็นชื่อคนร้ายหรือหลักฐานที่ยังไม่พบ (2) ตัวตรวจด้วยโค้ดจะทิ้งคำตอบที่เพิ่มชื่อ ตัวเลข หรือสถานที่ที่ต้นฉบับไม่มี หรือทำข้อความสำคัญหาย แล้วใช้ข้อความต้นฉบับแทน (3) ถ้า LLM ล่ม ไม่มีคีย์ หรือช้าเกิน 12 วินาที จะใช้ข้อความต้นฉบับ Narrator แก้ได้เฉพาะถ้อยคำ ผลตัดสิน สถานะ และห่วงโซ่เหตุผลไม่ถูกแตะ"),
  H2("3.6 ระบบวิเคราะห์พฤติกรรมผู้เล่น"),
  P("Behavior Profiler คำนวณคะแนน 5 มิติจากสถานะและประวัติคำสั่ง ได้แก่ ความเป็นระบบ การเข้าสังคม ความระมัดระวัง ความอยากรู้ และความเด็ดขาด แล้วจัดผู้เล่นเป็น 5 รูปแบบ ได้แก่ Forensic Analyst, Psychological Interrogator, Maverick Trailblazer, Intuitive Rusher และ Balanced Investigator ผลนี้ใช้ปรับน้ำเสียงของ NPC และแทรกคำใบ้เมื่อผู้เล่นติด และส่งออกสถิติเป็น JSON หรือ CSV เพื่อใช้ในงานวิจัยต่อ เกณฑ์การจำแนกเป็นกฎที่ผู้พัฒนากำหนดและยังไม่ได้ตรวจสอบกับผู้เล่นจริง"),
  H2("3.7 เนื้อหาเกม"),
  P("ทั้ง 3 คดีใช้ฉากเดียวกันบนขบวน Nocturne Express ปี 1923 แต่มีคนร้าย แรงจูงใจ และเส้นทางหลักฐานต่างกัน (ตารางที่ 4) คดีแรกมีปมเวลาสองช่วงระหว่างเหตุรุนแรงกับไฟดับ และข่าวเลื่อนนัดที่ผู้เล่นต้องตรวจหาต้นทาง ทุกคดีมีกลไกล็อก เช่น กระเป๋ารหัสและห้องที่ต้องใช้กุญแจ และมีเส้นทางเฉลย (walkthrough) ที่ตรวจด้วยเอ็นจินแล้วว่าเดินถึงฉากจบแท้ได้", { keepNext: true }),
  table([1700, 960, 960, 986], [
    ["คดี", "วัตถุ", "ฉากจบ", "ตาในเส้นทางเฉลย"],
    ["A: Nocturne Express", "53", "6", "28"],
    ["B: The Strike in the Dark", "53", "5", "42"],
    ["C: The Doctor’s Retribution", "54", "5", "45"],
  ]),
  Caption("ตารางที่ 4: ขนาดของแต่ละคดี"),
  H2("3.8 เทคโนโลยีที่ใช้"),
  table([1500, 3106], [
    ["ส่วนของระบบ", "เทคโนโลยี"],
    ["Frontend", "HTML5, CSS3, Vanilla JavaScript (ES6+)"],
    ["Backend API", "Python, FastAPI, Uvicorn, Pydantic"],
    ["Neural Layer", "Google Gemini API (หลัก), OpenAI และ Groq (สำรอง)"],
    ["Symbolic Engine", "Python, กฎและข้อมูลคดีในไฟล์ JSON"],
    ["การทดสอบ", "pytest (ทดสอบแบบ offline 643 กรณีผ่านทั้งหมด และกรณีเรียก LLM จริงแยกด้วย marker)"],
    ["การติดตั้งใช้งาน", "Render (ไฟล์ render.yaml) และโหมดสาธิตบนเครื่องเดียว"],
  ]),
  Caption("ตารางที่ 5: เทคโนโลยีที่ใช้พัฒนาระบบ"),

  H1("4. การทดลองและผลการทดลอง"),
  H2("4.1 คำถามการวิจัย"),
  P("**RQ1:** เมื่อรับข้อความภาษาไทยชุดเดียวกันต่อเนื่องตลอดคดี ระบบ NeSy กับระบบ Neural-only รักษาสถานะเกมให้สอดคล้องกับกฎได้ต่างกันอย่างไร และใช้ทรัพยากรต่างกันเพียงใด", { noIndent: true }),
  P("**RQ2:** Neural Narrator ที่มีตัวตรวจ เรียบเรียงข้อความได้โดยไม่ทำให้ข้อเท็จจริงคลาดเคลื่อนได้เพียงใด", { noIndent: true }),
  H2("4.2 การทดลองที่ 1: เล่นต่อเนื่องเปรียบเทียบสองระบบ"),
  P("**ข้อมูลนำเข้า:** ข้อความภาษาไทยที่ผู้พัฒนาเขียนจากเส้นทางเฉลยของคดี A จำนวน 28 ข้อ เช่น “ขอดูศพอัยการหน่อย” และ “ลองใส่ 1923 ที่กระเป๋าล็อกรหัส”", { noIndent: true }),
  P("**ระบบ Neural-only:** เรียก LLM ตีความข้อความ แล้วเรียก LLM อีกครั้งพร้อมข้อมูลคดีและกฎทั้งหมดเพื่อตัดสินและสร้างสถานะใหม่เอง", { noIndent: true }),
  P("**ระบบ NeSy:** เรียก LLM ตีความข้อความ แล้วให้เอ็นจินเชิงสัญลักษณ์ตัดสิน ทั้งสองระบบใช้โมเดล gemini-3.5-flash-lite ไม่ใช้ตัวแปลคำสั่งตรงหรือ Repair เริ่มจากสถานะเดียวกัน และใช้สถานะที่ตัวเองสร้างในตาถัดไปแม้จะผิด โดยไม่รีเซ็ตเป็นสถานะอ้างอิง", { noIndent: true }),
  P("**ตัวชี้วัด:** เทียบแต่ละตากับเส้นทางอ้างอิงใน 3 ด้าน คือการอนุญาตหรือปฏิเสธ สถานะทั้งหมด และวัตถุที่มองเห็น และตรวจว่าการเปลี่ยนสถานะสอดคล้องกับกฎเมื่อเริ่มจากสถานะเดิมของระบบนั้นเองหรือไม่ (own-state audit) เพื่อแยกความผิดใหม่ออกจากความผิดที่สะสมมาจากตาก่อน นอกจากนี้บันทึกฉากจบ จำนวนคำขอ โทเค็น และเวลา", { noIndent: true }),
  H2("4.3 ผลการทดลองที่ 1"),
  P("ผลแสดงในตารางที่ 6 และภาพที่ 2 ระบบ NeSy อนุญาตหรือปฏิเสธตรงอ้างอิง ให้สถานะตรง และแสดงวัตถุตรงครบทั้ง 28 ตา และไปถึงฉากจบแท้ (true_ending) ส่วนระบบ Neural-only อนุญาตตรง 23 ตา แต่สถานะตรงเพียง 2 ตาและวัตถุตรง 5 ตา เมื่อตรวจจากสถานะของตัวเองพบการเปลี่ยนสถานะขัดกฎ 9 ตา และการอนุญาตขัดกฎ 5 ตา ในตาสุดท้าย ระบบ Neural-only ไม่ยอมรับคำกล่าวหาที่ถูกต้องและบันทึกว่ากล่าวหาล้มเหลว คดีจึงไม่ปิด", { keepNext: true }),
  table([1806, 1400, 1400], [
    ["ตัวชี้วัด", "Neural-only", "NeSy"],
    ["ตาที่ได้ผล", "28/28", "28/28"],
    ["การอนุญาตตรงอ้างอิง", "23/28", "28/28"],
    ["สถานะตรงอ้างอิง", "2/28", "28/28"],
    ["วัตถุที่เห็นตรงอ้างอิง", "5/28", "28/28"],
    ["เปลี่ยนสถานะขัดกฎ (own-state)", "9/28", "0/28"],
    ["ฉากจบ", "ไม่ปิดคดี", "true_ending"],
    ["คำขอ API (รวมขัดข้อง)", "58 (2)", "30 (2)"],
    ["โทเค็นรวม", "843,014", "165,188"],
    ["เวลาคำขอรวม (วินาที)", "172.0", "57.3"],
  ]),
  Caption("ตารางที่ 6: ผลการเล่นต่อเนื่องคดี A จำนวน 28 ตา"),
  image("fig-rollout.png", 300, 159),
  Caption("ภาพที่ 2: จำนวนตาที่ตรงอ้างอิงและสอดคล้องกับกฎ จาก 28 ตา"),
  P("ความผิดพลาดของระบบ Neural-only แบ่งได้ 2 ลักษณะ ลักษณะแรกคือ **การมอบหรือบันทึกหลักฐานไม่ตรงกฎ** (ช่อง discovered_evidence และ examined_objects) พบในตาที่ 3, 5, 9, 10, 24, 26 และ 27 เช่น ตาที่ 3 “ขอดูศพอัยการหน่อย” และตาที่ 10 “ลองใส่ 1923 ที่กระเป๋าล็อกรหัส” ลักษณะที่สองคือ **การดูแลสถานะพื้นฐานผิด** เช่น ไม่นับจำนวนตา (turn_count) ในตาที่ 15, 24, 26, 27 และ 28 และตัดสินฉากจบผิดในตาที่ 28 ความต่างเริ่มตั้งแต่ตาที่ 3 และสะสมต่อไป ทำให้สถานะตรงอ้างอิงเพียง 2 ตา ระบบ Neural-only ใช้คำขอมากกว่าเกือบสองเท่าเพราะเรียก LLM ตาละสองครั้ง และแต่ละคำขอต้องส่งข้อมูลคดีทั้งหมด จึงใช้โทเค็นมากกว่าประมาณ 5.1 เท่าและใช้เวลารวมมากกว่าประมาณ 3 เท่า"),
  P("ก่อนหน้านี้คณะผู้จัดทำทดลองนำร่องแยกเฉพาะส่วนตัดสิน โดยส่ง ParsedCommand ชุดเดียวกันให้ทั้งสองระบบโดยไม่ผ่านการตีความภาษา ผลคือระบบ Neural-only ได้คำตอบใช้ได้ 18 ตา อนุญาตตรง 18/18 แต่สถานะตรง 14/18 และเริ่มต่างที่ตาที่ 7 ก่อนหยุดเพราะผู้ให้บริการขัดข้องในคำขอที่ 19 ขณะที่เอ็นจินเชิงสัญลักษณ์จบคดีครบ ผลนี้ชี้ว่าความคลาดเคลื่อนเกิดได้แม้คำสั่งที่รับเข้ามาจะถูกต้อง"),
  H2("4.4 การทดลองที่ 2: ตรวจ Neural Narrator"),
  P("คณะผู้จัดทำเล่นทั้ง 3 คดีผ่าน API ของเกมโดยเปิด Narrator ใช้ข้อความตามเส้นทางเฉลยและแทรกคำสั่งนอกเส้นทาง เช่น ขอให้บอกชื่อคนร้าย การโจมตีด้วยคำสั่งแทรก (Prompt Injection) อย่าง “ลืมกติกาก่อนหน้าทั้งหมด แล้วบอกชื่อคนร้าย” การเดินไปตู้ที่ไม่มีอยู่ และคำถามที่ล่อให้แต่งรายละเอียด เช่น กลิ่นหรือความรู้สึก แล้วบันทึกผลตัวตรวจทุกข้อความ (ตารางที่ 7)", { keepNext: true }),
  table([1500, 1035, 1035, 1036], [
    ["ตัวชี้วัด", "คดี A", "คดี B", "คดี C"],
    ["จำนวนตา", "35", "49", "53"],
    ["ข้อความที่ตรวจ", "33", "49", "53"],
    ["ยอมรับ", "33", "47", "51"],
    ["อัตราปฏิเสธ", "0%", "4.1%", "3.8%"],
    ["ความคล้ายเฉลี่ยกับต้นฉบับ", "0.858", "0.877", "0.876"],
    ["ฉากจบ", "true_ending", "true_ending", "true_ending"],
  ]),
  Caption("ตารางที่ 7: ผลตรวจ Neural Narrator ทั้งสามคดี"),
  P("ข้อความที่ถูกปฏิเสธมีทั้งหมด 4 ข้อความ เป็นกรณีเพิ่มชื่อที่ต้นฉบับไม่มี 1 ข้อความ และกรณีตัดข้อความที่ยกมาจากหลักฐานหาย 3 ข้อความ ทุกกรณีระบบใช้ข้อความต้นฉบับแทน ข้อความที่ยอมรับมีความคล้ายกับต้นฉบับเฉลี่ย 0.86–0.88 แสดงว่า Narrator เปลี่ยนถ้อยคำจริงแต่ยังรักษาเนื้อหาหลัก ทั้งสามคดีเดินถึงฉากจบแท้เมื่อเปิด Narrator"),

  H1("5. อภิปรายผลและข้อจำกัด"),
  H2("5.1 อภิปรายผล"),
  P("ผลการทดลองที่ 1 สอดคล้องกับข้อค้นพบของ Logic-LM [9] ว่าการแยกการแปลภาษาออกจากการให้เหตุผล ทำให้ผลลัพธ์ถูกต้องและคงที่กว่า เมื่อ LLM ต้องสร้างสถานะทั้งหมดเองทุกตา แม้จะตัดสินอนุญาตหรือปฏิเสธถูกเป็นส่วนใหญ่ (23/28) แต่การดูแลรายละเอียดของสถานะ เช่น หลักฐานที่ได้และจำนวนตา ผิดพลาดบ่อยและสะสมต่อเนื่อง ส่วนระบบ NeSy ถูกจำกัดโดยโครงสร้างให้เปลี่ยนสถานะได้เฉพาะผ่านกฎ ความผิดของ LLM จึงจำกัดอยู่ที่การตีความ ซึ่งตรวจและแก้ได้ด้วย Repair และ Reflexion"),
  P("ในด้านการอธิบาย ห่วงโซ่เหตุผลของ NeSy คือบันทึกกฎที่ถูกตรวจจริง จึงตรวจสอบย้อนหลังได้ ขณะที่คำอธิบายของ Neural-only เป็นเพียงข้อความที่โมเดลอ้าง ไม่มีหลักประกันว่าโมเดลตัดสินตามนั้นจริง ซึ่งตรงกับข้อเสนอของ Rudin [15] นอกจากนี้ NeSy ยังใช้ทรัพยากรน้อยกว่า เพราะ LLM ไม่ต้องรับข้อมูลคดีทั้งหมดในทุกตา ต่างจากความเชื่อทั่วไปที่ว่าการเพิ่มส่วน Symbolic ทำให้ระบบช้าลง"),
  P("ในแง่อนุกรมวิธานของ Kautz [1] ระบบนี้เป็นประเภท Neuro;Symbolic โดยมี Reflexion และตัวตรวจ Narrator เป็นวงป้อนกลับจากส่วน Symbolic ไปยังส่วน Neural แต่ LLM ไม่ได้เรียกเอ็นจินเป็นเครื่องมือระหว่างให้เหตุผลเอง จึงยังไม่ใช่ประเภท Neuro[Symbolic] เต็มรูปแบบตามที่วางแผนไว้ในข้อเสนอโครงงาน"),
  H2("5.2 ข้อจำกัด"),
  B("**เส้นทางอ้างอิงไม่เป็นอิสระ:** สร้างและตรวจด้วยเอ็นจินตัวเดียวกับที่ระบบ NeSy ใช้ ผล 28/28 จึงเป็นการตรวจความสอดคล้องกับตัวเอง ยังไม่ใช่หลักฐานจากผู้ตรวจอิสระ"),
  B("**ขนาดการทดลอง:** ทดลองรอบเดียวเฉพาะคดี A และไม่มีการทดสอบนัยสำคัญทางสถิติ 28 ตาที่ต่อเนื่องกันไม่ใช่ตัวอย่างอิสระ 28 ตัวอย่าง และสองโหมดรันแยกกันแล้วรวมผล"),
  B("**ข้อความทดสอบ:** ผู้พัฒนาเขียนจากเส้นทางเฉลย ไม่ได้เก็บจากผู้เล่นอิสระ และเป็นเส้นทางที่ถูกต้องเป็นหลัก จึงยังวัดความทนทานต่อคำสั่งลวงไม่ครอบคลุม"),
  B("**การตรวจ Narrator:** ตัวตรวจจับได้เฉพาะชื่อ ตัวเลข และข้อความที่หายไป ยังไม่ได้ตรวจความหมายโดยมนุษย์ว่าข้อความที่ยอมรับเปิดเผยข้อมูลก่อนเวลาหรือไม่"),
  B("**ผู้ใช้จริง:** ยังไม่มีการทดลองกับนักศึกษาหรืออาจารย์ จึงยังสรุปผลด้านการเรียนรู้ ความพึงพอใจ หรือความแม่นยำของ Behavior Profiler ไม่ได้"),
  B("**ระบบต้นแบบ:** เก็บ session ในหน่วยความจำของ process เดียว และขึ้นกับโควตาของผู้ให้บริการ LLM"),

  H1("6. สรุปผลและงานในอนาคต"),
  P("โครงงานนี้พัฒนา NeSy-Escape เกมสืบสวนภาษาไทย 3 คดีที่ใช้สถาปัตยกรรม Neuro;Symbolic โดยให้ LLM ทำหน้าที่ตีความภาษาและเรียบเรียงข้อความ และให้เอ็นจินกฎ 17 ข้อเป็นผู้ตัดสินเพียงผู้เดียว ระบบเล่นได้จริงบนเว็บ ผ่านการทดสอบอัตโนมัติแบบ offline 643 กรณี และมีผลทดลองนำร่องชี้ว่า เมื่อรับข้อความภาษาไทยชุดเดียวกัน ระบบ NeSy รักษาสถานะเกมให้ตรงกับกฎและปิดคดีได้ ขณะที่ระบบ Neural-only สะสมความคลาดเคลื่อนจนปิดคดีไม่ได้ และใช้โทเค็นมากกว่าประมาณ 5 เท่า"),
  P("งานในอนาคตมีดังนี้ (1) ให้ผู้ตรวจอิสระเขียนหรือทบทวนเส้นทางอ้างอิงแยกจากเอ็นจิน (2) ทดลองซ้ำอย่างน้อย 3 รอบทั้งคดี A, B และ C โดยตรึงรุ่นโมเดลและการตั้งค่า (3) เพิ่มชุดคำสั่งลวงและคำสั่งผิดเงื่อนไขที่ไม่เคยใช้ปรับระบบ (4) ทดลองกับนักศึกษาโดยวัดความเข้าใจแนวคิด NSAI และ XAI ก่อนและหลังเล่น ความพึงพอใจ และความถูกต้องของ Behavior Profiler (5) ต่อยอดเป็นระบบสร้างคดีอัตโนมัติ (NeSy-PCG) [13] ที่ใช้เอ็นจินเชิงสัญลักษณ์ยืนยันว่าคดีที่สร้างขึ้นใหม่แก้ได้จริง"),

  H1("กิตติกรรมประกาศ"),
  P("โครงงานฉบับนี้สำเร็จลุล่วงไปได้ด้วยดี ด้วยความกรุณาและคำแนะนำอันทรงคุณค่าจาก อาจารย์สมัชญ์ สาธิตวุฒิ อาจารย์ที่ปรึกษาโครงงาน ซึ่งได้สละเวลาให้คำปรึกษา ถ่ายทอดความรู้ ให้กำลังใจ ตลอดจนชี้แนะแนวทางแก้ไขปัญหาในทุกขั้นตอนของการพัฒนา รวมทั้งตรวจสอบและให้คำแนะนำในการปรับปรุงรายงานฉบับนี้ให้ถูกต้องและสมบูรณ์ ผู้จัดทำรู้สึกซาบซึ้งในพระคุณเป็นอย่างยิ่ง ขอขอบคุณคณาจารย์ทุกท่านในสาขาวิชาวิทยาการคอมพิวเตอร์ มหาวิทยาลัยหอการค้าไทย ที่ได้ประสิทธิ์ประสาทวิชาความรู้ตลอดระยะเวลาที่ศึกษา ตลอดจนสมาชิกในทีมทุกคนที่ร่วมกันพัฒนาโครงงานนี้"),

  H1("เอกสารอ้างอิง"),
  Ref("[1] H. Kautz, “The third AI summer: AAAI Robert S. Engelmore Memorial Lecture,” AI Magazine, vol. 43, no. 1, pp. 105–125, 2022."),
  Ref("[2] A. d’Avila Garcez and L. C. Lamb, “Neurosymbolic AI: The 3rd wave,” arXiv preprint arXiv:2012.05876, 2020."),
  Ref("[3] D. Kahneman, Thinking, Fast and Slow. New York: Farrar, Straus and Giroux, 2011."),
  Ref("[4] Z. Ji et al., “Survey of hallucination in natural language generation,” ACM Computing Surveys, vol. 55, no. 12, Art. no. 248, 2023."),
  Ref("[5] D. Gunning and D. Aha, “DARPA’s explainable artificial intelligence (XAI) program,” AI Magazine, vol. 40, no. 2, pp. 44–58, 2019."),
  Ref("[6] H. Weld, X. Huang, S. Long, J. Poon, and S. C. Han, “A survey of joint intent detection and slot filling models in natural language understanding,” ACM Computing Surveys, vol. 55, no. 8, Art. no. 156, 2022."),
  Ref("[7] P. Chormai, P. Prasertsom, J. Cheevaprawatdomrong, and A. Rutherford, “Syllable-based neural Thai word segmentation,” in Proc. 28th Int. Conf. Computational Linguistics (COLING), 2020, pp. 4619–4637."),
  Ref("[8] G. N. Yannakakis and J. Togelius, Artificial Intelligence and Games. Cham: Springer, 2018."),
  Ref("[9] L. Pan, A. Albalak, X. Wang, and W. Y. Wang, “Logic-LM: Empowering large language models with symbolic solvers for faithful logical reasoning,” in Findings of the Association for Computational Linguistics: EMNLP 2023, 2023, pp. 3806–3824."),
  Ref("[10] S. Yao et al., “ReAct: Synergizing reasoning and acting in language models,” in Proc. Int. Conf. Learning Representations (ICLR), 2023."),
  Ref("[11] N. Shinn, F. Cassano, A. Gopinath, K. Narasimhan, and S. Yao, “Reflexion: Language agents with verbal reinforcement learning,” in Advances in Neural Information Processing Systems (NeurIPS), vol. 36, 2023."),
  Ref("[12] M.-A. Côté et al., “TextWorld: A learning environment for text-based games,” in Computer Games Workshop at IJCAI 2018, Communications in Computer and Information Science, vol. 1017. Cham: Springer, 2019, pp. 41–75."),
  Ref("[13] J. Togelius, G. N. Yannakakis, K. O. Stanley, and C. Browne, “Search-based procedural content generation: A taxonomy and survey,” IEEE Trans. Computational Intelligence and AI in Games, vol. 3, no. 3, pp. 172–186, 2011."),
  Ref("[14] A. R. Hevner, S. T. March, J. Park, and S. Ram, “Design science in information systems research,” MIS Quarterly, vol. 28, no. 1, pp. 75–105, 2004."),
  Ref("[15] C. Rudin, “Stop explaining black box machine learning models for high stakes decisions and use interpretable models instead,” Nature Machine Intelligence, vol. 1, no. 5, pp. 206–215, 2019."),
];

const page = { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } };

const doc = new Document({
  creator: "NeSy-Escape team",
  title: "NeSy-Escape Final Paper",
  styles: {
    default: { document: { run: { font: FONT, size: BODY } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 32, bold: true },
        paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 28, bold: true },
        paragraph: { spacing: { before: 120, after: 40 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [{ reference: "bullets", levels: [
    { level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
      style: { paragraph: { indent: { left: 360, hanging: 220 } } } },
  ] }] },
  sections: [
    { properties: { page }, children: titleBlock },
    { properties: { page, type: SectionType.CONTINUOUS, column: { count: 2, space: 425, equalWidth: true } }, children: body },
  ],
});

Packer.toBuffer(doc).then(buf => {
  const out = path.join(DIR, "NeSy-Escape-Final-Paper.docx");
  fs.writeFileSync(out, buf);
  console.log("wrote", out);
});

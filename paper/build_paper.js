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
  alignment: opts.align || AlignmentType.LEFT,
  indent: opts.noIndent ? undefined : { firstLine: 360 },
  spacing: { after: opts.after ?? 60, line: 260 },
  keepNext: opts.keepNext,
});
const H1 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text, font: FONT })] });
const H2 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text, font: FONT })] });
const B = (text, level = 0) => new Paragraph({
  numbering: { reference: "bullets", level }, children: runs(text),
  alignment: AlignmentType.LEFT, spacing: { after: 40, line: 260 },
});
const N = (text, ref) => new Paragraph({
  numbering: { reference: ref, level: 0 }, children: runs(text),
  alignment: AlignmentType.LEFT, spacing: { after: 40, line: 260 },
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

// ---------- title block (one column) — same title as the proposal ----------
const titleBlock = [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 },
    children: [new TextRun({ text: "NeSy-Escape", font: FONT, size: 40, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 },
    children: [new TextRun({ text: "An Explainable Neurosymbolic AI Architecture: A Case Study on Interactive Puzzle Simulation Environments", font: FONT, size: 32, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 },
    children: [new TextRun({ text: "สถาปัตยกรรมปัญญาประดิษฐ์เชิงประสาทและสัญลักษณ์ที่อธิบายได้: กรณีศึกษาสภาพแวดล้อมจำลองปริศนาเชิงโต้ตอบ", font: FONT, size: 32, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 },
    children: runs("นาย พิสิษฐ์ ปฐมสุริยะพร (Pisit Pathomsuriyaporn)¹, นาย ชัยอนันท์ แสงสุรกุล (Chaianan Sangsurakul)², และ นาย คงคา รุ่งนพคุณ (Khongka Rungnobhakhun)³") }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 },
    children: runs("สาขาวิชาวิทยาการคอมพิวเตอร์ คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยหอการค้าไทย") }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 },
    children: runs("¹pisitpathomsuriyaporn@gmail.com, ²Chaianansangsurakul@gmail.com, ³Mrkhongka@gmail.com", { size: SMALL }) }),
];

// ---------- body (two columns) — follows the proposal's structure ----------
const body = [
  P("**บทคัดย่อ** — โครงงานนี้นำเสนอสถาปัตยกรรมปัญญาประดิษฐ์เชิงประสาทและสัญลักษณ์ (Neurosymbolic AI: NSAI) สำหรับใช้เป็นสื่อการเรียนรู้เชิงโต้ตอบ โดยพัฒนาเกมไขปริศนาแนวสืบสวนบนเว็บแอปพลิเคชันเป็นกรณีศึกษา ระบบผสานการประมวลผลภาษาธรรมชาติแบบหลายเจตนา (Multi-Intent NLU) การวิเคราะห์พฤติกรรมผู้เล่นแบบเรียลไทม์ และเอ็นจินกฎเชิงสัญลักษณ์ที่อธิบายเหตุผลได้เข้าไว้ด้วยกัน ภายใต้สถาปัตยกรรม 3 เลเยอร์ ได้แก่ เลเยอร์การรับรู้ภาษา (Neural Layer) เลเยอร์ตรวจสอบกฎ (Symbolic Layer) และเลเยอร์ปฏิสัมพันธ์ (Interaction Layer) โดยอ้างอิงอนุกรมวิธานของ Kautz ประเภทที่ 3 (Neuro;Symbolic) เป็นกรอบแนวคิดหลัก ผู้เล่นโต้ตอบด้วยประโยคภาษาไทยหรือภาษาอังกฤษได้อย่างอิสระ และมองเห็นห่วงโซ่การให้เหตุผล (Reasoning Chain) ของทุกการตัดสินใจ ผลการทดลองเปรียบเทียบเบื้องต้นพบว่าระบบที่ให้เอ็นจินกฎเป็นผู้ตัดสินรักษาสถานะเกมได้ถูกต้องทุกตา ขณะที่ระบบที่ให้โมเดลภาษาตัดสินเองเกิดความคลาดเคลื่อนสะสม", { noIndent: true }),
  P("**คำสำคัญ** — ปัญญาประดิษฐ์เชิงประสาทและสัญลักษณ์, Neurosymbolic AI, ปัญญาประดิษฐ์ที่อธิบายได้, การประมวลผลภาษาธรรมชาติ, การสร้างแบบจำลองพฤติกรรมผู้ใช้, สภาพแวดล้อมจำลองเชิงโต้ตอบ", { noIndent: true, after: 140 }),
  P("**Abstract** — This project presents a Neurosymbolic AI (NSAI) architecture designed as an interactive educational tool, using a web-based detective puzzle game as its case study. The system integrates multi-intent Natural Language Understanding (NLU), real-time player behavior profiling and an explainable symbolic rule engine. It is structured around three layers, the Neural Layer, the Symbolic Layer and the Interaction Layer, and follows Type 3 (Neuro;Symbolic) of Kautz’s taxonomy as its theoretical framework. Players interact freely in Thai or English and can observe the reasoning chain behind every decision. A preliminary comparison showed that the system in which the rule engine adjudicates kept the game state correct on every turn, whereas a system in which the language model adjudicates accumulated errors.", { noIndent: true, align: AlignmentType.LEFT }),
  P("**Keywords** — Neurosymbolic AI, Explainable AI, Natural Language Processing, User Behavior Modeling, Interactive Simulation Environments", { noIndent: true, after: 160 }),

  H1("1. บทนำ"),
  H2("1.1 ความเป็นมาและความสำคัญของปัญหา"),
  P("ปัญญาประดิษฐ์ในปัจจุบันพัฒนาอย่างก้าวกระโดด โดยเฉพาะโมเดลภาษาขนาดใหญ่ (Large Language Models: LLMs) เช่น GPT, Gemini และ Claude ซึ่งเข้าใจภาษาธรรมชาติได้ดี อย่างไรก็ตาม ระบบที่พึ่งพาโครงข่ายประสาทเทียมเพียงอย่างเดียวยังมีข้อจำกัดสำคัญ ได้แก่ ปัญหาการสร้างข้อมูลเท็จ (Hallucination) และการขาดความโปร่งใสในการอธิบายเหตุผล (Black-box Nature) ในทางกลับกัน ระบบปัญญาประดิษฐ์เชิงสัญลักษณ์ (Symbolic AI) มีความแม่นยำเชิงตรรกะสูงและตรวจสอบได้ แต่ขาดความยืดหยุ่นต่อภาษาที่หลากหลาย แนวคิด Neurosymbolic AI จึงผสานจุดแข็งของทั้งสองแนวทางเข้าด้วยกัน"),
  P("แม้ปัจจุบันจะมีการนำเกมเพื่อการศึกษาและ Educational Escape Room มาใช้ส่งเสริมการเรียนรู้เชิงรุก แต่ยังไม่มีสื่อการเรียนรู้ใดที่ออกแบบมาเพื่อสาธิตการทำงานร่วมกันของ Neural AI และ Symbolic AI อย่างเป็นระบบ และยังขาดกลไกการเปิดเผยห่วงโซ่การให้เหตุผลเบื้องหลังการตัดสินใจของระบบแบบเรียลไทม์ ซึ่งเป็นหัวใจของ Explainable AI (XAI)"),
  P("คณะผู้พัฒนาจึงพัฒนาโครงการ NeSy-Escape ซึ่งเป็นเว็บแอปพลิเคชันเกมไขปริศนาแนวสืบสวนเพื่อการศึกษา ระบบผสาน Neural AI ในส่วนการตีความภาษาธรรมชาติเข้ากับเอ็นจินกฎเชิงสัญลักษณ์ที่อธิบายการตัดสินใจได้ ผู้เล่นพิมพ์ภาษาไทยหรือภาษาอังกฤษได้อย่างอิสระเพื่อสืบสวนคดีฆาตกรรมบนขบวนรถไฟ Nocturne Express ระหว่างเล่น ระบบวิเคราะห์พฤติกรรมเพื่อปรับการตอบสนอง และแสดงห่วงโซ่การให้เหตุผลเพื่อเผยให้เห็นตรรกะเบื้องหลังของระบบ"),
  H2("1.2 วัตถุประสงค์ของโครงงาน"),
  P("1.2.1 เพื่อพัฒนาสถาปัตยกรรมและเว็บแอปพลิเคชันเกมไขปริศนาสำหรับใช้เป็นสื่อการเรียนรู้เชิงโต้ตอบด้าน Neurosymbolic AI", { noIndent: true }),
  P("1.2.2 เพื่อพัฒนากลไกประมวลผลภาษาธรรมชาติแบบหลายเจตนา (Multi-Intent NLU) ที่รองรับการสั่งงานด้วยภาษาไทยและภาษาอังกฤษ", { noIndent: true }),
  P("1.2.3 เพื่อพัฒนาระบบวิเคราะห์พฤติกรรมผู้เล่นแบบเรียลไทม์ (Behavioral Profiler) สำหรับจัดกลุ่มพฤติกรรมและปรับการตอบสนองของเกม", { noIndent: true }),
  P("1.2.4 เพื่อพัฒนาเอ็นจินกฎเชิงสัญลักษณ์ (Symbolic Engine) ที่ตรวจสอบความถูกต้องของเงื่อนไขเกมและสร้างห่วงโซ่การให้เหตุผลที่โปร่งใส", { noIndent: true }),
  H2("1.3 กลุ่มผู้ใช้เป้าหมาย"),
  P("โครงงานกำหนดกลุ่มผู้ใช้เป้าหมายของระบบ NeSy-Escape ไว้ 3 กลุ่มหลัก ดังตารางที่ 1", { keepNext: true }),
  table([1500, 3106], [
    ["กลุ่มผู้ใช้", "ลักษณะและความต้องการ"],
    ["นักศึกษาสาขาวิทยาการคอมพิวเตอร์หรือปัญญาประดิษฐ์", "ต้องการเข้าใจการทำงานร่วมกันของ Neural และ Symbolic AI ผ่านประสบการณ์ตรง แทนการศึกษาเชิงทฤษฎีเพียงอย่างเดียว"],
    ["อาจารย์ผู้สอนรายวิชาปัญญาประดิษฐ์", "ต้องการสื่อเสริมการสอนที่ผู้เรียนทดลองปรับเปลี่ยนอินพุตและสังเกตผลลัพธ์แบบเรียลไทม์ได้"],
    ["ผู้สนใจ Explainable AI ทั่วไป", "ต้องการเข้าใจความแตกต่างระหว่าง Neural Network, Symbolic AI และ Neurosymbolic AI โดยไม่จำเป็นต้องมีพื้นฐานการเขียนโปรแกรม"],
  ]),
  Caption("ตารางที่ 1: กลุ่มผู้ใช้เป้าหมายของระบบ NeSy-Escape"),
  H2("1.4 ขอบเขตของโครงงาน"),
  P("1.4.1 **ส่วนประมวลผล (Backend & Core Engine):** พัฒนาด้วยภาษา Python ผ่าน FastAPI ประกอบด้วยระบบรับรู้ภาษาธรรมชาติที่เรียกใช้โมเดลภาษาขนาดใหญ่ (Google Gemini) ร่วมกับตัวแปลคำสั่งตรง และเอ็นจินกฎเชิงสัญลักษณ์ที่ทำงานบนสถาปัตยกรรม Neuro;Symbolic", { noIndent: true }),
  P("1.4.2 **ภาษาที่รองรับ:** ประโยคคำสั่งภาษาไทยและภาษาอังกฤษ โดยจำแนกเจตนาและแตกประโยคหลายคำสั่งในบริบทของเกม", { noIndent: true }),
  P("1.4.3 **เนื้อหาของเกมจำลอง:** เกมสืบสวน 3 คดีบนขบวนรถไฟ 6 ตู้ ผู้เล่นต้องสำรวจ รวบรวมหลักฐาน ไขปริศนาย่อย เช่น กระเป๋ารหัสและห้องที่ต้องใช้กุญแจ เพื่อปลดล็อกหลักฐานเพิ่มเติม แล้วรวบรวมหลักฐานให้ครบ 4 เสา ได้แก่ ลำดับเวลา แรงจูงใจ โอกาส และหลักฐานยืนยัน เพื่อระบุคนร้ายภายใน 90 นาที", { noIndent: true }),
  P("1.4.4 **ส่วนติดต่อผู้ใช้ (Frontend):** Web Application ด้วย HTML5, JavaScript (ES6+) และ CSS3 รับคำสั่งและแสดงผลฉาก แผนที่ขบวน สมุดคดี และภาพประกอบหลักฐาน โดยเชื่อมต่อกับ Backend ผ่าน RESTful API", { noIndent: true }),
  H2("1.5 ประโยชน์ที่คาดว่าจะได้รับ"),
  P("1.5.1 **ด้านการศึกษา:** นักศึกษาและผู้สอนในรายวิชาวิทยาการคอมพิวเตอร์และ AI มีสื่อการเรียนรู้เชิงโต้ตอบที่อธิบายการทำงานร่วมกันระหว่าง Neural Network และ Symbolic AI", { noIndent: true }),
  P("1.5.2 **ด้านประสบการณ์ผู้ใช้:** ผู้ใช้ใช้ภาษาธรรมชาติโต้ตอบกับระบบได้อย่างอิสระ พร้อมมองเห็นกระบวนการให้เหตุผลของระบบแบบเรียลไทม์", { noIndent: true }),
  P("1.5.3 **ด้านการต่อยอดงานวิจัย:** เป็นต้นแบบสภาพแวดล้อมจำลองที่นำข้อมูลพฤติกรรมไปต่อยอดสู่ระบบสร้างเนื้อหาอัตโนมัติ (NeSy-PCG) หรือระบบจำลองด้านอื่นในอนาคต", { noIndent: true }),

  H1("2. แนวคิด ทฤษฎีและงานวิจัยที่เกี่ยวข้อง"),
  P("Kautz เสนออนุกรมวิธานที่จำแนกสถาปัตยกรรม Neurosymbolic AI ออกเป็น 6 ประเภทตามระดับการผสานระบบ Neural และ Symbolic [1] โดย Garcez และ Lamb อธิบายพัฒนาการของแนวคิดนี้ในฐานะ “คลื่นลูกที่สามของปัญญาประดิษฐ์” ซึ่งต่อยอดจากคลื่นลูกแรกที่เน้นระบบเชิงสัญลักษณ์ และคลื่นลูกที่สองที่เน้นโครงข่ายประสาทเทียม [2]"),
  P("โครงงานนี้ใช้ประเภทที่ 3 (Neuro;Symbolic) ในการออกแบบการไหลของข้อมูลระหว่างเลเยอร์การรับรู้และเลเยอร์ตรรกะ กล่าวคือ ส่วน Neural ตีความประโยคของผู้เล่นเป็นข้อเท็จจริงเชิงสัญลักษณ์ แล้วส่งต่อให้เอ็นจินกฎเชิงสัญลักษณ์ตรวจสอบและตัดสิน ซึ่งสอดคล้องกับกรอบการคิดสองระบบของ Kahneman [3] ระบบที่ 1 ฉับไวและใช้สัญชาตญาณ เทียบได้กับการตีความเจตนาของ Neural Network ส่วนระบบที่ 2 ไตร่ตรองอย่างมีเหตุผลและช้ากว่า เทียบได้กับการตรวจสอบเงื่อนไขของ Symbolic Engine"),
  P("ข้อจำกัดสำคัญของโมเดลภาษาขนาดใหญ่คือ Hallucination ซึ่ง Ji และคณะจำแนกเป็นกรณีที่เนื้อหาขัดแย้งกับข้อมูลนำเข้า ขัดแย้งกับบริบทของบทสนทนา และขัดแย้งกับข้อเท็จจริงทั่วไป [4] ในบริบทที่ต้องการความถูกต้อง เช่น กฎของเกม การปล่อยให้ Neural Network ตัดสินโดยลำพังจึงมีความเสี่ยง โครงงานจึงออกแบบให้ผลการตีความจากเลเยอร์ Neural เป็นเพียงข้อเสนอที่ต้องผ่านการตรวจสอบจากเลเยอร์ Symbolic เสมอ ควบคู่กันนี้ Gunning และ Aha รายงานว่าโครงการ XAI ของ DARPA พัฒนาแนวทางสามกลุ่ม ได้แก่ โมเดลที่อธิบายได้ในตัว การอธิบายเชิงลึกจากโมเดลเชิงลึก และการอนุมานจากอินพุต-เอาต์พุต [5] โครงงานนี้ใช้แนวทางกลุ่มแรก โดยให้เอ็นจินเชิงสัญลักษณ์ที่อธิบายได้ในตัวเป็นผู้ตัดสินขั้นสุดท้าย"),
  P("ด้านการประมวลผลภาษาธรรมชาติ Weld และคณะทบทวนการจำแนกเจตนา (Intent Detection) และการระบุ Slot รวมถึงปัญหาการจำแนกหลายเจตนาในประโยคเดียว [6] ซึ่งเป็นรากฐานของการแยกประโยคคำสั่งหลายขั้นตอน ในบริบทภาษาไทย การประมวลผลยังท้าทายเพราะไม่มีช่องว่างบ่งบอกขอบเขตคำชัดเจน [7] โครงงานจึงใช้โมเดลภาษาขนาดใหญ่ที่รับประโยคภาษาไทยได้โดยตรง ร่วมกับรายชื่อวัตถุในฉากเพื่อจำกัดผลการตีความ"),
  P("ด้านการสร้างแบบจำลองผู้เล่น Yannakakis และ Togelius จำแนกแนวทางเป็นการจำลองพฤติกรรมผู้เล่นและการจำลองประสบการณ์ผู้เล่น [8] ซึ่งเป็นรากฐานของ Behavioral Profiler ในมิติแรงจูงใจ ทฤษฎีการกำหนดตนเองของ Ryan และ Deci อธิบายว่าแรงจูงใจภายในเกิดเมื่อความต้องการด้านความอิสระ ความสามารถ และความเชื่อมโยงได้รับการตอบสนอง [9] และ Deterding และคณะนิยามเกมมิฟิเคชันว่าเป็นการนำองค์ประกอบของเกมมาใช้ในบริบทอื่น [10] โครงงานนี้ตอบสนองความอิสระผ่านการพิมพ์ภาษาธรรมชาติ และความรู้สึกมีความสามารถผ่านผลป้อนกลับจากห่วงโซ่เหตุผล"),
  P("ด้านการออกแบบเกมเพื่อการศึกษา Nicholson จำแนกปริศนาใน Escape Room เป็นปริศนาเชิงความคิด เชิงกายภาพ และปริศนาที่ต้องรวบรวมข้อมูลจากหลายจุด [11] ซึ่งตรงกับการรวบรวมหลักฐาน 4 เสาในเกม Veldkamp และคณะพบว่างานวิจัยส่วนใหญ่รายงานผลบวกต่อแรงจูงใจ แต่ยังขาดการประเมินผลอย่างเข้มงวดและเน้น Escape Room เชิงกายภาพ [12] สำหรับแนวทางต่อยอด Togelius และคณะนำเสนออนุกรมวิธานของการสร้างเนื้อหาเกมอัตโนมัติ [13] และการพัฒนาทั้งหมดอยู่ภายใต้กรอบระเบียบวิธีวิจัยเชิงออกแบบ [14]"),
  H2("2.1 กรอบแนวคิดโครงงาน (Input - Process - Output)"),
  P("จากทฤษฎีและแนวคิดข้างต้น สรุปกรอบแนวคิดของระบบ NeSy-Escape ได้ดังตารางที่ 2", { keepNext: true }),
  table([1450, 1650, 1506], [
    ["ข้อมูลนำเข้า (Input)", "กระบวนการ (Process)", "ผลลัพธ์ (Output)"],
    ["ข้อมูลจากผู้เล่น:\n• คำสั่งภาษาธรรมชาติ (TH/EN)\n• พฤติกรรมการเล่น\n\nข้อมูลจากระบบ:\n• สถานะเกมปัจจุบัน (Game State)",
     "1. Neural Layer:\n• ตีความและสกัดเจตนา (Multi-Intent NLU)\n• วิเคราะห์โปรไฟล์ผู้เล่น\n2. Symbolic Layer:\n• ตรวจสอบเงื่อนไข (Constraint Checking)\n3. Interaction Layer:\n• จัดการการโต้ตอบและแสดงผล",
     "ผลลัพธ์เชิงตรรกะ:\n• ห่วงโซ่การให้เหตุผล\n• การปรับการตอบสนอง\n\nผลลัพธ์เชิงประจักษ์:\n• การอัปเดตสถานะเกม (เช่น ปลดล็อก)\n• ผลป้อนกลับทางภาพ"],
  ]),
  Caption("ตารางที่ 2: กรอบแนวคิดการทำงานของระบบ NeSy-Escape"),

  H1("3. วิธีการดำเนินการ"),
  P("การพัฒนาระบบ NeSy-Escape ใช้แนวทาง Agile Framework แบ่งงานเป็นรอบย่อย (Sprint) เพื่อวางแผน ออกแบบ พัฒนา ทดสอบ และปรับปรุงระบบอย่างต่อเนื่อง ข้อค้นพบจากแต่ละรอบถูกนำไปปรับปรุงในรอบถัดไป ซึ่งสอดคล้องกับกรอบระเบียบวิธีวิจัยเชิงออกแบบ (Design Science Research) ของ Hevner และคณะ [14]"),
  H2("3.1 ระเบียบวิธีการดำเนินงานตาม Agile Framework"),
  P("การดำเนินงานแบ่งเป็น 4 Sprint ตามกลุ่มฟังก์ชันหลัก ดังตารางที่ 3", { keepNext: true }),
  table([1100, 3506], [
    ["Sprint", "งานที่ดำเนินการ"],
    ["สิงหาคม", "กำหนดกรอบทฤษฎี ออกแบบสถาปัตยกรรม 3 เลเยอร์ ออกแบบชุดกฎและปริศนาต้นแบบ"],
    ["กันยายน", "พัฒนา Multi-Intent NLU สองภาษา และเอ็นจินกฎเชิงสัญลักษณ์"],
    ["ตุลาคม", "พัฒนา Reasoning Chain, Behavioral Profiler และส่วนติดต่อภาพ ออกแบบเนื้อเรื่องคดี"],
    ["พฤศจิกายน", "บูรณาการทั้ง 3 เลเยอร์ เพิ่มคดีที่ 2 และ 3 ทดสอบระบบ ทดลองเปรียบเทียบเบื้องต้น และจัดทำเอกสาร"],
  ]),
  Caption("ตารางที่ 3: การดำเนินงานตาม Agile Sprint"),
  H2("3.2 การศึกษาปัญหาและความต้องการของผู้ใช้"),
  P("กลุ่มเป้าหมายต้องทำความเข้าใจแนวคิดเชิงนามธรรมหลายอย่างพร้อมกัน เช่น ความแตกต่างระหว่าง Neural Network, Symbolic AI และ Neurosymbolic AI ปัญหา Hallucination และหลักการของ Explainable AI แต่สื่อการสอนส่วนใหญ่เป็นสื่อทางเดียว ผู้เรียนจึงขาดโอกาสทดลองปรับเปลี่ยนอินพุตและสังเกตผลลัพธ์ ผู้พัฒนาจึงออกแบบให้ผู้เรียนสั่งงานด้วยภาษาธรรมชาติและเห็นเหตุผลเบื้องหลังการตัดสินใจของระบบได้โดยตรง"),
  H2("3.3 ภาพรวมของระบบ"),
  P("ระบบเป็นเว็บแอปพลิเคชันตามสถาปัตยกรรม 3 เลเยอร์ ผู้เล่นโต้ตอบผ่านกล่องข้อความหรือปุ่มคำสั่ง และเห็นสถานะของเกมพร้อมห่วงโซ่เหตุผลของทุกการตัดสินใจ (ภาพที่ 1)", { keepNext: true }),
  image("fig-usecase-old.png", 300, 265),
  Caption("ภาพที่ 1: Use Case Diagram ของระบบ NeSy-Escape"),
  P("3.3.1 **เลเยอร์การรับรู้ภาษาและพฤติกรรม (Neural Layer):** รับประโยคภาษาธรรมชาติ ตีความเจตนาและวัตถุเป้าหมายด้วยโมเดลภาษาขนาดใหญ่ แตกประโยคที่มีหลายคำสั่งเป็นหลายขั้น และวิเคราะห์ประวัติคำสั่งเพื่อจัดทำโปรไฟล์พฤติกรรมผู้เล่น คำสั่งรูปแบบชัดเจน เช่น “ไปตู้ 4” แปลงได้ทันทีโดยไม่ต้องเรียกโมเดล", { noIndent: true }),
  P("3.3.2 **เลเยอร์ตรวจสอบกฎเชิงสัญลักษณ์ (Symbolic Layer):** เป็นผู้ตัดสินเพียงผู้เดียว รับคำสั่งจากเลเยอร์ Neural มาตรวจกับกฎของเกม เปลี่ยนสถานะเกม และสร้างห่วงโซ่การให้เหตุผล เพื่อป้องกัน Hallucination", { noIndent: true }),
  P("3.3.3 **เลเยอร์ปฏิสัมพันธ์ (Interaction Layer):** ส่วนติดต่อผู้ใช้ที่รับคำสั่ง แสดงฉาก แผนที่ขบวน สมุดคดี หน้าต่างกล่าวหา ภาพประกอบหลักฐาน และฉากจบ", { noIndent: true }),
  H2("3.4 การออกแบบเอ็นจินกฎเชิงสัญลักษณ์ที่อธิบายได้"),
  P("เอ็นจินใช้ฐานกฎ 17 ข้อ (R000–R016) ครอบคลุมสถานะเกม (เช่น คดียังไม่ปิดและยังอยู่ในเวลา) การมีอยู่ของวัตถุและสถานที่ การเข้าถึง (เช่น ต้องอยู่ตู้เดียวกันและต้องมีรหัสหรือกุญแจ) ความรู้ของผู้เล่น (เช่น คำให้การต้องได้จากการสอบถามก่อน) และการกล่าวหา ซึ่งเซิร์ฟเวอร์ตรวจจากหลักฐานที่ผู้เล่นค้นพบจริงว่าครบ 4 เสาหรือไม่ ทุกการตัดสินใจสร้างห่วงโซ่เหตุผลที่แสดงกฎแต่ละข้อที่ตรวจพร้อมผลผ่านหรือไม่ผ่าน ผู้เล่นจึงเห็นว่าเหตุใดคำสั่งถูกอนุญาตหรือปฏิเสธ การให้เอ็นจินนี้เป็นผู้ตัดสินขั้นสุดท้ายเสมอคือกลไกหลักที่ป้องกันปัญหา Hallucination"),
  H2("3.5 การทำงานร่วมกับการประมวลผลภาษาธรรมชาติ"),
  P("เมื่อผู้เล่นพิมพ์คำสั่ง ระบบแตกประโยคเป็นหน่วยเจตนาย่อย จำแนกเจตนาและวัตถุเป้าหมายของแต่ละหน่วย บันทึกลงโปรไฟล์พฤติกรรม แล้วส่งให้เอ็นจินกฎตรวจสอบ ไม่ว่าผลจะอนุมัติหรือปฏิเสธ ระบบสร้างห่วงโซ่เหตุผลเสมอก่อนแสดงผลแก่ผู้เล่น (ภาพที่ 2) หากโมเดลเลือกวัตถุผิดชิ้นทั้งที่ผู้เล่นเอ่ยชื่อชัดเจน ระบบแก้เป้าหมายได้เฉพาะวัตถุที่ตรวจได้ในตู้นั้น และหากเอ็นจินปฏิเสธเพราะอาจตีความผิด ระบบให้โมเดลตีความใหม่ได้หนึ่งครั้ง ข้อความตอบกลับอาจให้โมเดลเรียบเรียงใหม่ให้เป็นธรรมชาติ แต่ต้องผ่านตัวตรวจที่ห้ามเพิ่มข้อเท็จจริงที่ต้นฉบับไม่มี", { keepNext: true }),
  image("fig-architecture.png", 300, 262),
  Caption("ภาพที่ 2: การไหลของคำสั่งในระบบ NeSy-Escape"),
  H2("3.6 เทคโนโลยีที่ใช้ในการพัฒนา"),
  table([1250, 1700, 1656], [
    ["ส่วนของระบบ", "เทคโนโลยี", "หน้าที่"],
    ["Frontend (Interaction Layer)", "HTML5, Vanilla JavaScript (ES6+), CSS3", "หน้าเว็บ ฉาก แผนที่ และการโต้ตอบกับผู้ใช้"],
    ["Backend API", "Python, FastAPI, Uvicorn", "RESTful API และเก็บสถานะเกมแยกตามผู้เล่น"],
    ["NLU Engine (Neural Layer)", "Python, Google Gemini API (OpenAI และ Groq สำรอง)", "ตีความเจตนาคำสั่งและวิเคราะห์พฤติกรรม"],
    ["Symbolic Engine", "Python, กฎและข้อมูลคดีในไฟล์ JSON", "ตรวจสอบกฎและสร้างห่วงโซ่เหตุผล"],
    ["Deployment", "Render", "ให้บริการระบบบนเว็บ"],
  ]),
  Caption("ตารางที่ 4: เทคโนโลยีที่ใช้ในการพัฒนา"),
  H2("3.7 การทดสอบระบบ"),
  P("ผู้พัฒนาทดสอบฟังก์ชันหลักด้วยชุดทดสอบอัตโนมัติ (pytest) ซึ่งผ่านทั้งหมด 643 กรณี และเล่นจริงผ่านหน้าเว็บจนจบครบทั้ง 3 คดี ผลสรุปดังตารางที่ 5", { keepNext: true }),
  table([1350, 1900, 1356], [
    ["ฟังก์ชันที่ทดสอบ", "ผลลัพธ์ที่คาดหวัง", "สถานะ"],
    ["รับคำสั่งภาษาธรรมชาติ (TH/EN)", "จำแนกเจตนาและวัตถุเป้าหมายได้ถูกต้อง", "ผ่าน"],
    ["แตกประโยคหลายเจตนา", "แยกคำสั่งย่อยและประมวลผลทีละหน่วย", "ผ่าน"],
    ["แสดงห่วงโซ่เหตุผล", "อธิบายทุกขั้นตอนการตัดสินใจได้ถูกต้อง", "ผ่าน"],
    ["จำแนกพฤติกรรมผู้เล่น", "จำแนกรูปแบบการเล่นและปรับการตอบสนองได้", "ผ่านเชิงฟังก์ชัน (ยังไม่ทดสอบกับผู้ใช้)"],
    ["แสดงผลภาพ", "แสดงฉาก หลักฐาน และฉากจบตามสถานะเกม", "ผ่าน"],
  ]),
  Caption("ตารางที่ 5: ผลการทดสอบฟังก์ชันหลักของระบบ"),

  H1("4. ผลการดำเนินงานและการประเมินผล"),
  H2("4.1 ผลการพัฒนาระบบ"),
  P("ระบบที่พัฒนาแล้วประกอบด้วยเกมสืบสวน 3 คดี แต่ละคดีมีผู้ต้องสงสัย 3 คน พยาน 2 คน วัตถุ 53–54 ชิ้น และฉากจบ 5–6 แบบ ผู้เล่นพิมพ์คำสั่งภาษาไทยหรือภาษาอังกฤษได้อิสระ ระบบจำแนกผู้เล่นเป็น 5 รูปแบบ ได้แก่ Forensic Analyst, Psychological Interrogator, Maverick Trailblazer, Intuitive Rusher และ Balanced Investigator เพื่อปรับน้ำเสียงของตัวละครและให้คำใบ้เมื่อผู้เล่นติด"),
  H2("4.2 ผลการทดลองเปรียบเทียบเบื้องต้น"),
  P("เพื่อแสดงว่าการให้เลเยอร์ Symbolic เป็นผู้ตัดสินช่วยลด Hallucination ได้จริง ผู้พัฒนาป้อนข้อความภาษาไทยชุดเดียวกัน 28 ข้อตามเส้นทางของคดีแรกให้สองระบบ ระบบแรก (Neural-only) ให้โมเดลภาษาตัดสินและสร้างสถานะเกมเอง ระบบที่สอง (NeSy) ให้เอ็นจินกฎตัดสิน ผลดังตารางที่ 6", { keepNext: true }),
  table([2006, 1300, 1300], [
    ["ตัวชี้วัด (จาก 28 ตา)", "Neural-only", "NeSy"],
    ["การอนุญาต/ปฏิเสธถูกต้อง", "23", "28"],
    ["สถานะเกมถูกต้อง", "2", "28"],
    ["เปลี่ยนสถานะขัดกับกฎ", "9", "0"],
    ["ปิดคดีได้", "ไม่ได้", "ได้"],
  ]),
  Caption("ตารางที่ 6: ผลการทดลองเปรียบเทียบเบื้องต้น"),
  P("ระบบ Neural-only มอบหลักฐานที่ผู้เล่นยังไม่มีสิทธิ์ได้รับและนับจำนวนตาผิดตั้งแต่ตาที่ 3 ความผิดนี้สะสมจนปิดคดีไม่ได้ ส่วนระบบ NeSy ถูกต้องทุกตาและใช้โทเค็นน้อยกว่าประมาณ 5 เท่า อย่างไรก็ตาม ผลนี้มาจากการทดลองรอบเดียวในคดีเดียว และเส้นทางอ้างอิงสร้างจากเอ็นจินของโครงงานเอง จึงเป็นผลเบื้องต้นเท่านั้น"),
  H2("4.3 แผนการประเมินผลกับกลุ่มผู้ใช้เป้าหมาย"),
  P("ผู้พัฒนาวางแผนนำระบบไปทดสอบกับนักศึกษาสาขาวิทยาการคอมพิวเตอร์หรือปัญญาประดิษฐ์ และอาจารย์ผู้สอนรายวิชาปัญญาประดิษฐ์ โดยให้ทดลองพิมพ์คำสั่ง ไขคดี สังเกตห่วงโซ่เหตุผล และตอบแบบสอบถามก่อนและหลังการเล่น ตัวชี้วัดหลัก ได้แก่ (1) ความเข้าใจง่ายของการใช้งาน (2) ความชัดเจนของห่วงโซ่เหตุผล (3) ความเหมาะสมของการปรับการตอบสนองตามพฤติกรรม และ (4) ความเข้าใจแนวคิด Neurosymbolic AI ที่เปลี่ยนไปก่อนและหลังการทดลองใช้"),
  H2("4.4 ผลที่คาดว่าจะได้รับ"),
  P("4.4.1 **ด้านการศึกษา:** อาจารย์และนักศึกษาเข้าใจความแตกต่างและจุดเชื่อมต่อระหว่าง Neural Network, Symbolic AI และ Neurosymbolic AI ได้ชัดเจนขึ้นผ่านประสบการณ์ตรง [12]", { noIndent: true }),
  P("4.4.2 **ด้านประสบการณ์ผู้ใช้:** ผู้เล่นสื่อสารด้วยภาษาไทยหรืออังกฤษตามธรรมชาติ พร้อมผลป้อนกลับที่ชัดเจน ตามหลักความอิสระและความรู้สึกมีความสามารถในทฤษฎี SDT [9]", { noIndent: true }),
  P("4.4.3 **ด้านการต่อยอดงานวิจัย:** (1) ระบบสร้างเนื้อหาแบบมีตรรกะ (NeSy-PCG) ที่ใช้ Neural Model สร้างเรื่องราวคดีใหม่ และใช้ Symbolic Engine ยืนยันว่าคดีแก้ได้จริงโดยไม่มีข้อผิดพลาดเชิงตรรกะ [13] (2) การนำเอ็นจินกฎและกลไกอธิบายเหตุผลไปใช้กับระบบจำลองในโดเมนอื่นที่ต้องการความถูกต้องสูง เช่น การรับมือภัยคุกคามทางไซเบอร์", { noIndent: true }),

  H1("5. อภิปรายและข้อจำกัด"),
  P("ระบบ NeSy-Escape สาธิตการทำงานร่วมกันของ Neural และ Symbolic AI ในรูปแบบที่ผู้เรียนเข้าใจได้ การให้เอ็นจินเชิงสัญลักษณ์เป็นผู้ตัดสินขั้นสุดท้ายช่วยลดความเสี่ยงจาก Hallucination และ Black-box ในระดับสถาปัตยกรรม ดังเห็นจากผลการทดลองเบื้องต้น อย่างไรก็ตาม โครงงานยังมีข้อจำกัดดังนี้"),
  P("**ประการแรก:** ระบบพึ่งพาบริการโมเดลภาษาขนาดใหญ่ภายนอก จึงมีค่าใช้จ่าย ความหน่วง และข้อจำกัดโควตา และโมเดลอาจตีความคำสั่งผิดได้ แม้เลเยอร์ Symbolic จะป้องกันไม่ให้ความผิดนั้นเปลี่ยนผลของเกม", { noIndent: true }),
  P("**ประการที่สอง:** ภาษาไทยไม่มีขอบเขตคำชัดเจน [7] คำสั่งที่ใช้สำนวนกำกวมหรือเรียกวัตถุด้วยชื่อที่ต่างจากในเกมมากอาจถูกตีความผิด", { noIndent: true }),
  P("**ประการที่สาม:** การประเมินยังเป็นระยะเบื้องต้น การทดลองเปรียบเทียบทำรอบเดียว และยังไม่ได้ทดสอบกับผู้ใช้จริง จึงยังสรุปผลสัมฤทธิ์ทางการเรียนรู้ไม่ได้ ซึ่งสอดคล้องกับช่องว่างที่พบในงานวิจัยด้าน Escape Room เพื่อการศึกษาโดยรวม [12]", { noIndent: true }),

  H1("6. สรุปผล"),
  P("โครงงานนี้พัฒนา NeSy-Escape เกมไขปริศนาแนวสืบสวนบนเว็บที่ผสานการประมวลผลภาษาธรรมชาติแบบหลายเจตนา การวิเคราะห์พฤติกรรมผู้เล่น และเอ็นจินกฎเชิงสัญลักษณ์ที่อธิบายได้ไว้ในระบบเดียว เพื่อเป็นสื่อการเรียนรู้ด้าน Neurosymbolic AI ระบบใช้สถาปัตยกรรมประเภทที่ 3 (Neuro;Symbolic) ตามอนุกรมวิธานของ Kautz โดยให้ส่วน Neural ตีความภาษา และให้ส่วน Symbolic เป็นผู้ตัดสิน ระบบเล่นได้จริงครบ 3 คดี ผ่านการทดสอบอัตโนมัติทั้งหมด และผลการทดลองเบื้องต้นชี้ว่าการแบ่งหน้าที่นี้ช่วยรักษาความถูกต้องของเกมได้ดีกว่าการให้โมเดลภาษาตัดสินเอง ขั้นต่อไปคือการทดลองซ้ำให้ครบทุกคดีและการประเมินกับผู้ใช้จริงตามแผนในหัวข้อที่ 4.3"),

  H1("กิตติกรรมประกาศ"),
  P("โครงงานฉบับนี้สำเร็จลุล่วงไปได้ด้วยดี ด้วยความกรุณาและคำแนะนำอันทรงคุณค่าจาก อาจารย์สมัชญ์ สาธิตวุฒิ อาจารย์ที่ปรึกษาโครงงาน ซึ่งได้สละเวลาให้คำปรึกษา ถ่ายทอดความรู้ ให้กำลังใจ ตลอดจนชี้แนะแนวทางในการแก้ไขปัญหาในทุกขั้นตอนของการพัฒนา รวมทั้งตรวจสอบและให้คำแนะนำในการปรับปรุงรายงานฉบับนี้ให้มีความถูกต้องและสมบูรณ์ ผู้จัดทำรู้สึกซาบซึ้งในพระคุณเป็นอย่างยิ่ง"),
  P("ขอขอบคุณคณาจารย์ทุกท่านในสาขาวิชาวิทยาการคอมพิวเตอร์ มหาวิทยาลัยหอการค้าไทย ที่ได้ประสิทธิ์ประสาทวิชาความรู้ ให้คำแนะนำ และอบรมสั่งสอนตลอดระยะเวลาที่ศึกษา ตลอดจนสมาชิกในทีมทุกคนที่ร่วมกันศึกษาและพัฒนาโครงงานนี้ หากโครงงานฉบับนี้มีข้อผิดพลาดประการใด ผู้จัดทำขอน้อมรับไว้และขออภัยมา ณ ที่นี้"),

  H1("เอกสารอ้างอิง"),
  Ref("[1] H. Kautz, “The third AI summer: AAAI Robert S. Engelmore Memorial Lecture,” AI Magazine, vol. 43, no. 1, pp. 105–125, 2022."),
  Ref("[2] A. d’Avila Garcez and L. C. Lamb, “Neurosymbolic AI: The 3rd wave,” arXiv preprint arXiv:2012.05876, 2020."),
  Ref("[3] D. Kahneman, Thinking, Fast and Slow. New York: Farrar, Straus and Giroux, 2011."),
  Ref("[4] Z. Ji, N. Lee, R. Frieske, T. Yu, D. Su, Y. Xu, E. Ishii, Y. J. Bang, A. Madotto, and P. Fung, “Survey of hallucination in natural language generation,” ACM Computing Surveys, vol. 55, no. 12, Art. no. 248, 2023."),
  Ref("[5] D. Gunning and D. Aha, “DARPA’s explainable artificial intelligence (XAI) program,” AI Magazine, vol. 40, no. 2, pp. 44–58, 2019."),
  Ref("[6] H. Weld, X. Huang, S. Long, J. Poon, and S. C. Han, “A survey of joint intent detection and slot-filling models in natural language understanding,” ACM Computing Surveys, vol. 55, no. 8, Art. no. 156, 2022."),
  Ref("[7] P. Chormai, P. Prasertsom, J. Cheevaprawatdomrong, and A. Rutherford, “Syllable-based neural Thai word segmentation,” in Proc. 28th Int. Conf. Computational Linguistics, 2020, pp. 4619–4637."),
  Ref("[8] G. N. Yannakakis and J. Togelius, Artificial Intelligence and Games. Cham: Springer, 2018."),
  Ref("[9] R. M. Ryan and E. L. Deci, “Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being,” American Psychologist, vol. 55, no. 1, pp. 68–78, 2000."),
  Ref("[10] S. Deterding, D. Dixon, R. Khaled, and L. Nacke, “From game design elements to gamefulness: Defining ‘gamification’,” in Proc. 15th Int. Academic MindTrek Conf., 2011, pp. 9–15."),
  Ref("[11] S. Nicholson, “Peeking behind the locked door: A survey of escape room facilities,” White paper, 2015. [Online]. Available: https://scottnicholson.com/pubs/erfacwhite.pdf"),
  Ref("[12] A. Veldkamp, L. van de Grint, M.-C. P. J. Knippels, and W. R. van Joolingen, “Escape education: A systematic review on escape rooms in education,” Educational Research Review, vol. 31, Art. no. 100365, 2021."),
  Ref("[13] J. Togelius, G. N. Yannakakis, K. O. Stanley, and C. Browne, “Search-based procedural content generation: A taxonomy and survey,” IEEE Trans. Computational Intelligence and AI in Games, vol. 3, no. 3, pp. 172–186, 2011."),
  Ref("[14] A. R. Hevner, S. T. March, J. Park, and S. Ram, “Design science in information systems research,” MIS Quarterly, vol. 28, no. 1, pp. 75–105, 2004."),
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
  const out = path.join(DIR, "NeSy-Escape-Paper.docx");
  fs.writeFileSync(out, buf);
  console.log("wrote", out);
});

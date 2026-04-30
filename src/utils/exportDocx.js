import {
  Document,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  TabStopPosition,
  TabStopType,
  Packer,
  BorderStyle,
} from 'docx';
import { saveAs } from 'file-saver';

/**
 * Generate and download a DOCX file from resume data.
 */
export async function downloadDOCX(resumeData) {
  const { personalInfo, summary, experience, education, skills } = resumeData;

  const children = [];

  // --- Name ---
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: personalInfo.fullName,
          bold: true,
          size: 36,
          font: 'Calibri',
        }),
      ],
    })
  );

  // --- Role ---
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: personalInfo.role,
          size: 22,
          color: '666666',
          font: 'Calibri',
        }),
      ],
    })
  );

  // --- Contact line ---
  const contactParts = [
    personalInfo.location,
    personalInfo.email,
    personalInfo.phone,
    personalInfo.linkedin,
  ].filter(Boolean);

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: contactParts.join('  •  '),
          size: 18,
          color: '888888',
          font: 'Calibri',
        }),
      ],
    })
  );

  // --- Section divider helper ---
  function sectionHeading(text) {
    return new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 300, after: 120 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 6, color: '222222' },
      },
      children: [
        new TextRun({
          text: text.toUpperCase(),
          bold: true,
          size: 22,
          font: 'Calibri',
          allCaps: true,
        }),
      ],
    });
  }

  // --- Summary ---
  children.push(sectionHeading('Executive Profile'));
  children.push(
    new Paragraph({
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: summary,
          size: 21,
          font: 'Calibri',
        }),
      ],
    })
  );

  // --- Experience ---
  children.push(sectionHeading('Professional Experience'));
  experience.forEach((exp) => {
    children.push(
      new Paragraph({
        spacing: { before: 120, after: 40 },
        tabStops: [
          { type: TabStopType.RIGHT, position: TabStopPosition.MAX },
        ],
        children: [
          new TextRun({
            text: exp.company,
            bold: true,
            size: 22,
            font: 'Calibri',
          }),
          new TextRun({ text: '\t' }),
          new TextRun({
            text: exp.dates,
            italics: true,
            size: 20,
            color: '666666',
            font: 'Calibri',
          }),
        ],
      })
    );
    if (exp.role) {
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({
              text: exp.role,
              italics: true,
              size: 20,
              color: '444444',
              font: 'Calibri',
            }),
          ],
        })
      );
    }
    exp.bullets.forEach((bullet) => {
      if (!bullet) return;
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: bullet,
              size: 20,
              font: 'Calibri',
            }),
          ],
        })
      );
    });
  });

  // --- Education ---
  children.push(sectionHeading('Education'));
  education.forEach((edu) => {
    children.push(
      new Paragraph({
        tabStops: [
          { type: TabStopType.RIGHT, position: TabStopPosition.MAX },
        ],
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: edu.school,
            bold: true,
            size: 21,
            font: 'Calibri',
          }),
          new TextRun({
            text: ` — ${edu.degree}`,
            italics: true,
            size: 21,
            font: 'Calibri',
          }),
          new TextRun({ text: '\t' }),
          new TextRun({
            text: edu.dates,
            size: 19,
            color: '888888',
            font: 'Calibri',
          }),
        ],
      })
    );
  });

  // --- Skills ---
  children.push(sectionHeading('Core Expertise'));
  children.push(
    new Paragraph({
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: skills.join('  •  '),
          size: 20,
          font: 'Calibri',
        }),
      ],
    })
  );

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, right: 720, bottom: 720, left: 720 },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const filename = `${personalInfo.fullName.replace(/\s+/g, '_')}_Resume.docx`;
  saveAs(blob, filename);
}

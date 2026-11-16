import type { DemoDocument, DocumentEvaluation } from './types';

export function evaluateDocument(document: DemoDocument, expectedPetName: string): DocumentEvaluation {
  const reasons: string[] = [];
  const petName = document.petName.trim().normalize('NFC');
  const expectedName = expectedPetName.trim().normalize('NFC');
  if (!petName || !expectedName) reasons.push('缺少宠物姓名，无法核对身份。');
  else if (petName !== expectedName) reasons.push('文件中的宠物姓名与演示档案不一致。');
  if (document.kind === 'microchip' && !document.microchipId?.trim()) reasons.push('缺少芯片编号，无法核对身份。');
  if (reasons.length > 0) return { status: 'needs-review', reasons };
  if (document.confidence < 0.75) return { status: 'needs-retake', reasons: ['识别置信度较低，请重新拍摄清晰完整的文件。'] };
  return { status: 'recognized', reasons: [] };
}

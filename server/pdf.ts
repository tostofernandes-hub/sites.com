/**
 * /server/pdf.ts
 * Gerador de cardápio em PDF (PDFKit) para download no Painel do Usuário.
 */
import PDFDocument from 'pdfkit';
import type { FullMenu } from './db.ts';
import { getStoreConfig } from '../shared/storeTypes.ts';

export function buildMenuPdfBuffer(menu: FullMenu): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const storeConfig = getStoreConfig(menu.store_type);
    const doc = new PDFDocument({
      margin: 48,
      size: 'A4',
      info: {
        Title: `${menu.nome_restaurante} — ${storeConfig.isStore ? 'Catálogo Digital' : 'Cardápio Digital'}`,
        Author: 'sites.com',
      },
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Cabeçalho
    doc.fontSize(24).fillColor('#111827').text(menu.nome_restaurante, { align: 'left' });
    if (menu.subtitulo) {
      doc.moveDown(0.2);
      doc.fontSize(12).fillColor('#4b5563').text(menu.subtitulo);
    }
    if (menu.descricao_experiencia) {
      doc.moveDown(0.5);
      doc.fontSize(10).fillColor('#374151').text(menu.descricao_experiencia);
    }

    const metaLines: string[] = [];
    if (menu.endereco) metaLines.push(`Endereço: ${menu.endereco}`);
    if (menu.horario_funcionamento) metaLines.push(`Horário: ${menu.horario_funcionamento}`);
    if (metaLines.length > 0) {
      doc.moveDown(0.5);
      doc.fontSize(9).fillColor('#6b7280').text(metaLines.join('   ·   '));
    }

    doc.moveDown(0.8);
    doc.moveTo(48, doc.y).lineTo(547, doc.y).strokeColor('#e5e7eb').stroke();
    doc.moveDown(0.8);

    for (const cat of menu.categorias) {
      if (doc.y > 700) {
        doc.addPage();
      }
      const titleLine = !storeConfig.isStore && cat.nome_traduzido ? `${cat.nome} (${cat.nome_traduzido})` : cat.nome;
      doc.fontSize(14).fillColor('#111827').text(`${titleLine} — ${cat.itens.length} ${storeConfig.texts.itemPlural}`);
      if (cat.descricao) {
        doc.fontSize(9.5).fillColor('#6b7280').text(cat.descricao);
      }
      doc.moveDown(0.4);

      for (const item of cat.itens) {
        if (doc.y > 745) {
          doc.addPage();
        }
        const priceStr = `R$ ${Number(item.preco || 0).toLocaleString('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;

        const yBefore = doc.y;
        doc.fontSize(11).fillColor('#111827').text(item.nome, 48, yBefore, { width: 390 });
        doc.fontSize(11).fillColor('#111827').text(priceStr, 440, yBefore, { width: 107, align: 'right' });

        if (item.descricao) {
          doc.fontSize(9.5).fillColor('#4b5563').text(item.descricao, 48, doc.y + 2, { width: 420 });
        }
        doc.moveDown(0.45);
      }

      doc.moveDown(0.6);
    }

    doc.end();
  });
}

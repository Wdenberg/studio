import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { Request } from './data';
import { formatCpf, formatPhone } from './utils';

const generateHtml = (data: Request): string => {
  return `
    <div style="font-family: Arial, sans-serif; margin: 20px; color: #333;">
      <h1 style="text-align: center; color: #003366; border-bottom: 2px solid #003366; padding-bottom: 10px;">
        Comprovante de Solicitação de Transporte
      </h1>
      <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
          <h2 style="color: #003366; font-size: 1.2em;">Protocolo: ${data.protocolo}</h2>
          <p><strong>Data da Solicitação:</strong> ${new Date(data.dataHoraSolicitacao).toLocaleString('pt-BR')}</p>
      </div>

      <div style="background-color: #f2f2f2; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="color: #0056b3; border-bottom: 1px solid #ccc; padding-bottom: 5px;">Informações do Solicitante</h3>
        <p><strong>Nome:</strong> ${data.nomeSolicitante}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Contato:</strong> ${formatPhone(data.whatsapp)}</p>
        <p><strong>Setor:</strong> ${data.setor}</p>
      </div>

      <div style="background-color: #f2f2f2; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="color: #0056b3; border-bottom: 1px solid #ccc; padding-bottom: 5px;">Detalhes da Viagem</h3>
        <p><strong>Origem:</strong> ${data.origem}, ${data.bairroOrigem}, ${data.cidadeOrigem}</p>
        <p><strong>Destino:</strong> ${data.destino}</p>
        <p><strong>Saída:</strong> ${new Date(data.dataInicial + 'T00:00:00').toLocaleDateString('pt-BR')} às ${data.horaInicial}</p>
        <p><strong>Retorno:</strong> ${new Date(data.dataRetorno + 'T00:00:00').toLocaleDateString('pt-BR')} às ${data.horaRetorno}</p>
        <p><strong>Tipo de Viagem:</strong> ${data.tipoViagem}</p>
        <p><strong>Paradas no Trajeto:</strong> ${data.paradaTrajeto}</p>
        ${data.infoComplementares ? `<p><strong>Informações de Parada:</strong> ${data.infoComplementares}</p>` : ''}
        ${data.justificativa ? `<p><strong>Justificativa:</strong> ${data.justificativa}</p>` : ''}
      </div>

      <div style="background-color: #f2f2f2; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
          <h3 style="color: #0056b3; border-bottom: 1px solid #ccc; padding-bottom: 5px;">Passageiros</h3>
          ${data.passageiros.map(p => `
              <div style="border: 1px solid #ddd; padding: 10px; border-radius: 5px; margin-bottom: 10px;">
                  <p><strong>Nome:</strong> ${p.nome}</p>
                  <p><strong>CPF:</strong> ${formatCpf(p.cpf)}</p>
                  <p><strong>Cargo:</strong> ${p.cargo}</p>
                  <p><strong>Telefone:</strong> ${formatPhone(p.telefone)}</p>
              </div>
          `).join('')}
      </div>

      <div style="text-align: center; font-size: 0.8em; color: #777; margin-top: 30px;">
        <p>Este é um documento gerado automaticamente pelo sistema GETRA.</p>
      </div>
    </div>
  `;
};

export const generatePdf = async (data: Request): Promise<void> => {
  const htmlContent = generateHtml(data);
  
  const container = document.createElement('div');
  container.innerHTML = htmlContent;
  container.style.width = '210mm'; // A4 width
  container.style.position = 'absolute';
  container.style.left = '-9999px'; // Hide it off-screen
  document.body.appendChild(container);

  const canvas = await html2canvas(container, {
    scale: 2, // Higher scale for better quality
    useCORS: true
  });
  
  document.body.removeChild(container);

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const ratio = canvasWidth / canvasHeight;
  const imgWidth = pdfWidth;
  const imgHeight = imgWidth / ratio;

  let heightLeft = imgHeight;
  let position = 0;
  
  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
  heightLeft -= pdfHeight;

  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight;
  }
  
  pdf.save(`Solicitacao_${data.protocolo.replace('/', '-')}.pdf`);
};

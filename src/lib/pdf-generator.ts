import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { Request } from './data';
import { formatCpf, formatPhone } from './utils';
import type { Address } from './schemas';

const formatAddress = (address: Address) => {
    if (!address?.logradouro) return "Endereço não preenchido";
    let fullAddress = `${address.logradouro}, ${address.numero}`;
    if (address.complemento) fullAddress += ` - ${address.complemento}`;
    fullAddress += `<br/>${address.bairro}, ${address.cidade} - ${address.uf}, ${address.cep}`;
    return fullAddress;
}

const generateHtml = (data: Request): string => {
  return `
    <div style="font-family: Arial, sans-serif; margin: 20px; color: #333; font-size: 12px;">
      <h1 style="text-align: center; color: #003366; border-bottom: 2px solid #003366; padding-bottom: 10px; font-size: 1.5em;">
        Comprovante de Solicitação de Transporte
      </h1>
      <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
          <h2 style="color: #003366; font-size: 1.1em;">Protocolo: ${data.protocolo}</h2>
          <p><strong>Data da Solicitação:</strong> ${new Date(data.dataHoraSolicitacao).toLocaleString('pt-BR')}</p>
      </div>

      <div style="background-color: #f2f2f2; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="color: #0056b3; border-bottom: 1px solid #ccc; padding-bottom: 5px; font-size: 1.1em;">Informações do Solicitante</h3>
        <p><strong>Nome:</strong> ${data.nomeSolicitante}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Contato:</strong> ${formatPhone(data.whatsapp)}</p>
        <p><strong>Setor:</strong> ${data.setor}</p>
      </div>

      <div style="background-color: #f2f2f2; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="color: #0056b3; border-bottom: 1px solid #ccc; padding-bottom: 5px; font-size: 1.1em;">Detalhes da Viagem</h3>
        <p><strong>Origem:</strong> ${formatAddress(data.origem)}</p>
        <p><strong>Destino:</strong> ${formatAddress(data.destino)}</p>
        <p><strong>Saída:</strong> ${new Date(data.dataInicial + 'T00:00:00').toLocaleDateString('pt-BR')} às ${data.horaInicial}</p>
        <p><strong>Retorno:</strong> ${new Date(data.dataRetorno + 'T00:00:00').toLocaleDateString('pt-BR')} às ${data.horaRetorno}</p>
        <p><strong>Tipo de Viagem:</strong> ${data.tipoViagem}</p>
        <p><strong>Paradas no Trajeto:</strong> ${data.numParadas === "0" ? "Não" : `${data.numParadas} parada(s)`}</p>
        ${data.justificativa ? `<p><strong>Justificativa:</strong> ${data.justificativa}</p>` : ''}
      </div>
      
      ${data.paradas && data.paradas.length > 0 ? `
      <div style="background-color: #f2f2f2; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
          <h3 style="color: #0056b3; border-bottom: 1px solid #ccc; padding-bottom: 5px; font-size: 1.1em;">Roteiro de Paradas</h3>
          ${data.paradas.map((parada, index) => `
              <div style="border: 1px solid #ddd; padding: 10px; border-radius: 5px; margin-bottom: 10px;">
                  <p><strong>Parada ${index + 1}:</strong> ${formatAddress(parada)}</p>
              </div>
          `).join('')}
          ${data.infoComplementares ? `<p><strong>Informações de Parada:</strong> ${data.infoComplementares}</p>` : ''}
      </div>
      ` : ''}


      <div style="background-color: #f2f2f2; padding: 15px; border-radius: 8px; margin-bottom: 20px; page-break-inside: avoid;">
          <h3 style="color: #0056b3; border-bottom: 1px solid #ccc; padding-bottom: 5px; font-size: 1.1em;">Passageiros</h3>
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
  let imgWidth = pdfWidth - 20; // with margin
  let imgHeight = imgWidth / ratio;
  
  let heightLeft = imgHeight;
  let position = 10;
  
  pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
  heightLeft -= (pdfHeight - 20);

  while (heightLeft > 0) {
    position = heightLeft - imgHeight + 10;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
    heightLeft -= (pdfHeight - 20);
  }
  
  pdf.save(`Solicitacao_${data.protocolo.replace('/', '-')}.pdf`);
};

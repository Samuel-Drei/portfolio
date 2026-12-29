// Dados gerais. Edite aqui: o resto do site lê daqui.
export const WHATSAPP = '5566984245364'; // DDI + DDD + número
export const PHONE_LABEL = '(66) 98424-5364';
export const PHONE_TEL = '+5566984245364';
export const EMAIL = 'samuelandreit.teixeira@gmail.com';
export const LINKEDIN = 'https://www.linkedin.com/in/samuel-andrei';
export const GITHUB = 'https://github.com/Samuel-Drei';
// TODO: adicionar o Instagram quando o usuário informar
export const INSTAGRAM = '';

export const wa = (msg: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

// Mensagens pré-preenchidas (para saber de onde veio o contato)
export const MSG = {
  topo: 'Olá Samuel! Vi seu portfólio e quero conversar.',
  final: 'Olá Samuel! Vi seu portfólio e quero conversar sobre um projeto. Sou da empresa ___ .',
  google: 'Olá Samuel! Vi os resultados no Google e quero conversar.',
};
export const CURRICULO = '/assets/curriculo-samuel-andrei.pdf';

export const MENU = [
  { href: '/#por-dentro', label: 'Por dentro' },
  { href: '/#medicao', label: 'Como eu meço' },
  { href: '/projetos/', label: 'Todos os projetos' },
  { href: '/#percurso', label: 'Percurso' },
  { href: '/resultados-google/', label: 'Resultados no Google' },
  { href: '/#contato', label: 'Contato' },
];

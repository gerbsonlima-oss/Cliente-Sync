export const nomesMasculinos = [
  "João","Pedro","Lucas","Mateus","Gustavo","Rafael","Thiago","Bruno","Felipe","Eduardo",
  "Daniel","Marcos","Gabriel","Henrique","Diego","Rodrigo","André","Carlos","Paulo","Vinícius",
  "Luiz","Renato","Leandro","Alexandre","Ricardo","Fábio","Sérgio","Marcelo","Fernando","Davi",
  "Victor","Caio","Alan","Leonardo","Guilherme","Arthur","Murilo","Luan","Samuel","Nathan",
  "Igor","Patrick","William","Kevin","Hugo","Enzo","Nicolas","Kauã","Ian","Cauã"
];

export const nomesFemininos = [
  "Maria","Ana","Juliana","Fernanda","Camila","Larissa","Beatriz","Mariana","Amanda","Letícia",
  "Gabriela","Priscila","Patrícia","Renata","Vanessa","Carolina","Aline","Sabrina","Daniela","Bruna",
  "Alessandra","Natália","Mônica","Cristina","Luciana","Tatiana","Jéssica","Raquel","Simone","Kelly",
  "Débora","Érica","Adriana","Luciane","Claudia","Regina","Vera","Sueli","Fátima","Aparecida",
  "Isabela","Giovanna","Valentina","Alice","Sofia","Lívia","Clara","Laura","Vitória","Melissa"
];

export const sobrenomes = [
  "Silva","Santos","Oliveira","Souza","Rodrigues","Ferreira","Alves","Pereira","Lima","Gomes",
  "Costa","Ribeiro","Martins","Carvalho","Almeida","Lopes","Sousa","Fernandes","Vieira","Barbosa",
  "Rocha","Dias","Nascimento","Andrade","Moreira","Nunes","Marques","Machado","Mendes","Freitas",
  "Cavalcanti","Monteiro","Moura","Ramos","Farias","Correia","Teixeira","Cardoso","Campos","Borges",
  "Cruz","Cunha","Pinto","Neves","Melo","Fonseca","Duarte","Pires","Azevedo","Tavares",
  "Castro","Araújo","Peixoto","Bastos","Guimarães","Leite","Abreu","Coelho","Brito","Luz"
];

export const estados = [
  { uf: "SP", nome: "São Paulo", cidades: ["São Paulo","Campinas","Santos","São Bernardo do Campo","Guarulhos","Ribeirão Preto","Sorocaba","Osasco","Mogi das Cruzes","Bauru"] },
  { uf: "RJ", nome: "Rio de Janeiro", cidades: ["Rio de Janeiro","Niterói","Nova Iguaçu","Duque de Caxias","São Gonçalo","Campos dos Goytacazes","Petrópolis","Volta Redonda","Angra dos Reis","Macaé"] },
  { uf: "MG", nome: "Minas Gerais", cidades: ["Belo Horizonte","Uberlândia","Contagem","Juiz de Fora","Montes Claros","Betim","Governador Valadares","Ipatinga","Divinópolis","Uberaba"] },
  { uf: "RS", nome: "Rio Grande do Sul", cidades: ["Porto Alegre","Caxias do Sul","Pelotas","Canoas","Santa Maria","Gravataí","Viamão","Novo Hamburgo","São Leopoldo","Passo Fundo"] },
  { uf: "PR", nome: "Paraná", cidades: ["Curitiba","Londrina","Maringá","Ponta Grossa","Cascavel","São José dos Pinhais","Foz do Iguaçu","Colombo","Guarapuava","Paranaguá"] },
  { uf: "BA", nome: "Bahia", cidades: ["Salvador","Feira de Santana","Vitória da Conquista","Camaçari","Itabuna","Juazeiro","Lauro de Freitas","Ilhéus","Jequié","Teixeira de Freitas"] },
  { uf: "SC", nome: "Santa Catarina", cidades: ["Florianópolis","Joinville","Blumenau","São José","Criciúma","Chapecó","Itajaí","Jaraguá do Sul","Lages","Palhoça"] },
  { uf: "PE", nome: "Pernambuco", cidades: ["Recife","Caruaru","Olinda","Petrolina","Paulista","Garanhuns","Vitória de Santo Antão","Abreu e Lima","Cabo de Santo Agostinho","Santa Cruz do Capibaribe"] },
  { uf: "CE", nome: "Ceará", cidades: ["Fortaleza","Caucaia","Juazeiro do Norte","Maracanaú","Sobral","Crato","Itapipoca","Maranguape","Iguatu","Quixadá"] },
  { uf: "GO", nome: "Goiás", cidades: ["Goiânia","Aparecida de Goiânia","Anápolis","Rio Verde","Luziânia","Águas Lindas de Goiás","Valparaíso de Goiás","Trindade","Formosa","Novo Gama"] },
  { uf: "ES", nome: "Espírito Santo", cidades: ["Vitória","Serra","Vila Velha","Cariacica","Linhares","São Mateus","Cachoeiro de Itapemirim","Aracruz","Guarapari","Colatina"] },
  { uf: "AM", nome: "Amazonas", cidades: ["Manaus","Parintins","Itacoatiara","Manacapuru","Coari","Tefé","Tabatinga","Maués","Iranduba","Humaitá"] },
  { uf: "MT", nome: "Mato Grosso", cidades: ["Cuiabá","Várzea Grande","Rondonópolis","Sinop","Tangará da Serra","Cáceres","Sorriso","Lucas do Rio Verde","Primavera do Leste","Barra do Garças"] },
  { uf: "PA", nome: "Pará", cidades: ["Belém","Ananindeua","Santarém","Marabá","Parauapebas","Castanhal","Abaetetuba","Cametá","Marituba","Paragominas"] },
];

export const planos = ["Básico","Essencial","Premium","Black","Empresarial"];

export const planosEngajji = ["starter","growth","professional","enterprise"];

export const dominiosEmail = [
  "gmail.com","hotmail.com","yahoo.com.br","outlook.com","icloud.com",
  "live.com","uol.com.br","bol.com.br","terra.com.br","ig.com.br"
];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function formatCPF(n: number): string {
  const s = String(n).padStart(9, "0");
  const d1 = calcDigit(s, 10);
  const d2 = calcDigit(s + d1, 11);
  return `${s.slice(0,3)}.${s.slice(3,6)}.${s.slice(6,9)}-${d1}${d2}`;
}

function calcDigit(partial: string, factor: number): number {
  let sum = 0;
  for (let i = 0; i < partial.length; i++) {
    sum += parseInt(partial[i]) * (factor - i);
  }
  const rem = sum % 11;
  return rem < 2 ? 0 : 11 - rem;
}

function randomCPF(): string {
  const n = randomInt(100000000, 999999999);
  return formatCPF(n);
}

function randomPhone(): string {
  const ddd = randomPick(["11","12","13","21","22","24","27","28","31","32","33","35","37","38","41","42","43","44","45","46","47","48","49","51","53","54","55","61","62","63","64","65","66","67","68","69","71","73","74","75","77","79","81","82","83","84","85","86","87","88","89","91","92","93","94","95","96","97","98","99"]);
  const num = `9${randomInt(1000, 9999)}-${randomInt(1000, 9999)}`;
  return `(${ddd}) ${num}`;
}

function randomCEP(uf: string): string {
  const ranges: Record<string, [number, number]> = {
    SP: [1000000, 19999999], RJ: [20000000, 28999999], MG: [30000000, 39999999],
    ES: [29000000, 29999999], BA: [40000000, 48999999], SE: [49000000, 49999999],
    PE: [50000000, 56999999], AL: [57000000, 57999999], PB: [58000000, 58999999],
    RN: [59000000, 59999999], CE: [60000000, 63999999], PI: [64000000, 64999999],
    MA: [65000000, 65999999], PA: [66000000, 68999999], AM: [69000000, 69999999],
    RR: [69300000, 69399999], AP: [68900000, 68999999], TO: [77000000, 77999999],
    DF: [70000000, 73999999], GO: [74000000, 76999999], MS: [79000000, 79999999],
    MT: [78000000, 78999999], RO: [76800000, 76999999], AC: [69900000, 69999999],
    RS: [90000000, 99999999], SC: [88000000, 89999999], PR: [80000000, 87999999],
  };
  const range = ranges[uf] || [10000000, 99999999];
  const n = randomInt(range[0], range[1]);
  return `${String(n).slice(0,5)}-${String(n).slice(5)}`;
}

function randomDataNascimento(): string {
  const ano = randomInt(1960, 2005);
  const mes = randomInt(1, 12);
  const dia = randomInt(1, 28);
  return `${String(dia).padStart(2,"0")}/${String(mes).padStart(2,"0")}/${ano}`;
}

function randomRenda(): string {
  const faixas = [
    "R$ 1.320,00","R$ 1.800,00","R$ 2.200,00","R$ 2.800,00","R$ 3.500,00",
    "R$ 4.200,00","R$ 5.000,00","R$ 6.500,00","R$ 8.000,00","R$ 10.000,00",
    "R$ 12.000,00","R$ 15.000,00","R$ 20.000,00"
  ];
  return randomPick(faixas);
}

function randomEndereco(cidade: string): string {
  const ruas = [
    "Rua das Flores","Avenida Brasil","Rua São João","Av. Paulista","Rua 15 de Novembro",
    "Rua da Paz","Av. Getúlio Vargas","Rua Sete de Setembro","Av. Rio Branco","Rua dos Andradas",
    "Rua Tiradentes","Av. Independência","Rua Marechal Deodoro","Av. do Contorno","Rua Conselheiro",
    "Av. Atlântica","Rua Barão do Rio Branco","Av. Francisco Glicério","Rua Oscar Freire","Av. Europa"
  ];
  return `${randomPick(ruas)}, ${randomInt(1, 9999)}, ${cidade}`;
}

export interface ClienteGerado {
  nome: string;
  cpf: string;
  email: string;
  telefone: string;
  cidade: string;
  estado: string;
  cep: string;
  endereco: string;
  dataNascimento: string;
  genero: string;
  rendaMensal: string;
  statusConta: string;
  plano: string;
}

const cpfsUsados = new Set<string>();
const emailsUsados = new Set<string>();

export function gerarCliente(): ClienteGerado {
  const genero = Math.random() > 0.5 ? "M" : "F";
  const primeiroNome = genero === "M" ? randomPick(nomesMasculinos) : randomPick(nomesFemininos);
  const sobrenome1 = randomPick(sobrenomes);
  const sobrenome2 = randomPick(sobrenomes);
  const nome = `${primeiroNome} ${sobrenome1} ${sobrenome2}`;

  let cpf = randomCPF();
  while (cpfsUsados.has(cpf)) cpf = randomCPF();
  cpfsUsados.add(cpf);

  const emailBase = `${primeiroNome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}.${sobrenome1.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}${randomInt(1, 9999)}`;
  let email = `${emailBase}@${randomPick(dominiosEmail)}`;
  while (emailsUsados.has(email)) {
    email = `${emailBase}${randomInt(1,99)}@${randomPick(dominiosEmail)}`;
  }
  emailsUsados.add(email);

  const estadoData = randomPick(estados);
  const cidade = randomPick(estadoData.cidades);

  return {
    nome,
    cpf,
    email,
    telefone: randomPhone(),
    cidade,
    estado: estadoData.uf,
    cep: randomCEP(estadoData.uf),
    endereco: randomEndereco(cidade),
    dataNascimento: randomDataNascimento(),
    genero,
    rendaMensal: randomRenda(),
    statusConta: "ativo",
    plano: randomPick(planos),
  };
}

export function gerarClienteEngajji(tbCliente: { id: number; nome: string; cpf: string; email: string; telefone: string; cidade: string; estado: string; plano: string }) {
  return {
    temosBolsaId: tbCliente.id,
    nome: tbCliente.nome,
    cpf: tbCliente.cpf,
    email: tbCliente.email,
    telefone: tbCliente.telefone,
    cidade: tbCliente.cidade,
    estado: tbCliente.estado,
    plano: tbCliente.plano,
    planoEngajji: randomPick(planosEngajji),
    statusConta: "ativo",
  };
}

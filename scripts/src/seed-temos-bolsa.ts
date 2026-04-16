import { db, temosBolsaClientesTable } from "@workspace/db";
import { count } from "drizzle-orm";

const nomesMasculinos = [
  "João","Pedro","Lucas","Mateus","Gustavo","Rafael","Thiago","Bruno","Felipe","Eduardo",
  "Daniel","Marcos","Gabriel","Henrique","Diego","Rodrigo","André","Carlos","Paulo","Vinícius",
  "Luiz","Renato","Leandro","Alexandre","Ricardo","Fábio","Sérgio","Marcelo","Fernando","Davi",
  "Victor","Caio","Alan","Leonardo","Guilherme","Arthur","Murilo","Luan","Samuel","Nathan",
  "Igor","Patrick","William","Kevin","Hugo","Enzo","Nicolas","Kauã","Ian","Cauã"
];

const nomesFemininos = [
  "Maria","Ana","Juliana","Fernanda","Camila","Larissa","Beatriz","Mariana","Amanda","Letícia",
  "Gabriela","Priscila","Patrícia","Renata","Vanessa","Carolina","Aline","Sabrina","Daniela","Bruna",
  "Alessandra","Natália","Mônica","Cristina","Luciana","Tatiana","Jéssica","Raquel","Simone","Kelly",
  "Débora","Érica","Adriana","Luciane","Claudia","Regina","Vera","Sueli","Fátima","Aparecida",
  "Isabela","Giovanna","Valentina","Alice","Sofia","Lívia","Clara","Laura","Vitória","Melissa"
];

const sobrenomes = [
  "Silva","Santos","Oliveira","Souza","Rodrigues","Ferreira","Alves","Pereira","Lima","Gomes",
  "Costa","Ribeiro","Martins","Carvalho","Almeida","Lopes","Sousa","Fernandes","Vieira","Barbosa",
  "Rocha","Dias","Nascimento","Andrade","Moreira","Nunes","Marques","Machado","Mendes","Freitas",
  "Cavalcanti","Monteiro","Moura","Ramos","Farias","Correia","Teixeira","Cardoso","Campos","Borges",
  "Cruz","Cunha","Pinto","Neves","Melo","Fonseca","Duarte","Pires","Azevedo","Tavares",
  "Castro","Araújo","Peixoto","Bastos","Guimarães","Leite","Abreu","Coelho","Brito","Luz"
];

const estados = [
  { uf: "SP", cidades: ["São Paulo","Campinas","Santos","São Bernardo do Campo","Guarulhos","Ribeirão Preto","Sorocaba","Osasco","Mogi das Cruzes","Bauru"] },
  { uf: "RJ", cidades: ["Rio de Janeiro","Niterói","Nova Iguaçu","Duque de Caxias","São Gonçalo","Campos dos Goytacazes","Petrópolis","Volta Redonda","Angra dos Reis","Macaé"] },
  { uf: "MG", cidades: ["Belo Horizonte","Uberlândia","Contagem","Juiz de Fora","Montes Claros","Betim","Governador Valadares","Ipatinga","Divinópolis","Uberaba"] },
  { uf: "RS", cidades: ["Porto Alegre","Caxias do Sul","Pelotas","Canoas","Santa Maria","Gravataí","Viamão","Novo Hamburgo","São Leopoldo","Passo Fundo"] },
  { uf: "PR", cidades: ["Curitiba","Londrina","Maringá","Ponta Grossa","Cascavel","São José dos Pinhais","Foz do Iguaçu","Colombo","Guarapuava","Paranaguá"] },
  { uf: "BA", cidades: ["Salvador","Feira de Santana","Vitória da Conquista","Camaçari","Itabuna","Juazeiro","Lauro de Freitas","Ilhéus","Jequié","Teixeira de Freitas"] },
  { uf: "SC", cidades: ["Florianópolis","Joinville","Blumenau","São José","Criciúma","Chapecó","Itajaí","Jaraguá do Sul","Lages","Palhoça"] },
  { uf: "PE", cidades: ["Recife","Caruaru","Olinda","Petrolina","Paulista","Garanhuns","Vitória de Santo Antão","Abreu e Lima","Cabo de Santo Agostinho","Santa Cruz do Capibaribe"] },
  { uf: "CE", cidades: ["Fortaleza","Caucaia","Juazeiro do Norte","Maracanaú","Sobral","Crato","Itapipoca","Maranguape","Iguatu","Quixadá"] },
  { uf: "GO", cidades: ["Goiânia","Aparecida de Goiânia","Anápolis","Rio Verde","Luziânia","Águas Lindas de Goiás","Valparaíso de Goiás","Trindade","Formosa","Novo Gama"] },
];

const planos = ["Básico","Essencial","Premium","Black","Empresarial"];
const dominiosEmail = ["gmail.com","hotmail.com","yahoo.com.br","outlook.com","icloud.com","live.com","uol.com.br","bol.com.br","terra.com.br","ig.com.br"];

function ri(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function rp<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

const cpfsUsados = new Set<string>();
const emailsUsados = new Set<string>();

function calcDigit(partial: string, factor: number): number {
  let sum = 0;
  for (let i = 0; i < partial.length; i++) sum += parseInt(partial[i]) * (factor - i);
  const rem = sum % 11;
  return rem < 2 ? 0 : 11 - rem;
}

function randomCPF(): string {
  let cpf = "";
  do {
    const n = ri(100000000, 999999999);
    const s = String(n).padStart(9, "0");
    const d1 = calcDigit(s, 10);
    const d2 = calcDigit(s + d1, 11);
    cpf = `${s.slice(0,3)}.${s.slice(3,6)}.${s.slice(6,9)}-${d1}${d2}`;
  } while (cpfsUsados.has(cpf));
  cpfsUsados.add(cpf);
  return cpf;
}

function randomEmail(primeiro: string, sobrenome: string): string {
  const base = `${primeiro.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}.${sobrenome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}`;
  let email = `${base}${ri(1,9999)}@${rp(dominiosEmail)}`;
  while (emailsUsados.has(email)) email = `${base}${ri(1,99999)}@${rp(dominiosEmail)}`;
  emailsUsados.add(email);
  return email;
}

function randomPhone(): string {
  const ddds = ["11","12","13","21","22","24","27","28","31","32","33","35","37","38","41","42","43","44","45","46","47","48","49","51","53","54","55","61","62","63","64","65","66","67","68","69","71","73","74","75","77","79","81","82","83","84","85","86","87","88","89","91","92","93","94","95","96","97","98","99"];
  return `(${rp(ddds)}) 9${ri(1000,9999)}-${ri(1000,9999)}`;
}

function randomCEP(uf: string): string {
  const ranges: Record<string,[number,number]> = {
    SP:[1000000,19999999],RJ:[20000000,28999999],MG:[30000000,39999999],
    RS:[90000000,99999999],PR:[80000000,87999999],BA:[40000000,48999999],
    SC:[88000000,89999999],PE:[50000000,56999999],CE:[60000000,63999999],GO:[74000000,76999999],
  };
  const range = ranges[uf] ?? [10000000,99999999];
  const n = ri(range[0], range[1]);
  return `${String(n).slice(0,5)}-${String(n).slice(5)}`;
}

function randomDataNasc(): string {
  const ano = ri(1960,2005), mes = ri(1,12), dia = ri(1,28);
  return `${String(dia).padStart(2,"0")}/${String(mes).padStart(2,"0")}/${ano}`;
}

function randomRenda(): string {
  return rp(["R$ 1.320,00","R$ 1.800,00","R$ 2.200,00","R$ 2.800,00","R$ 3.500,00","R$ 4.200,00","R$ 5.000,00","R$ 6.500,00","R$ 8.000,00","R$ 10.000,00","R$ 15.000,00","R$ 20.000,00"]);
}

function randomEndereco(cidade: string): string {
  const ruas = ["Rua das Flores","Avenida Brasil","Rua São João","Av. Paulista","Rua 15 de Novembro","Rua da Paz","Av. Getúlio Vargas","Rua Sete de Setembro","Av. Rio Branco","Rua dos Andradas","Rua Tiradentes","Av. Independência","Rua Marechal Deodoro","Av. do Contorno","Av. Atlântica","Rua Barão do Rio Branco","Rua Oscar Freire","Av. Europa"];
  return `${rp(ruas)}, ${ri(1,9999)}, ${cidade}`;
}

function gerarCliente() {
  const genero = Math.random() > 0.5 ? "M" : "F";
  const primeiro = genero === "M" ? rp(nomesMasculinos) : rp(nomesFemininos);
  const sobrenome1 = rp(sobrenomes);
  const sobrenome2 = rp(sobrenomes);
  const estadoData = rp(estados);
  const cidade = rp(estadoData.cidades);
  return {
    nome: `${primeiro} ${sobrenome1} ${sobrenome2}`,
    cpf: randomCPF(),
    email: randomEmail(primeiro, sobrenome1),
    telefone: randomPhone(),
    cidade,
    estado: estadoData.uf,
    cep: randomCEP(estadoData.uf),
    endereco: randomEndereco(cidade),
    dataNascimento: randomDataNasc(),
    genero,
    rendaMensal: randomRenda(),
    statusConta: "ativo",
    plano: rp(planos),
  };
}

async function main() {
  const [existing] = await db.select({ count: count() }).from(temosBolsaClientesTable);
  const jaExistem = existing.count;

  if (jaExistem >= 5000) {
    console.log(`Já existem ${jaExistem} clientes. Seed pulado.`);
    process.exit(0);
  }

  const faltam = 5000 - jaExistem;
  console.log(`Inserindo ${faltam} clientes do Temos Bolsa...`);

  const BATCH = 200;
  let inseridos = 0;

  for (let i = 0; i < faltam; i += BATCH) {
    const lote = [];
    for (let j = 0; j < Math.min(BATCH, faltam - i); j++) {
      lote.push(gerarCliente());
    }
    await db.insert(temosBolsaClientesTable).values(lote).onConflictDoNothing();
    inseridos += lote.length;
    console.log(`  ${inseridos}/${faltam} inseridos...`);
  }

  console.log(`Seed concluído! Total: ${5000} clientes.`);
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });

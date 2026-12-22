// Publica o pacote do diretório atual só se a versão do package.json ainda não existe no registro.
// O `nx release` republica todos os pacotes a cada execução (inclusive os que não mudaram), e o
// GitHub Packages responde 409 para versões repetidas, o que derrubava o Release inteiro.
// Só "versão já publicada" é pulada: qualquer outro erro (autenticação, rede, 5xx) falha o passo.
// Nunca sobrescreve nem apaga versões.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const REGISTRY = process.env.LUCK_REGISTRY ?? "https://npm.pkg.github.com";
const DRY = process.env.LUCK_PUBLISH_DRY === "1" || process.argv.includes("--dry-run");
const { name, version } = JSON.parse(readFileSync("package.json", "utf8"));
const token = process.env.NODE_AUTH_TOKEN;

const host = new URL(REGISTRY);
const auth = token ? [`--//${host.host}/:_authToken=${token}`] : [];

const view = spawnSync("npm", ["view", `${name}@${version}`, "version", `--registry=${REGISTRY}`, ...auth], {
  encoding: "utf8",
});
const out = (view.stdout ?? "").trim();
const err = `${view.stderr ?? ""}`;

if (view.status === 0 && out.split("\n").includes(version)) {
  console.log(`⏭️  ${name}@${version} já está publicado; pulando.`);
  process.exit(0);
}
if (view.status !== 0 && !/E404|404 Not Found/.test(err)) {
  console.error(
    `❌ Não consegui consultar ${name}@${version} no registro (não é 404):\n${err.replace(token ?? "\u0000", "***")}`,
  );
  process.exit(1);
}

if (DRY) {
  console.log(`🧪 [dry-run] publicaria ${name}@${version}`);
  process.exit(0);
}
console.log(`📦 Publicando ${name}@${version}...`);
const pub = spawnSync("pnpm", ["publish", "--no-git-checks"], { stdio: "inherit" });
if (pub.status !== 0) process.exit(pub.status ?? 1);
console.log(`✅ ${name}@${version} publicado.`);

// Roda sobre o build, pela entrada "node" do pacote, como um servidor Next faria.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LuckBadge, LuckEmptyState, LuckSkeleton } from "@welllucky/luck-react";
import { createElement as h } from "react";
import { renderToReadableStream } from "react-dom/server";

async function render(element) {
  const stream = await renderToReadableStream(element);
  await stream.allReady;
  return new Response(stream).text();
}

test("renderiza o Shadow DOM no servidor", async () => {
  const html = await render(h(LuckSkeleton, { width: "10rem" }));
  assert.match(html, /<luck-skeleton[^>]*><template shadowrootmode="open">/);
  assert.match(html, /--_w:10rem/);
});

test("mantém o conteúdo e os slots no Light DOM", async () => {
  const html = await render(
    h(
      "div",
      null,
      h(LuckBadge, null, "Novo"),
      h(LuckEmptyState, { heading: "Nada aqui" }, h("button", { slot: "action", type: "button" }, "Criar")),
    ),
  );
  assert.match(html, /<\/template>Novo<\/luck-badge>/);
  assert.match(html, /<h3[^>]*>[\s\S]*Nada aqui/);
  assert.match(html, /<button slot="action" type="button">Criar<\/button><\/luck-empty-state>/);
});

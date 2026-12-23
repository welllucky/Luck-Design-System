/**
 * Testes de usabilidade: comportam-se como uma pessoa usando o sistema.
 * Teclado real (Playwright), foco, alvos de toque, movimento reduzido, reflow e contraste nos dois temas.
 */
import { afterEach, expect, describe as grupo, it } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { activeHost, axeViolations, deepActive, describe, mount, part, settle, wait } from "./helpers";

afterEach(async () => {
  await commands.emulateReducedMotion(false);
  await page.viewport(1280, 800);
});

const FORM = `
  <form>
    <luck-input label="Nome" name="nome" required></luck-input>
    <luck-textarea label="Mensagem" name="mensagem"></luck-textarea>
    <luck-select label="Assunto" name="assunto" options='["Projeto","Mentoria"]' value="Projeto"></luck-select>
    <luck-checkbox label="Aceito ser contatado" name="aceite"></luck-checkbox>
    <luck-radio-group label="Formato" name="formato" value="remoto">
      <luck-radio value="remoto" label="Remoto"></luck-radio>
      <luck-radio value="hibrido" label="Híbrido"></luck-radio>
    </luck-radio-group>
    <luck-switch label="Receber novidades" name="novidades"></luck-switch>
    <luck-button type="submit">Enviar</luck-button>
  </form>
`;

const RAIL = `
  <luck-nav-rail label="Seções" active="#projetos" items='[
    {"label":"Início","href":"#inicio","icon":"sun"},
    {"label":"Projetos","href":"#projetos","icon":"palette"},
    {"label":"Contato","href":"#contato","icon":"mail"}
  ]'></luck-nav-rail>
`;

const SEGMENTED = `
  <luck-segmented label="Alcance" value="1" options='[{"value":"1","label":"1 salto"},{"value":"2","label":"2 saltos"}]'></luck-segmented>
  <luck-segmented label="Modo" value="g" options='[{"value":"g","label":"Grafo","href":"#g"},{"value":"l","label":"Lista","href":"#l"}]'></luck-segmented>
`;

const STAT = `<luck-stat heading="Projetos" icon="palette" value="24" unit="publicados" caption="3 em rascunho" href="#projetos"></luck-stat>`;

grupo("teclado", () => {
  it("Tab percorre o formulário na ordem visual, com uma parada por grupo de radio", async () => {
    await mount(FORM);
    const order: string[] = [];
    for (let i = 0; i < 7; i++) {
      await userEvent.tab();
      order.push(describe(activeHost()));
    }
    expect(order, order.join(" → ")).toEqual([
      "luck-input[Nome]",
      "luck-textarea[Mensagem]",
      "luck-select[Assunto]",
      "luck-checkbox[Aceito ser contatado]",
      "luck-radio[Remoto]",
      "luck-switch[Receber novidades]",
      "luck-button[Enviar]",
    ]);
  });

  it("Espaço marca checkbox e switch; setas trocam o radio", async () => {
    const root = await mount(FORM);
    const checkbox = root.querySelector<HTMLLuckCheckboxElement>("luck-checkbox")!;
    const group = root.querySelector<HTMLLuckRadioGroupElement>("luck-radio-group")!;
    const sw = root.querySelector<HTMLLuckSwitchElement>("luck-switch")!;

    await checkbox.setFocus();
    await userEvent.keyboard(" ");
    await expect.poll(() => checkbox.checked).toBe(true);

    await root.querySelector<HTMLLuckRadioElement>("luck-radio")!.setFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect.poll(() => group.value).toBe("hibrido");
    expect(describe(activeHost())).toBe("luck-radio[Híbrido]");

    await sw.setFocus();
    await userEvent.keyboard(" ");
    await expect.poll(() => sw.checked).toBe(true);
  });

  it("Enter no botão submit envia o formulário", async () => {
    const root = await mount(FORM);
    const form = root.querySelector("form")!;
    let submitted: FormData | undefined;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitted = new FormData(form);
    });
    await userEvent.type(part(root.querySelector("luck-input")!, "input"), "Wellington");
    await root.querySelector<HTMLLuckButtonElement>("luck-button")!.setFocus();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => submitted?.get("nome")).toBe("Wellington");
    expect(submitted?.get("assunto")).toBe("Projeto");
    expect(submitted?.get("formato")).toBe("remoto");
  });

  it("abas: Tab entra na aba ativa, setas navegam e Tab seguinte vai para o painel", async () => {
    const root = await mount(`
      <luck-tabs>
        <luck-tab value="a" label="Todos"><p>A</p></luck-tab>
        <luck-tab value="b" label="Produto"><p>B</p></luck-tab>
        <luck-tab value="c" label="Design"><p>C</p></luck-tab>
      </luck-tabs>`);
    const tabs = root.querySelector<HTMLLuckTabsElement>("luck-tabs")!;
    await userEvent.tab();
    expect(deepActive()?.textContent).toBe("Todos");
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(() => tabs.value).toBe("b");
    expect(deepActive()?.textContent).toBe("Produto");
    await userEvent.keyboard("{End}");
    await expect.poll(() => tabs.value).toBe("c");
    await userEvent.tab();
    expect(activeHost()).toBe(root.querySelector('luck-tab[value="c"]'));
  });
  it("segmentado: Tab entra na opção ligada, setas escolhem; em links, Tab passa por cada um", async () => {
    const root = await mount(SEGMENTED);
    const segmented = root.querySelector<HTMLLuckSegmentedElement>("luck-segmented")!;
    await userEvent.tab();
    expect(deepActive()?.textContent).toBe("1 salto");
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(() => segmented.value).toBe("2");
    expect(deepActive()?.textContent).toBe("2 saltos");
    await userEvent.tab();
    expect(deepActive()?.textContent).toBe("Grafo");
    await userEvent.tab();
    expect(deepActive()?.textContent).toBe("Lista");
  });

  it("estado vazio: só a ação entra no Tab; skeleton e número animado ficam fora do fluxo", async () => {
    const root = await mount(`
      <luck-skeleton width="120px"></luck-skeleton>
      <luck-animated-number value="10" duration="0"></luck-animated-number>
      <luck-empty-state heading="Nada por aqui"><luck-button slot="action" size="sm">Criar</luck-button></luck-empty-state>`);
    await userEvent.tab();
    expect(activeHost()).toBe(root.querySelector("luck-button"));
    await userEvent.tab();
    expect(activeHost()).not.toBe(root.querySelector("luck-skeleton"));
    expect(activeHost()).not.toBe(root.querySelector("luck-animated-number"));
  });
  it("menu: Enter abre, setas navegam em círculo, Esc fecha e devolve o foco ao gatilho", async () => {
    const root = await mount(`
      <luck-menu label="Ações">
        <luck-button slot="trigger">Conta</luck-button>
        <luck-menu-item value="a">Perfil</luck-menu-item>
        <luck-menu-item value="b" disabled>Bloqueado</luck-menu-item>
        <luck-menu-item value="c">Sair</luck-menu-item>
      </luck-menu>`);
    const menu = root.querySelector<HTMLLuckMenuElement>("luck-menu")!;
    const trigger = root.querySelector("luck-button")!;
    await userEvent.tab();
    expect(activeHost()).toBe(trigger);
    await userEvent.keyboard("{ArrowDown}");
    await expect.poll(() => menu.open).toBe(true);
    await expect.poll(() => activeHost()).toBe(root.querySelector('luck-menu-item[value="a"]'));
    await userEvent.keyboard("{ArrowDown}");
    expect(activeHost()).toBe(root.querySelector('luck-menu-item[value="c"]')); // pula o desabilitado
    await userEvent.keyboard("{ArrowDown}");
    expect(activeHost()).toBe(root.querySelector('luck-menu-item[value="a"]'));
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => menu.open).toBe(false);
    expect(activeHost()).toBe(trigger);
  });
  it("gaveta: foco entra, fica preso e Esc fecha devolvendo o foco", async () => {
    const root = await mount(`
      <luck-button id="g">Abrir</luck-button>
      <luck-dialog heading="Filtros" placement="bottom"><luck-input label="Nome"></luck-input></luck-dialog>`);
    const dialog = root.querySelector<HTMLLuckDialogElement>("luck-dialog")!;
    root.querySelector("#g")!.addEventListener("click", () => dialog.show());
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => part<HTMLDialogElement>(dialog, "dialog").open).toBe(true);
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => dialog.open).toBe(false);
    await expect.poll(() => activeHost()).toBe(root.querySelector("#g"));
  });
  it("segmentado em links: Tab pula a opção desligada", async () => {
    await mount(`
      <luck-segmented label="Modo" options='[{"value":"a","label":"A","href":"#a"},{"value":"b","label":"B","href":"#b","disabled":true},{"value":"c","label":"C","href":"#c"}]'></luck-segmented>`);
    await userEvent.tab();
    expect(deepActive()?.textContent).toBe("A");
    await userEvent.tab();
    expect(deepActive()?.textContent).toBe("C");
  });

  it("select compacto, menu para cima e gaveta esquerda: teclado, foco, alvo e axe", async () => {
    for (const theme of ["dark", "light"] as const) {
      const root = await mount(
        `
        <label for="u-tipo">Tipo</label>
        <luck-select id="u-tipo" options='["Entrada","Saída"]' value="Saída"></luck-select>
        <luck-menu label="Conta" side="top">
          <luck-button slot="trigger">Minha conta</luck-button>
          <luck-menu-item value="a">Perfil</luck-menu-item>
        </luck-menu>
        <luck-button id="esq">Menu</luck-button>
        <luck-dialog heading="Navegação" placement="start"><a href="#a">Início</a></luck-dialog>`,
        theme,
      );
      await commands.emulateReducedMotion(true);
      const select = root.querySelector<HTMLLuckSelectElement>("luck-select")!;
      const dialog = root.querySelector<HTMLLuckDialogElement>("luck-dialog")!;
      root.querySelector("#esq")!.addEventListener("click", () => dialog.show());
      await userEvent.tab();
      expect(activeHost()).toBe(select);
      expect(getComputedStyle(part(select, "select")).outlineStyle).toBe("solid");
      expect(part(select, "select").getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
      await userEvent.tab();
      await userEvent.keyboard("{ArrowDown}");
      const menu = root.querySelector<HTMLLuckMenuElement>("luck-menu")!;
      await expect.poll(() => menu.open).toBe(true);
      expect(await axeViolations(root)).toEqual([]);
      await userEvent.keyboard("{Escape}");
      await userEvent.tab();
      await userEvent.keyboard("{Enter}");
      await expect.poll(() => part<HTMLDialogElement>(dialog, "dialog").open).toBe(true);
      await userEvent.keyboard("{Escape}");
      await expect.poll(() => dialog.open).toBe(false);
      await expect.poll(() => activeHost()).toBe(root.querySelector("#esq"));
    }
  });
  it("nav rail: Tab passa pelas seções na ordem e Enter emite luckNavigate", async () => {
    const root = await mount(`${RAIL}${STAT}`);
    const rail = root.querySelector<HTMLLuckNavRailElement>("luck-nav-rail")!;
    const stat = root.querySelector<HTMLLuckStatElement>("luck-stat")!;
    const navigated: string[] = [];
    rail.addEventListener("luckNavigate", (e) => {
      e.preventDefault();
      navigated.push((e as CustomEvent<{ value: string }>).detail.value);
    });
    stat.addEventListener("luckOpen", (e) => e.preventDefault());
    const order: string[] = [];
    for (let i = 0; i < 4; i++) {
      await userEvent.tab();
      order.push(deepActive()?.textContent?.trim().replace(/\s+/g, " ") ?? "(nada)");
    }
    expect(order, order.join(" → ")).toEqual(["Início", "Projetos", "Contato", "Projetos24 publicados3 em rascunho"]);
    await userEvent.tab({ shift: true });
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => navigated.at(-1)).toBe("#contato");
  });
});

grupo("foco", () => {
  it("todo controle mostra um indicador de foco visível ao navegar por teclado", async () => {
    await commands.emulateReducedMotion(true); // mede o anel de foco final, não o meio da transição
    await mount(FORM);
    const semIndicador: string[] = [];
    for (let i = 0; i < 7; i++) {
      await userEvent.tab();
      const el = deepActive() as HTMLElement;
      // O indicador pode estar no próprio controle ou na caixa visual irmã (checkbox/radio).
      const candidates = [el, el.nextElementSibling as HTMLElement | null].filter(Boolean) as HTMLElement[];
      const hasIndicator = () =>
        candidates.some((c) => {
          const s = getComputedStyle(c);
          const outline = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2;
          const ring = /\b0px 0px 0px 2px\b/.test(s.boxShadow);
          return outline || ring;
        });
      // O anel precisa aparecer logo após o foco (até 500 ms), mesmo com a máquina sob carga.
      let visible = false;
      for (let t = 0; t < 25 && !visible; t++) {
        visible = hasIndicator();
        if (!visible) await wait(20);
      }
      if (!visible) {
        const s = getComputedStyle(el);
        semIndicador.push(`${describe(activeHost())} (outline: ${s.outline}; box-shadow: ${s.boxShadow})`);
      }
    }
    expect(semIndicador, semIndicador.join("\n")).toEqual([]);
  });

  it("links do nav rail e do stat e opções do segmentado mostram anel de foco", async () => {
    await commands.emulateReducedMotion(true);
    await mount(`${RAIL}${STAT}${SEGMENTED}`);
    const semIndicador: string[] = [];
    for (let i = 0; i < 7; i++) {
      await userEvent.tab();
      const el = deepActive() as HTMLElement;
      const s = getComputedStyle(el);
      if (s.outlineStyle === "none" || parseFloat(s.outlineWidth) < 2) {
        semIndicador.push(`${describe(activeHost())} (outline: ${s.outline})`);
      }
    }
    expect(semIndicador, semIndicador.join("\n")).toEqual([]);
  });

  it("diálogo: foco entra ao abrir, fica preso dentro, Esc fecha e o foco volta ao gatilho", async () => {
    const root = await mount(`
      <luck-button id="abrir">Abrir</luck-button>
      <luck-dialog heading="Vamos conversar?">
        <luck-input label="E-mail"></luck-input>
        <luck-button slot="actions">Enviar</luck-button>
      </luck-dialog>`);
    const trigger = root.querySelector<HTMLLuckButtonElement>("#abrir")!;
    const dialog = root.querySelector<HTMLLuckDialogElement>("luck-dialog")!;
    trigger.addEventListener("click", () => dialog.show());

    await trigger.setFocus();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => part<HTMLDialogElement>(dialog, "dialog").open).toBe(true);
    // O foco vai para dentro do diálogo (conteúdo projetado ou controles do próprio painel).
    // No fim do ciclo o Chromium leva o foco à interface do navegador (activeElement = body): é o
    // comportamento nativo de <dialog> modal. O que não pode é cair em outro elemento da página.
    const inside = () => {
      const host = activeHost();
      return !host || host === document.body || host === dialog || dialog.contains(host);
    };
    expect(inside(), describe(activeHost())).toBe(true);

    // Com o modal aberto, Tab nunca sai do diálogo.
    for (let i = 0; i < 6; i++) {
      await userEvent.tab();
      expect(inside(), describe(activeHost())).toBe(true);
    }

    await userEvent.keyboard("{Escape}");
    await expect.poll(() => part<HTMLDialogElement>(dialog, "dialog").open).toBe(false);
    expect(activeHost()).toBe(trigger);
  });
});

grupo("alvos de toque", () => {
  it("controles interativos têm ao menos 24 × 24 px (WCAG 2.5.8)", async () => {
    await commands.emulateReducedMotion(true); // mede o tamanho final, sem escala de entrada
    const root = await mount(`
      ${FORM}
      <luck-icon-button icon="x" label="Fechar" size="sm"></luck-icon-button>
      <luck-button size="sm">Pequeno</luck-button>
      <luck-tabs><luck-tab value="a" label="A"></luck-tab><luck-tab value="b" label="B"></luck-tab></luck-tabs>
      <luck-toast heading="Mensagem enviada" duration="0"></luck-toast>
      <luck-skill-list items='[{"title":"Front-end"}]'></luck-skill-list>
      ${RAIL}
      ${STAT}
      ${SEGMENTED}
    `);
    await wait(20);
    const targets: [string, Element][] = [
      ...Array.from(root.querySelectorAll("luck-button, luck-icon-button")).map(
        (h) => [describe(h), part(h, "[part=control]")] as [string, Element],
      ),
      ...Array.from(root.querySelectorAll("luck-checkbox, luck-radio")).map(
        (h) => [describe(h), part(h, "label")] as [string, Element],
      ),
      ["luck-switch", part(root.querySelector("luck-switch")!, "[role=switch]")],
      ["luck-tabs", part(root.querySelector("luck-tabs")!, "[role=tab]")],
      ["luck-toast ×", part(root.querySelector("luck-toast")!, "button.close")],
      ["luck-skill-list", part(root.querySelector("luck-skill-list")!, "button.head")],
      ...Array.from(root.querySelector("luck-nav-rail")!.shadowRoot!.querySelectorAll("a.item")).map(
        (a) => [`luck-nav-rail[${a.textContent}]`, a] as [string, Element],
      ),
      ["luck-stat", part(root.querySelector("luck-stat")!, "a.card")],
      ...Array.from(root.querySelectorAll("luck-segmented")).flatMap((h) =>
        Array.from(h.shadowRoot!.querySelectorAll(".item")).map(
          (item) => [`luck-segmented[${item.textContent}]`, item] as [string, Element],
        ),
      ),
    ];
    const pequenos = targets
      .map(([name, el]) => [name, el.getBoundingClientRect()] as const)
      .filter(([, r]) => r.width < 24 || r.height < 24)
      .map(([name, r]) => `${name}: ${Math.round(r.width)}×${Math.round(r.height)}`);
    expect(pequenos, pequenos.join("; ")).toEqual([]);
  });
});

grupo("movimento", () => {
  it("prefers-reduced-motion desliga animações também dentro do Shadow DOM", async () => {
    await commands.emulateReducedMotion(true);
    const root = await mount(`<luck-button loading>Enviar</luck-button><luck-badge dot>Disponível</luck-badge>`);
    const spinner = part(root.querySelector("luck-button")!, ".spinner");
    const dot = part(root.querySelector("luck-badge")!, ".dot");
    expect(parseFloat(getComputedStyle(spinner).animationDuration)).toBeLessThanOrEqual(0.001);
    expect(parseFloat(getComputedStyle(dot, "::after").animationDuration)).toBeLessThanOrEqual(0.001);
    expect(
      parseFloat(getComputedStyle(part(root.querySelector("luck-button")!, "button")).transitionDuration),
    ).toBeLessThanOrEqual(0.001);
  });
});

grupo("layout", () => {
  it("em 320 px (zoom de 400 %) nada transborda na horizontal e a navbar vira menu", async () => {
    await page.viewport(320, 640);
    const root = await mount(`
      <luck-navbar links='[{"label":"Início","href":"#"},{"label":"Frentes","href":"#f"},{"label":"Sobre","href":"#s"}]'
        cta-label="Falar comigo"></luck-navbar>
      ${FORM}
      <luck-card index="01" heading="Frentes"><p>Do design à engenharia.</p></luck-card>`);
    await settle(root);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);

    const nav = root.querySelector("luck-navbar")!;
    const menu = part(nav, "luck-icon-button.menu");
    expect(getComputedStyle(menu).display).not.toBe("none");
    expect(getComputedStyle(part(nav, ".links")).display).toBe("none");
    await userEvent.click(part(menu, "button"));
    await expect.poll(() => getComputedStyle(part(nav, ".links")).display).toBe("flex");
    expect(part(menu, "button").getAttribute("aria-expanded")).toBe("true");
  });

  it("até 700 px o nav rail vira barra horizontal sem transbordar; stat, meter e mensagem refluem", async () => {
    await page.viewport(320, 640);
    const root = await mount(`
      ${RAIL}
      ${STAT}
      <luck-meter label="Projetos com evidência" value="7" max="9" value-text="7 / 9"></luck-meter>
      <luck-message from="assistant" author="Assistente"><p>Uma resposta longa o bastante para quebrar em várias linhas no celular.</p></luck-message>`);
    await settle(root);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    const rail = root.querySelector("luck-nav-rail")!;
    expect(getComputedStyle(part(rail, "nav")).flexDirection).toBe("row");
    expect(getComputedStyle(part(rail, ".start")).display).toBe("none");

    await page.viewport(1280, 800);
    await expect.poll(() => getComputedStyle(part(rail, "nav")).flexDirection).toBe("column");
  });
});

grupo("contraste e semântica (axe)", () => {
  const TUDO = `
    ${FORM}
    <luck-input label="Com erro" value="x" error="Confira este campo."></luck-input>
    <luck-button variant="secondary">Secundário</luck-button>
    <luck-button variant="ghost">Fantasma</luck-button>
    <luck-icon-button icon="github" label="GitHub"></luck-icon-button>
    <luck-skeleton width="120px"></luck-skeleton>
    <luck-empty-state heading="Sem contas"><svg slot="icon" viewBox="0 0 24 24" width="20" height="20"></svg></luck-empty-state>
    <luck-empty-state heading="Nada por aqui" description="Crie o primeiro item." icon="inbox"><luck-button slot="action" size="sm">Criar</luck-button></luck-empty-state>
    <luck-animated-number value="1234.5" format="currency" duration="0"></luck-animated-number>
    <luck-separator></luck-separator>
    <luck-menu open label="Ações"><luck-button slot="trigger">Conta</luck-button><luck-menu-item value="a" icon="user">Perfil</luck-menu-item><luck-menu-item value="b" tone="danger">Sair</luck-menu-item></luck-menu>
    <luck-badge tone="accent" dot>Disponível</luck-badge>
    <luck-badge tone="company">FCx Labs</luck-badge>
    <luck-badge tone="knowledge">Design</luck-badge>
    <luck-badge tone="danger">Erro</luck-badge>
    <luck-tag>Stencil</luck-tag>
    <luck-avatar name="Wellington Braga" status></luck-avatar>
    <luck-card index="01" heading="Frentes" hint="3 itens"><p>Conteúdo</p></luck-card>
    <luck-tabs><luck-tab value="a" label="Todos"><p>A</p></luck-tab><luck-tab value="b" label="Produto"></luck-tab></luck-tabs>
    <luck-toast heading="Mensagem enviada" description="Respondo em até 2 dias úteis." duration="0"></luck-toast>
    <luck-timeline items='[{"title":"Tech Lead","company":"FCx Labs","period":"2022 — hoje"}]'></luck-timeline>
    <luck-skill-list items='[{"title":"Front-end","stack":"ANGULAR · STENCIL","summary":"Interfaces."}]'></luck-skill-list>
    <luck-logo variant="signature" size="40"></luck-logo>
    ${RAIL}
    ${STAT}
    ${SEGMENTED}
    <luck-stat heading="Relatórios" icon="send" value="Em breve" caption="exportação em PDF" pending></luck-stat>
    <luck-meter label="Projetos com evidência" value="7" max="9" value-text="7 / 9"></luck-meter>
    <luck-meter label="Empresas" tone="company" value="11" max="13"></luck-meter>
    <luck-meter label="Conhecimentos" tone="knowledge" value="36" max="43"></luck-meter>
    <luck-meter label="Gasto" tone="neutral" value="3" max="10"></luck-meter>
    <luck-meter label="Armazenamento" tone="danger" value="98"></luck-meter>
    <div role="log" aria-label="Conversa">
      <luck-message from="user" author="Você">Quais projetos usam Stencil?</luck-message>
      <luck-message from="assistant" author="Assistente"><p>O Luck.</p><luck-tag slot="citations">Luck</luck-tag></luck-message>
    </div>
  `;

  for (const theme of ["dark", "light"] as const) {
    it(`sem violações WCAG 2.2 AA no tema ${theme === "dark" ? "escuro" : "claro"}`, async () => {
      await commands.emulateReducedMotion(true); // mede as cores finais, sem transições pela metade
      const root = await mount(TUDO, theme);
      await wait(50);
      const violations = await axeViolations(root);
      expect(violations, violations.join("\n")).toEqual([]);
    });
  }
});

// No fim do arquivo: o ponteiro fica onde o último clique parou e interferiria nos testes de teclado.
grupo("rótulo da página", () => {
  it("clicar no label (for ou envolvente) alterna uma vez e nomeia o controle", async () => {
    const root = await mount(`
      <label for="pular">Não conta</label><luck-switch id="pular"></luck-switch>
      <label><span style="display:block">Separar contas</span><span style="display:block">No dia do salário</span><luck-checkbox></luck-checkbox></label>`);
    let cliques = 0;
    root.addEventListener("click", () => cliques++);
    const [de, envolvente] = Array.from(root.querySelectorAll("label"));
    const sw = root.querySelector<HTMLLuckSwitchElement>("luck-switch")!;
    const box = root.querySelector<HTMLLuckCheckboxElement>("luck-checkbox")!;
    await userEvent.click(de!);
    await expect.poll(() => sw.checked).toBe(true);
    await userEvent.click(envolvente!.querySelector("span")!);
    await expect.poll(() => box.checked).toBe(true);
    // Em cada ativação sobem o clique do label e o do controle; o repasse pelo host não.
    expect(cliques).toBe(4);
    await userEvent.click(part(box, ".box"));
    await expect.poll(() => box.checked).toBe(false);
    await userEvent.click(part(sw, "[role=switch]"));
    await expect.poll(() => sw.checked).toBe(false);
    await expect.poll(() => part(sw, "[role=switch]").getAttribute("aria-label")).toBe("Não conta");
    await expect.poll(() => part(box, "input").getAttribute("aria-label")).toBe("Separar contas No dia do salário");
  });
});

grupo("classes para elementos nativos", () => {
  const NATIVOS = `
    <button type="button" class="luck-btn">Salvar</button>
    <a class="luck-btn luck-btn--secondary" href="#x">Abrir</a>
    <button type="button" class="luck-btn luck-btn--danger luck-btn--icon luck-btn--xs" aria-label="Excluir">x</button>
    <label>Nome <input class="luck-input" /></label>
    <label>Tipo <select class="luck-input"><option>Um</option></select></label>
    <div class="luck-card"><span class="luck-badge luck-badge--accent">Aberta</span></div>`;

  it("Tab percorre na ordem, com foco visível e alvo de toque mínimo", async () => {
    const root = await mount(NATIVOS);
    await commands.emulateReducedMotion(true);
    for (const el of Array.from(root.querySelectorAll<HTMLElement>(".luck-btn, .luck-input"))) {
      await userEvent.tab();
      expect(document.activeElement).toBe(el);
      expect(getComputedStyle(el).outlineStyle).toBe("solid");
      const box = el.getBoundingClientRect();
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24);
    }
  });

  for (const theme of ["dark", "light"] as const) {
    it(`sem violações WCAG no tema ${theme}`, async () => {
      const root = await mount(NATIVOS, theme);
      await commands.emulateReducedMotion(true);
      expect(await axeViolations(root)).toEqual([]);
    });
  }
});

import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { showToast } from "@welllucky/luck-core/components";
import { html } from "lit";
import { expect, userEvent, waitFor } from "storybook/test";
import { listen, part, ready, readyAll } from "../support/dom";

const meta: Meta = {
  title: "Componentes/Feedback",
  tags: ["autodocs"],
};
export default meta;
type Story = StoryObj;

export const Toast: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Microtexto curto e humano. A barra inferior conta o tempo e pausa no hover. Para empilhar avisos, use `showToast()` de `@welllucky/luck-core`.",
      },
    },
  },
  render: () => html`
    <div class="sb-stack">
      <luck-toast heading="Mensagem enviada" description="Respondo em até 2 dias úteis." duration="0"></luck-toast>
      <luck-toast heading="Confira o formato do e-mail." tone="danger" icon="circle-alert" duration="0"></luck-toast>
      <luck-button
        variant="secondary"
        @click=${() => showToast({ heading: "E-mail copiado", icon: "check" })}
        >Mostrar aviso</luck-button
      >
    </div>
  `,
  play: async ({ canvasElement, step }) => {
    const [ok, erro] = await readyAll<HTMLLuckToastElement>(canvasElement, "luck-toast");

    await step("tom de erro usa role=alert; os demais, role=status", async () => {
      await expect(ok).toHaveAttribute("role", "status");
      await expect(erro).toHaveAttribute("role", "alert");
    });
    await step("× fecha com animação e emite luckClose", async () => {
      const closed = listen(ok, "luckClose");
      await userEvent.click(part(ok, "button.close"));
      await waitFor(() => expect(closed).toHaveLength(1), { timeout: 2000 });
    });
    await step("showToast empilha um aviso na região viva", async () => {
      const trigger = await ready<HTMLLuckButtonElement>(canvasElement, "luck-button");
      await userEvent.click(part(trigger, "button"));
      const region = await waitFor(() => {
        const r = document.getElementById("luck-toast-region");
        if (!r?.querySelector("luck-toast")) throw new Error("sem aviso");
        return r;
      });
      await expect(region).toHaveAttribute("aria-live", "polite");
      region.remove();
    });
  },
};

export const Tooltip: Story = {
  render: () => html`
    <div class="sb-row" style="padding:48px 0">
      <luck-tooltip label="Dica em cima"><luck-button variant="secondary">Passe o mouse</luck-button></luck-tooltip>
      <luck-tooltip label="Dica embaixo" side="bottom"><luck-button variant="ghost">Embaixo</luck-button></luck-tooltip>
    </div>
  `,
  play: async ({ canvasElement }) => {
    const [top, bottom] = await readyAll<HTMLLuckTooltipElement>(canvasElement, "luck-tooltip");
    await expect(part(top, "[role=tooltip]")).toHaveTextContent("Dica em cima");
    await expect(part(bottom, "[role=tooltip]")).toHaveClass("tip--bottom");
  },
};

export const Dialog: Story = {
  render: () => {
    const open = () => ((document.getElementById("demo-dialog") as HTMLLuckDialogElement).open = true);
    const close = () => ((document.getElementById("demo-dialog") as HTMLLuckDialogElement).open = false);
    return html`
      <luck-button @click=${open}>Abrir diálogo</luck-button>
      <luck-dialog
        id="demo-dialog"
        heading="Vamos conversar?"
        description="Conte sobre o próximo desafio. Respondo em até 2 dias úteis."
      >
        <luck-input label="E-mail" type="email"></luck-input>
        <luck-button slot="actions" variant="ghost" @click=${close}>Cancelar</luck-button>
        <luck-button slot="actions" icon-right="send" @click=${close}>Enviar</luck-button>
      </luck-dialog>
    `;
  },
  play: async ({ canvasElement, step }) => {
    const trigger = await ready<HTMLLuckButtonElement>(canvasElement, "luck-button");
    const dialog = await ready<HTMLLuckDialogElement>(canvasElement, "luck-dialog");
    const native = () => part<HTMLDialogElement>(dialog, "dialog");

    await step("abre como modal com nome acessível", async () => {
      await userEvent.click(part(trigger, "button"));
      await waitFor(() => expect(native().open).toBe(true));
      await expect(native()).toHaveAccessibleName("Vamos conversar?");
    });
    await step("Esc fecha e informa o motivo", async () => {
      const closed = listen<{ reason: string }>(dialog, "luckClose");
      native().dispatchEvent(new Event("cancel", { cancelable: true }));
      await waitFor(() => expect(dialog.open).toBe(false));
      await expect(closed.at(-1)?.detail.reason).toBe("escape");
      await waitFor(() => expect(native().open).toBe(false));
    });
    await step("× fecha pelo botão", async () => {
      await dialog.show();
      await waitFor(() => expect(native().open).toBe(true));
      const closed = listen<{ reason: string }>(dialog, "luckClose");
      const x = part(dialog, "luck-icon-button");
      await userEvent.click(part(x, "button"));
      await expect(closed.at(-1)?.detail.reason).toBe("button");
      await waitFor(() => expect(native().open).toBe(false));
    });
  },
};

export const Gaveta: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`luck-dialog` com `placement="end"` (lateral) ou `"bottom"` (inferior, ideal no celular) vira uma gaveta. Mesmo foco preso, Esc e fundo do diálogo.',
      },
    },
  },
  render: () => {
    const open = () => ((document.getElementById("demo-sheet") as HTMLLuckDialogElement).open = true);
    return html`
      <luck-button @click=${open}>Abrir gaveta</luck-button>
      <luck-dialog id="demo-sheet" heading="Ajustar parcela" description="Mude o valor ou a data." placement="end" width="360">
        <luck-input label="Valor"></luck-input>
        <luck-button slot="actions">Salvar</luck-button>
      </luck-dialog>
    `;
  },
  play: async ({ canvasElement }) => {
    const trigger = await ready<HTMLLuckButtonElement>(canvasElement, "luck-button");
    const dialog = await ready<HTMLLuckDialogElement>(canvasElement, "luck-dialog");
    await expect(dialog).toHaveAttribute("placement", "end");
    await userEvent.click(part(trigger, "button"));
    await waitFor(() => expect(part<HTMLDialogElement>(dialog, "dialog").open).toBe(true));
    await expect(part<HTMLDialogElement>(dialog, "dialog")).toHaveAccessibleName("Ajustar parcela");
    await dialog.hide();
  },
};

export const GavetaInferior: Story = {
  parameters: {
    docs: {
      description: {
        story: '`placement="bottom"`: a gaveta sobe da borda inferior e ocupa a largura toda, ideal no celular.',
      },
    },
  },
  render: () => html`
    <luck-button @click=${() => ((document.getElementById("demo-bottom") as HTMLLuckDialogElement).open = true)}>
      Abrir gaveta inferior
    </luck-button>
    <luck-dialog id="demo-bottom" heading="Período" placement="bottom">
      <luck-input label="Início"></luck-input>
      <luck-button slot="actions">Aplicar</luck-button>
    </luck-dialog>
  `,
  play: async ({ canvasElement }) => {
    const trigger = await ready<HTMLLuckButtonElement>(canvasElement, "luck-button");
    const dialog = await ready<HTMLLuckDialogElement>(canvasElement, "luck-dialog");
    await expect(dialog).toHaveAttribute("placement", "bottom");
    await userEvent.click(part(trigger, "button"));
    await waitFor(() => expect(part<HTMLDialogElement>(dialog, "dialog").open).toBe(true));
    await waitFor(() => {
      const r = part(dialog, ".panel").getBoundingClientRect();
      expect(Math.round(r.bottom)).toBe(window.innerHeight);
      expect(Math.round(r.width)).toBe(window.innerWidth);
    });
    await dialog.hide();
  },
};

export const Menu: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Menu suspenso. O gatilho vai no slot `trigger`; setas, Home, End, Esc e clique fora funcionam. `luckSelect` traz o `value` do item.",
      },
    },
  },
  render: () => html`
    <luck-menu label="Ações da conta">
      <luck-button slot="trigger" variant="secondary" icon-right="chevron-down">Conta</luck-button>
      <luck-menu-item value="perfil" icon="user">Perfil</luck-menu-item>
      <luck-menu-item value="config" icon="settings">Configurações</luck-menu-item>
      <luck-separator></luck-separator>
      <luck-menu-item value="sair" icon="log-out" tone="danger">Sair</luck-menu-item>
    </luck-menu>
  `,
  play: async ({ canvasElement, step }) => {
    const menu = await ready<HTMLLuckMenuElement>(canvasElement, "luck-menu");
    const trigger = canvasElement.querySelector("luck-button")!;
    await step("abre ao clicar no gatilho", async () => {
      await userEvent.click(part(trigger, "button"));
      await waitFor(() => expect(menu.open).toBe(true));
      await waitFor(() => expect(part(menu, "[role=menu]")).toBeVisible());
    });
    await step("escolher um item emite luckSelect e fecha", async () => {
      const chosen = listen<{ value: string }>(menu, "luckSelect");
      const item = canvasElement.querySelector('luck-menu-item[value="config"]')!;
      await userEvent.click(part(item, "button"));
      await waitFor(() => expect(menu.open).toBe(false));
      await expect(chosen.at(-1)?.detail.value).toBe("config");
    });
    await step("o gatilho expõe o estado ARIA no controle focável", async () => {
      const botao = part(trigger, "button");
      await waitFor(() => expect(botao).toHaveAttribute("aria-haspopup", "menu"));
      await waitFor(() => expect(botao).toHaveAttribute("aria-expanded", "false"));
    });
    await step("setas, Home e End navegam em círculo e Esc devolve o foco ao gatilho", async () => {
      await menu.show();
      const item = (v: string) => canvasElement.querySelector(`luck-menu-item[value="${v}"]`);
      await waitFor(() => expect(document.activeElement).toBe(item("perfil")));
      await userEvent.keyboard("{ArrowDown}");
      await waitFor(() => expect(document.activeElement).toBe(item("config")));
      await userEvent.keyboard("{End}");
      await waitFor(() => expect(document.activeElement).toBe(item("sair")));
      await userEvent.keyboard("{ArrowDown}");
      await waitFor(() => expect(document.activeElement).toBe(item("perfil")));
      await userEvent.keyboard("{Home}");
      await waitFor(() => expect(document.activeElement).toBe(item("perfil")));
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(menu.open).toBe(false));
      await waitFor(() => expect(document.activeElement).toBe(trigger));
    });
    await step("clique fora fecha", async () => {
      await menu.show();
      await waitFor(() => expect(menu.open).toBe(true));
      await userEvent.click(document.body);
      await waitFor(() => expect(menu.open).toBe(false));
    });
  },
};

export const GavetaEsquerda: Story = {
  parameters: {
    docs: {
      description: { story: '`placement="start"`: gaveta pela esquerda, o lugar do menu principal no celular.' },
    },
  },
  render: () => html`
    <luck-button @click=${() => ((document.getElementById("demo-start") as HTMLLuckDialogElement).open = true)}>
      Abrir menu
    </luck-button>
    <luck-dialog id="demo-start" heading="Navegação" placement="start" width="288">
      <a class="luck-btn luck-btn--secondary" href="#inicio">Início</a>
    </luck-dialog>
  `,
  play: async ({ canvasElement }) => {
    const trigger = await ready<HTMLLuckButtonElement>(canvasElement, "luck-button");
    const dialog = await ready<HTMLLuckDialogElement>(canvasElement, "luck-dialog");
    await userEvent.click(part(trigger, "button"));
    await waitFor(() => expect(part<HTMLDialogElement>(dialog, "dialog").open).toBe(true));
    await waitFor(() => expect(Math.round(part(dialog, ".panel").getBoundingClientRect().left)).toBe(0));
    await dialog.hide();
  },
};

export const MenuParaCima: Story = {
  parameters: {
    docs: {
      description: { story: '`side="top"`: para gatilhos no rodapé, como a conta no fim de uma barra lateral.' },
    },
  },
  render: () => html`
    <div style="padding-top:160px">
      <luck-menu label="Conta" side="top">
        <luck-button slot="trigger" variant="secondary">Minha conta</luck-button>
        <luck-menu-item value="perfil">Perfil</luck-menu-item>
        <luck-menu-item value="sair" tone="danger">Sair</luck-menu-item>
      </luck-menu>
    </div>
  `,
  play: async ({ canvasElement }) => {
    const menu = await ready<HTMLLuckMenuElement>(canvasElement, "luck-menu");
    const trigger = canvasElement.querySelector("luck-button")!;
    await userEvent.click(part(trigger, "button"));
    await waitFor(() => expect(menu.open).toBe(true));
    await waitFor(() =>
      expect(part(menu, ".panel").getBoundingClientRect().bottom).toBeLessThanOrEqual(
        trigger.getBoundingClientRect().top,
      ),
    );
    await menu.hide();
  },
};

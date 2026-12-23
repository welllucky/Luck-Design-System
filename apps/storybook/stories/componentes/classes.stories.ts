import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { expect, userEvent, within } from "storybook/test";

const meta: Meta = {
  title: "Componentes/Classes para elementos nativos",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "`@welllucky/luck-styles/components.css`: o visual do Luck em elementos nativos, para links do roteador, libs de formulário e o `<select>` do sistema.",
      },
    },
  },
};
export default meta;
type Story = StoryObj;

export const Botoes: Story = {
  render: () => html`
    <div class="sb-row">
      <button type="button" class="luck-btn">Salvar</button>
      <button type="button" class="luck-btn luck-btn--secondary">Cancelar</button>
      <button type="button" class="luck-btn luck-btn--danger">Excluir</button>
      <button type="button" class="luck-btn luck-btn--ghost">Voltar</button>
      <button type="button" class="luck-btn luck-btn--link">Saiba mais</button>
      <a class="luck-btn luck-btn--sm" href="#classes">Abrir</a>
      <button type="button" class="luck-btn" disabled>Indisponível</button>
    </div>
  `,
  play: async ({ canvasElement }) => {
    const botao = within(canvasElement).getByRole("button", { name: "Salvar" });
    await userEvent.tab();
    await expect(botao).toHaveFocus();
  },
};

export const Campos: Story = {
  render: () => html`
    <div class="sb-stack">
      <label>Descrição <input class="luck-input" placeholder="Mercado" /></label>
      <label>Categoria
        <select class="luck-input"><option>Alimentação</option><option>Moradia</option></select>
      </label>
      <label>Valor <input class="luck-input" aria-invalid="true" value="-1" /></label>
    </div>
  `,
  play: async ({ canvasElement }) => {
    const campo = within(canvasElement).getByLabelText("Descrição");
    await userEvent.type(campo, "Padaria");
    await expect(campo).toHaveValue("Padaria");
  },
};

export const CardESelos: Story = {
  render: () => html`
    <div class="luck-card sb-row" style="padding:24px">
      <span class="luck-badge">Fixo</span>
      <span class="luck-badge luck-badge--sm">Parcela 2/3</span>
      <span class="luck-badge luck-badge--accent">Aberta</span>
      <span class="luck-badge luck-badge--danger">Atrasada</span>
    </div>
  `,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Atrasada")).toBeVisible();
  },
};

import { Component, Element, Host, h, Prop } from "@stencil/core";

/**
 * Estado vazio: explica por que não há conteúdo e oferece o próximo passo, em vez de uma tela em branco.
 *
 * @slot - Texto de apoio adicional (opcional).
 * @slot icon - Ícone próprio (SVG), quando ele não está no registro do Luck. A prop `icon` tem precedência.
 * @slot action - Botões ou links da ação principal.
 * @part box - A caixa tracejada.
 */
@Component({
  tag: "luck-empty-state",
  styleUrl: "luck-empty-state.css",
  shadow: true,
})
export class LuckEmptyState {
  @Element() el!: HTMLElement;

  /** Título curto: o que está vazio. */
  @Prop() heading!: string;
  /** Explicação de uma ou duas linhas. */
  @Prop() description?: string;
  /** Nível do título na hierarquia da página (2 a 6), para entrar no esboço de títulos. */
  @Prop() headingLevel: 2 | 3 | 4 | 5 | 6 = 3;
  /** Ícone Lucide no topo. */
  @Prop() icon?: string;

  render() {
    const Heading = `h${Math.min(Math.max(Number(this.headingLevel) || 3, 2), 6)}` as "h3";
    return (
      <Host>
        <div class="box" part="box">
          {(this.icon || Array.from(this.el.children).some((c) => c.getAttribute("slot") === "icon")) && (
            <span class="icon" aria-hidden="true">
              {this.icon ? <luck-icon name={this.icon} size={20} /> : <slot name="icon" />}
            </span>
          )}
          <Heading class="heading">{this.heading}</Heading>
          {this.description && <p class="description">{this.description}</p>}
          <slot />
          <div class="action">
            <slot name="action" />
          </div>
        </div>
      </Host>
    );
  }
}

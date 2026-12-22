import { Component, Host, h, Prop } from "@stencil/core";

/**
 * Estado vazio: explica por que não há conteúdo e oferece o próximo passo, em vez de uma tela em branco.
 *
 * @slot - Texto de apoio adicional (opcional).
 * @slot action - Botões ou links da ação principal.
 * @part box - A caixa tracejada.
 */
@Component({
  tag: "luck-empty-state",
  styleUrl: "luck-empty-state.css",
  shadow: true,
})
export class LuckEmptyState {
  /** Título curto: o que está vazio. */
  @Prop() heading!: string;
  /** Explicação de uma ou duas linhas. */
  @Prop() description?: string;
  /** Ícone Lucide no topo. */
  @Prop() icon?: string;

  render() {
    return (
      <Host>
        <div class="box" part="box">
          {this.icon && (
            <span class="icon" aria-hidden="true">
              <luck-icon name={this.icon} size={20} />
            </span>
          )}
          <p class="heading">{this.heading}</p>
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

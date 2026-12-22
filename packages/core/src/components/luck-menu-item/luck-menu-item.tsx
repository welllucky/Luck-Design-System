import { Component, Host, h, Prop } from "@stencil/core";

/**
 * Item de um `luck-menu`. O menu escuta o clique e emite `luckSelect` com o `value` do item.
 *
 * @slot - Rótulo do item.
 */
@Component({
  tag: "luck-menu-item",
  styleUrl: "luck-menu-item.css",
  shadow: { delegatesFocus: true },
})
export class LuckMenuItem {
  /** Identifica o item no evento `luckSelect` do menu. */
  @Prop({ reflect: true }) value?: string;
  /** Ícone Lucide antes do rótulo. */
  @Prop() icon?: string;
  @Prop({ reflect: true }) disabled = false;
  /** `danger` para ações destrutivas. */
  @Prop({ reflect: true }) tone: "neutral" | "danger" = "neutral";

  render() {
    return (
      <Host>
        <button type="button" role="menuitem" class="item" disabled={this.disabled} tabindex="-1">
          {this.icon && <luck-icon name={this.icon} size={16} />}
          <slot />
        </button>
      </Host>
    );
  }
}

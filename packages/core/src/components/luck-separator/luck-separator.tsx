import { Component, Host, h, Prop } from "@stencil/core";

/**
 * Linha fina que separa blocos. Decorativa por padrão (`role="none"`); com `decorative="false"` vira um
 * separador semântico que leitores de tela anunciam.
 */
@Component({
  tag: "luck-separator",
  styleUrl: "luck-separator.css",
  shadow: true,
})
export class LuckSeparator {
  @Prop({ reflect: true }) orientation: "horizontal" | "vertical" = "horizontal";
  /** Sem significado para leitores de tela. */
  @Prop() decorative = true;

  render() {
    return this.decorative ? <Host role="none" /> : <Host role="separator" aria-orientation={this.orientation} />;
  }
}

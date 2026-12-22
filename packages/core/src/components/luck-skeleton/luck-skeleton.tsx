import { Component, Host, h, Prop } from "@stencil/core";

/**
 * Marcador de carregamento que ocupa o lugar do conteúdo para evitar salto de layout. É decorativo
 * (`aria-hidden`): quem o usa marca a região com `aria-busy="true"` e avisa o fim do carregamento.
 * Defina `width` e `height` com as medidas do conteúdo final.
 */
@Component({
  tag: "luck-skeleton",
  styleUrl: "luck-skeleton.css",
  shadow: true,
})
export class LuckSkeleton {
  /** `line` é uma linha de texto; `block` é uma superfície; `circle` é um avatar. */
  @Prop({ reflect: true }) shape: "line" | "block" | "circle" = "line";
  /** Largura CSS (ex.: `120px`, `60%`). Padrão: toda a largura. */
  @Prop() width?: string;
  /** Altura CSS. Padrão: `1em` na linha, `64px` no bloco e igual à largura no círculo. */
  @Prop() height?: string;

  render() {
    const style: Record<string, string> = {};
    if (this.width) style["--_w"] = this.width;
    if (this.height) style["--_h"] = this.height;
    return <Host aria-hidden="true" style={style} />;
  }
}

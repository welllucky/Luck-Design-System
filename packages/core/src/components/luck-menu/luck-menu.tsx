import { Component, Element, Event, type EventEmitter, Host, h, Listen, Method, Prop, State } from "@stencil/core";
import { childrenByTag, nextId } from "../../utils/utils";

/**
 * Menu suspenso aberto por um gatilho. Setas, Home e End movem o foco; Esc fecha e devolve o foco ao
 * gatilho; clique fora fecha. A escolha emite `luckSelect` com o `value` do `luck-menu-item`.
 *
 * @slot trigger - Elemento focável que abre o menu (ex.: `luck-button`).
 * @slot - Os `luck-menu-item` (e `luck-separator`).
 * @part panel - A lista flutuante.
 */
@Component({
  tag: "luck-menu",
  styleUrl: "luck-menu.css",
  shadow: true,
})
export class LuckMenu {
  @Element() el!: HTMLLuckMenuElement;

  @Prop({ mutable: true, reflect: true }) open = false;
  /** Lado em que o painel se alinha ao gatilho. */
  @Prop({ reflect: true }) align: "start" | "end" = "start";
  /** Abre para baixo (padrão) ou para cima, quando o gatilho fica no rodapé da tela ou de uma barra lateral. */
  @Prop({ reflect: true }) side: "bottom" | "top" = "bottom";
  /** Nome acessível do menu. */
  @Prop() label?: string;

  /** Emitido ao escolher um item habilitado. */
  @Event() luckSelect!: EventEmitter<{ value: string | undefined }>;

  @State() panelId = nextId("luck-menu");

  private get items(): HTMLLuckMenuItemElement[] {
    return childrenByTag<HTMLLuckMenuItemElement>(this.el, "luck-menu-item").filter((i) => !i.disabled);
  }

  private get trigger(): HTMLElement | null {
    return this.el.querySelector<HTMLElement>('[slot="trigger"]');
  }

  componentDidRender() {
    void this.syncTrigger();
  }

  /**
   * Os atributos ARIA vão para o controle que recebe o foco: se o gatilho é um componente Luck (ex.:
   * `luck-button`), é o `<button>`/`<a>` dentro do Shadow DOM, não o host.
   */
  private async syncTrigger() {
    const t = this.trigger as (HTMLElement & { componentOnReady?: () => Promise<unknown> }) | null;
    if (!t) return;
    await t.componentOnReady?.();
    const control = t.shadowRoot?.querySelector<HTMLElement>("button, a[href]") ?? t;
    control.setAttribute("aria-haspopup", "menu");
    control.setAttribute("aria-expanded", this.open ? "true" : "false");
    control.setAttribute("aria-controls", this.panelId);
  }

  /** Abre o menu e foca o primeiro item. */
  @Method()
  async show() {
    this.open = true;
    requestAnimationFrame(() => this.items[0]?.focus());
  }

  /** Fecha o menu. */
  @Method()
  async hide() {
    this.close(false);
  }

  private close(restoreFocus: boolean) {
    this.open = false;
    if (restoreFocus) this.trigger?.focus();
  }

  @Listen("keydown")
  onKey(e: KeyboardEvent) {
    const onTrigger = !!this.trigger?.contains(e.target as Node);
    if (onTrigger && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      this.show();
      return;
    }
    if (!this.open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      this.close(true);
      return;
    }
    if (e.key === "Tab") {
      this.close(false);
      return;
    }
    const items = this.items;
    if (!items.length || onTrigger) return;
    const at = items.indexOf((e.target as Element).closest("luck-menu-item") as HTMLLuckMenuItemElement);
    let next = -1;
    if (e.key === "ArrowDown") next = (at + 1) % items.length;
    else if (e.key === "ArrowUp") next = (at - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    if (next >= 0) {
      e.preventDefault();
      items[next].focus();
    }
  }

  @Listen("click")
  onClick(e: MouseEvent) {
    if (this.trigger?.contains(e.target as Node)) {
      if (this.open) this.close(false);
      else this.show();
      return;
    }
    const item = (e.target as Element).closest?.("luck-menu-item") as HTMLLuckMenuItemElement | null;
    if (!item || item.disabled) return;
    this.luckSelect.emit({ value: item.value });
    this.close(true);
  }

  @Listen("pointerdown", { target: "document" })
  onOutside(e: PointerEvent) {
    if (this.open && !e.composedPath().includes(this.el)) this.close(false);
  }

  render() {
    return (
      <Host>
        <div class="trigger">
          <slot name="trigger" />
        </div>
        <div class="panel" part="panel" role="menu" id={this.panelId} aria-label={this.label} hidden={!this.open}>
          <slot />
        </div>
      </Host>
    );
  }
}

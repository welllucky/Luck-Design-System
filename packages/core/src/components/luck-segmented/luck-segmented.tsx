import { Component, Element, Event, type EventEmitter, Host, h, Prop } from "@stencil/core";
import { cx, parseList, safeHref } from "../../utils/utils";

export type SegmentedOption = {
  value: string;
  label: string;
  /** Nome de um ícone do registro. */
  icon?: string;
  /** Com endereço em todas as opções, o controle vira navegação por links. */
  href?: string;
  disabled?: boolean;
};

/**
 * Escolha única entre poucas opções curtas, sempre à vista: densidade, alcance, grafo ou lista.
 * Para trocar painéis de conteúdo, use `luck-tabs`; para um campo de formulário, `luck-radio-group`.
 *
 * Quando todas as opções têm `href`, vira uma navegação de links com `aria-current`: o estado mora na
 * URL e funciona ao abrir em outra aba. Sem `href`, é um grupo de escolha com setas, Home e End.
 *
 * @part track - O trilho das opções.
 */
@Component({
  tag: "luck-segmented",
  styleUrl: "luck-segmented.css",
  shadow: true,
})
export class LuckSegmented {
  @Element() el!: HTMLLuckSegmentedElement;

  /** Nome do grupo para leitores de tela. */
  @Prop() label!: string;
  /** Opções: array ou JSON de `{ value, label, icon?, href?, disabled? }`. */
  @Prop() options: SegmentedOption[] | string = [];
  /** Opção ligada. Sem valor, nenhuma está. */
  @Prop({ mutable: true, reflect: true }) value?: string;
  /** Opções dividem a largura toda. */
  @Prop({ reflect: true }) fullWidth = false;

  /** A escolha mudou (modo sem links). */
  @Event() luckChange!: EventEmitter<{ value: string }>;
  /** Clique num link; `preventDefault()` deixa a navegação com o roteador da aplicação. */
  @Event({ cancelable: true }) luckNavigate!: EventEmitter<{ value: string; href: string }>;

  private track?: HTMLElement;

  private select(value: string, focus = false) {
    if (value !== this.value) {
      this.value = value;
      this.luckChange.emit({ value });
    }
    if (!focus) return;
    for (const item of Array.from(this.track?.querySelectorAll<HTMLElement>("[data-value]") ?? []))
      if (item.getAttribute("data-value") === value) item.focus();
  }

  private onKey = (e: KeyboardEvent, enabled: SegmentedOption[]) => {
    if (!enabled.length) return;
    const i = enabled.findIndex((o) => o.value === this.value);
    let next: SegmentedOption | undefined;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = enabled[(i + 1) % enabled.length];
    if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      next = enabled[(Math.max(i, 0) - 1 + enabled.length) % enabled.length];
    if (e.key === "Home") next = enabled[0];
    if (e.key === "End") next = enabled[enabled.length - 1];
    if (!next) return;
    e.preventDefault();
    this.select(next.value, true);
  };

  private onLink = (e: MouseEvent, value: string, href: string) => {
    // Nova aba e nova janela são do navegador.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (this.luckNavigate.emit({ value, href }).defaultPrevented) e.preventDefault();
  };

  private content(option: SegmentedOption) {
    return [option.icon && <luck-icon name={option.icon} size={14} />, <span>{option.label}</span>];
  }

  render() {
    const options = parseList<SegmentedOption>(this.options);
    const links = options.length > 0 && options.every((o) => o.href && safeHref(o.href));

    if (links)
      return (
        <Host>
          <nav class="track" part="track" aria-label={this.label}>
            {options.map((o) => (
              <a
                class={cx("item", o.value === this.value && "is-on")}
                // Link desligado perde o `href`: não navega, não entra no Tab e ainda é anunciado.
                href={o.disabled ? undefined : safeHref(o.href)}
                role={o.disabled ? "link" : undefined}
                aria-disabled={o.disabled ? "true" : undefined}
                aria-current={o.value === this.value ? "true" : undefined}
                onClick={o.disabled ? undefined : (e) => this.onLink(e, o.value, o.href as string)}
              >
                {this.content(o)}
              </a>
            ))}
          </nav>
        </Host>
      );

    const enabled = options.filter((o) => !o.disabled);
    const tabStop = enabled.find((o) => o.value === this.value) ?? enabled[0];
    return (
      <Host>
        <div
          ref={(el) => (this.track = el)}
          class="track"
          part="track"
          role="radiogroup"
          aria-label={this.label}
          onKeyDown={(e) => this.onKey(e, enabled)}
        >
          {options.map((o) => (
            // biome-ignore lint/a11y/useSemanticElements: o botão recebe o foco e as setas do grupo, como nas abas.
            <button
              type="button"
              role="radio"
              class={cx("item", o.value === this.value && "is-on")}
              data-value={o.value}
              aria-checked={String(o.value === this.value)}
              tabIndex={o === tabStop ? 0 : -1}
              disabled={o.disabled}
              onClick={() => this.select(o.value)}
            >
              {this.content(o)}
            </button>
          ))}
        </div>
      </Host>
    );
  }
}

import { Component, Host, h, Prop, State, Watch } from "@stencil/core";
import { prefersReducedMotion } from "../../utils/utils";

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/**
 * Número que sobe (ou desce) até o valor novo com desaceleração. Formata com `Intl.NumberFormat`.
 * Leitores de tela recebem só o valor final; com movimento reduzido, o valor aparece sem animação.
 * A primeira renderização anima a partir de `from`; use `animate-first="false"` para começar no valor.
 *
 * @part value - O texto formatado.
 */
@Component({
  tag: "luck-animated-number",
  styleUrl: "luck-animated-number.css",
  shadow: true,
})
export class LuckAnimatedNumber {
  @Prop() value = 0;
  /** Valor de partida da primeira animação. */
  @Prop() from = 0;
  /** `currency` usa `currency`; `percent` espera fração (0,25 → 25 %). */
  @Prop() format: "decimal" | "currency" | "percent" = "decimal";
  @Prop() currency = "BRL";
  @Prop() locale = "pt-BR";
  /** Casas decimais. Padrão: as do formato (2 em moeda, 0 nos demais). */
  @Prop() fractionDigits?: number;
  /** Duração em milissegundos. */
  @Prop() duration = 800;
  /** Anima na primeira renderização. */
  @Prop() animateFirst = true;

  @State() shown = 0;

  private raf?: number;

  componentWillLoad() {
    // Sem animação (desligada, duração 0 ou movimento reduzido) o valor já nasce no lugar certo.
    const still = !this.animateFirst || this.duration <= 0 || prefersReducedMotion();
    this.shown = still ? Number(this.value) || 0 : Number(this.from) || 0;
  }

  componentDidLoad() {
    if (this.animateFirst) this.run();
  }

  disconnectedCallback() {
    if (this.raf !== undefined) cancelAnimationFrame(this.raf);
  }

  @Watch("value")
  run() {
    const target = Number(this.value) || 0;
    if (this.raf !== undefined) cancelAnimationFrame(this.raf);
    if (typeof requestAnimationFrame === "undefined" || prefersReducedMotion() || this.duration <= 0) {
      this.shown = target;
      return;
    }
    const start = this.shown;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min((now - t0) / this.duration, 1);
      this.shown = start + (target - start) * easeOutCubic(t);
      this.raf = t < 1 ? requestAnimationFrame(step) : undefined;
    };
    this.raf = requestAnimationFrame(step);
  }

  private fmt(n: number) {
    const digits = this.fractionDigits;
    return new Intl.NumberFormat(this.locale, {
      style: this.format === "decimal" ? "decimal" : this.format,
      ...(this.format === "currency" ? { currency: this.currency } : {}),
      ...(digits !== undefined ? { minimumFractionDigits: digits, maximumFractionDigits: digits } : {}),
    }).format(n);
  }

  render() {
    return (
      <Host>
        <span class="sr">{this.fmt(Number(this.value) || 0)}</span>
        <span class="value" part="value" aria-hidden="true">
          {this.fmt(this.shown)}
        </span>
      </Host>
    );
  }
}

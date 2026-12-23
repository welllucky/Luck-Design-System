import "@welllucky/luck-styles/global.css";
import "@welllucky/luck-styles/components.css";
import * as luck from "@welllucky/luck-core/components";

for (const [name, define] of Object.entries(luck)) {
  if (name.startsWith("defineCustomElement") && typeof define === "function") (define as () => void)();
}

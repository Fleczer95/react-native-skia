import type { RuntimeEffectFactory } from "../types/RuntimeEffect/RuntimeEffectFactory";

import type { WebContext } from "./Host";
import { Host } from "./Host";
import { JsiSkRuntimeEffect } from "./JsiSkRuntimeEffect";

export class JsiSkRuntimeEffectFactory
  extends Host
  implements RuntimeEffectFactory
{
  constructor(ctx: WebContext) {
    super(ctx);
  }

  // As on native, SkSL that does not compile throws with the errors.
  Make(sksl: string) {
    const { scratch, module } = this.ctx;
    scratch.reset();
    const effect = module._sk_runtime_effect_make(scratch.text(sksl), 0);
    if (effect === 0) {
      throw this.ctx.error("Error in sksl");
    }
    return new JsiSkRuntimeEffect(this.ctx, effect);
  }
}

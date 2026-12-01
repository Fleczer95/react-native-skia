import type {
  Path1DEffectStyle,
  PathEffectFactory,
  SkMatrix,
  SkPath,
  SkPathEffect,
} from "../types";

import type { WebContext } from "./Host";
import { Host, HostObject } from "./Host";
import { JsiSkMatrix } from "./JsiSkMatrix";
import { JsiSkPathEffect } from "./JsiSkPathEffect";

export class JsiSkPathEffectFactory extends Host implements PathEffectFactory {
  constructor(ctx: WebContext) {
    super(ctx);
  }

  private get m() {
    return this.ctx.module;
  }

  /** For the factories that may return null: Skia made no effect. */
  private orNull(pointer: number): SkPathEffect | null {
    return pointer === 0 ? null : new JsiSkPathEffect(this.ctx, pointer);
  }

  MakeCorner(radius: number) {
    return this.orNull(this.m._sk_path_effect_corner(radius));
  }

  MakeDash(intervals: number[], phase?: number) {
    this.ctx.scratch.reset();
    return new JsiSkPathEffect(
      this.ctx,
      this.m._sk_path_effect_dash(
        this.ctx.scratch.floats(intervals),
        intervals.length,
        phase ?? 0
      )
    );
  }

  MakeDiscrete(segLength: number, dev: number, seedAssist: number) {
    return new JsiSkPathEffect(
      this.ctx,
      this.m._sk_path_effect_discrete(segLength, dev, seedAssist)
    );
  }

  MakeCompose(outer: SkPathEffect, inner: SkPathEffect) {
    return new JsiSkPathEffect(
      this.ctx,
      this.m._sk_path_effect_compose(
        HostObject.fromValue(outer),
        HostObject.fromValue(inner)
      )
    );
  }

  MakeSum(outer: SkPathEffect, inner: SkPathEffect) {
    return new JsiSkPathEffect(
      this.ctx,
      this.m._sk_path_effect_sum(
        HostObject.fromValue(outer),
        HostObject.fromValue(inner)
      )
    );
  }

  MakeLine2D(width: number, matrix: SkMatrix) {
    this.ctx.scratch.reset();
    return this.orNull(
      this.m._sk_path_effect_line_2d(
        width,
        this.ctx.scratch.floats(JsiSkMatrix.fromValue(matrix))
      )
    );
  }

  MakePath1D(
    path: SkPath,
    advance: number,
    phase: number,
    style: Path1DEffectStyle
  ) {
    return this.orNull(
      this.m._sk_path_effect_stamp(
        HostObject.fromValue(path),
        advance,
        phase,
        style
      )
    );
  }

  MakePath2D(matrix: SkMatrix, path: SkPath) {
    this.ctx.scratch.reset();
    return this.orNull(
      this.m._sk_path_effect_path_2d(
        this.ctx.scratch.floats(JsiSkMatrix.fromValue(matrix)),
        HostObject.fromValue(path)
      )
    );
  }
}

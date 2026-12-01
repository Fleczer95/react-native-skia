import type {
  GPUTextureHandle,
  SkSurface,
  SurfaceFactory,
  SurfaceOptions,
} from "../types";
import { ColorSpace } from "../types";

import type { WebContext } from "./Host";
import { Host } from "./Host";
import { JsiSkSurface } from "./JsiSkSurface";

export class JsiSkSurfaceFactory extends Host implements SurfaceFactory {
  constructor(ctx: WebContext) {
    super(ctx);
  }

  // Graphite only: a "raster" surface is on the GPU too.
  MakeRaster(width: number, height: number) {
    return this.MakeOffscreen(width, height);
  }

  MakeOffscreen(width: number, height: number, opts?: SurfaceOptions) {
    const p3 = opts?.colorSpace === ColorSpace.DisplayP3 ? 1 : 0;
    const pointer = this.ctx.module._sk_offscreen_new_in(width, height, p3);
    return pointer === 0 ? null : new JsiSkSurface(this.ctx, pointer);
  }

  /** On the web, `texture` is a GPUTexture of the device Skia draws with. */
  MakeFromGPUTexture(texture: GPUTextureHandle): SkSurface {
    const { module } = this.ctx;
    if (typeof texture === "bigint") {
      throw new Error(
        "On the web, Skia.Surface.MakeFromGPUTexture() takes a GPUTexture of the device Skia draws with."
      );
    }
    const imported = module.WebGPU.importJsTexture(
      texture as unknown as GPUTexture
    );
    return new JsiSkSurface(
      this.ctx,
      this.ctx.check(module._sk_surface_from_texture(imported))
    );
  }
}

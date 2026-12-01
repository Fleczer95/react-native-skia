import type { PictureFactory } from "../types";

import type { WebContext } from "./Host";
import { Host } from "./Host";
import { JsiSkData } from "./JsiSkData";
import { JsiSkPicture } from "./JsiSkPicture";

export class JsiSkPictureFactory extends Host implements PictureFactory {
  constructor(ctx: WebContext) {
    super(ctx);
  }

  /** A picture from the bytes of picture.serialize(), or null. */
  Make(bytes: Uint8Array | ArrayBuffer | null) {
    if (bytes === null || bytes === undefined) {
      return null;
    }
    let data: Uint8Array;
    if (bytes instanceof JsiSkData) {
      data = JsiSkData.fromValue(bytes);
    } else if (bytes instanceof ArrayBuffer) {
      data = new Uint8Array(bytes);
    } else {
      data = bytes;
    }
    const { scratch, module } = this.ctx;
    scratch.reset();
    const at = scratch.alloc(data.byteLength);
    module.HEAPU8.set(data, at);
    const pointer = module._sk_picture_from_data(at, data.byteLength);
    return pointer === 0 ? null : new JsiSkPicture(this.ctx, pointer);
  }
}

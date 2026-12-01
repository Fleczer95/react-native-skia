import type { DataFactory, SkData } from "../types";

import type { WebContext } from "./Host";
import { Host } from "./Host";
import { JsiSkData } from "./JsiSkData";

export class JsiSkDataFactory extends Host implements DataFactory {
  constructor(ctx: WebContext) {
    super(ctx);
  }

  fromURI(uri: string) {
    return fetch(uri)
      .then((response) => response.arrayBuffer())
      .then((data) => new JsiSkData(this.ctx, new Uint8Array(data)));
  }

  /**
   * Creates a new Data object from a byte array.
   * @param bytes An array of bytes representing the data
   */
  fromBytes(bytes: Uint8Array) {
    return new JsiSkData(this.ctx, bytes);
  }

  /**
   * Creates a new Data object from a base64 encoded string.
   * @param base64 A Base64 encoded string representing the data
   */
  fromBase64(base64: string): SkData {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return this.fromBytes(bytes);
  }
}

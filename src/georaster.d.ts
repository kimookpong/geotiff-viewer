declare module "georaster" {
  interface GeoRaster {
    mins: number[];
    maxs: number[];
    width: number;
    height: number;
    numberOfRasters: number;
    pixelHeight: number;
    pixelWidth: number;
    projection: number;
    xmin: number;
    xmax: number;
    ymin: number;
    ymax: number;
    noDataValue?: number | null;
  }

  function parseGeoraster(data: ArrayBuffer): Promise<GeoRaster>;
  export default parseGeoraster;
}

declare module "georaster-layer-for-leaflet" {
  import * as L from "leaflet";
  import { GeoRaster } from "georaster";

  interface GeoRasterLayerOptions extends L.GridLayerOptions {
    georaster: any;
    opacity?: number;
    pixelValuesToColorFn?: (values: number[] | null) => string | null;
    resolution?: number;
  }

  class GeoRasterLayer extends L.GridLayer {
    constructor(options: GeoRasterLayerOptions);
    getBounds(): L.LatLngBounds;
  }

  export default GeoRasterLayer;
}

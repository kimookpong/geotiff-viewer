import "leaflet/dist/leaflet.css";
import L from "leaflet";
import parseGeoraster from "georaster";
import GeoRasterLayer from "georaster-layer-for-leaflet";
import "./style.css";

// สร้างแผนที่ Leaflet
const map = L.map("map").setView([13.736717, 100.523186], 8);

// เพิ่มแผนที่พื้นฐาน (OpenStreetMap)
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(map);

// โหลด GeoTIFF
const url = "MOO_1_DEM_10.tif";
fetch(url)
  .then((res) => res.arrayBuffer())
  .then((arrayBuffer) => parseGeoraster(arrayBuffer))
  .then((georaster) => {
    console.log("GeoRaster loaded:", georaster);
    console.log("Min value:", georaster.mins);
    console.log("Max value:", georaster.maxs);
    console.log("Number of bands:", georaster.numberOfRasters);
    console.log("NoData value:", georaster.noDataValue);

    const layer = new GeoRasterLayer({
      georaster,
      opacity: 1,
      resolution: 256,
      pixelValuesToColorFn: (values: number[] | null) => {
        // ถ้าไม่มีค่า หรือเป็น null ให้แสดงเป็น transparent
        if (!values) return null;

        // ตรวจสอบว่าเป็นค่า noData หรือไม่
        const noDataValue = georaster.noDataValue;
        if (noDataValue !== null && noDataValue !== undefined) {
          // ถ้ามีค่า noData ที่กำหนดไว้
          for (let i = 0; i < values.length; i++) {
            if (values[i] === noDataValue) {
              return null; // แสดงเป็น transparent
            }
          }
        }

        // ตรวจสอบค่าที่เป็น null, undefined, NaN, 0, หรือติดลบมากๆ
        for (let i = 0; i < values.length; i++) {
          if (
            values[i] === null ||
            values[i] === undefined ||
            isNaN(values[i]) ||
            values[i] === 0 ||
            values[i] < -9999
          ) {
            return null; // แสดงเป็น transparent
          }
        }

        // แสดงสีจริงจากไฟล์ GeoTIFF
        if (georaster.numberOfRasters >= 3) {
          // ถ้ามี 3 bands หรือมากกว่า (RGB หรือ RGBA)
          const r = Math.min(255, Math.max(0, Math.floor(values[0])));
          const g = Math.min(255, Math.max(0, Math.floor(values[1])));
          const b = Math.min(255, Math.max(0, Math.floor(values[2])));
          return `rgb(${r}, ${g}, ${b})`;
        } else {
          // ถ้ามีแค่ 1 band ให้แสดงเป็น grayscale
          const value = values[0];
          const min = georaster.mins[0];
          const max = georaster.maxs[0];
          const normalized = Math.floor(((value - min) / (max - min)) * 255);
          return `rgb(${normalized}, ${normalized}, ${normalized})`;
        }
      },
    });

    layer.addTo(map);
    map.fitBounds(layer.getBounds());
  })
  .catch((err) => {
    console.error("Failed to load GeoTIFF:", err);
    alert("ไม่สามารถโหลด GeoTIFF ได้ โปรดตรวจสอบ path และชื่อไฟล์ให้ถูกต้อง");
  });

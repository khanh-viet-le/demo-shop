// The home page banner slides come from the image files in the banners folder: one image = one slide.
// The folder is read again on every request, so a copied image shows after a page refresh.
//
// File name: <Title>_<Subtitle>.<ext>   e.g.  Fall Winter 26_New Collection.jpg
//   Title only:      Summer Sale.jpg
//   No text at all:  a name made of digits only, e.g. 1.jpg
// Slides are shown in file-name order (2.jpg before 10.jpg).
import fs from "node:fs";
import path from "node:path";
import { ProductCatalog } from "./catalog.js";

export class Banner {
  constructor(
    public id: number,
    public title: string,
    public subtitle: string,
    public imagePath: string,
  ) {}

  /** What the pages get: the file path stays on the server. */
  toJSON() {
    return { id: this.id, title: this.title, subtitle: this.subtitle };
  }
}

export class BannerCatalog {
  constructor(public folder: string) {}

  load(): Banner[] {
    const banners: Banner[] = [];
    let bannerId = 1;
    for (const fileName of this.imageFileNames()) {
      banners.push(this.bannerFromFile(bannerId, fileName));
      bannerId = bannerId + 1;
    }
    return banners;
  }

  findBanner(bannerId: number): Banner | null {
    for (const banner of this.load()) {
      if (banner.id === bannerId) {
        return banner;
      }
    }
    return null;
  }

  private imageFileNames(): string[] {
    if (!fs.existsSync(this.folder)) {
      fs.mkdirSync(this.folder, { recursive: true });
      return [];
    }
    const fileNames: string[] = [];
    for (const entry of fs.readdirSync(this.folder, { withFileTypes: true })) {
      const extension = path.extname(entry.name).toLowerCase();
      if (entry.isFile() && ProductCatalog.IMAGE_EXTENSIONS.includes(extension)) {
        fileNames.push(entry.name);
      }
    }
    fileNames.sort((first, second) => first.localeCompare(second, undefined, { numeric: true }));
    return fileNames;
  }

  private bannerFromFile(bannerId: number, fileName: string): Banner {
    const baseName = path.parse(fileName).name.trim();
    let title = "";
    let subtitle = "";
    if (!/^\d+$/.test(baseName)) {
      const underscoreAt = baseName.indexOf("_");
      if (underscoreAt < 0) {
        title = baseName;
      } else {
        title = baseName.substring(0, underscoreAt).trim();
        subtitle = baseName.substring(underscoreAt + 1).split("_").join(" ").trim();
      }
    }
    return new Banner(bannerId, title, subtitle, path.join(this.folder, fileName));
  }
}

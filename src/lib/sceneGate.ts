export interface SceneConditions {
  width: number;
  reduced: boolean;
  saveData: boolean;
  webgl: boolean;
}

/** Adegan three.js hanya dimuat di layar lebar, tanpa permintaan hemat gerak atau data. */
export function shouldRunScene({ width, reduced, saveData, webgl }: SceneConditions): boolean {
  return width >= 768 && !reduced && !saveData && webgl;
}

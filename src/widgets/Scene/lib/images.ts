import digUrl from '../assets/bg-dig.png';
import skyUrl from '../assets/bg-sky.png';
import treeLitUrl from '../assets/bg-tree-lit.png';
import treeUrl from '../assets/bg-tree.png';
import spritesUrl from '../assets/sprites.png';

export interface SceneImages {
  tree: HTMLImageElement;
  treeLit: HTMLImageElement;
  dig: HTMLImageElement;
  sky: HTMLImageElement;
  sprites: HTMLImageElement;
}

export async function loadSceneImages(): Promise<SceneImages> {
  const [tree, treeLit, dig, sky, sprites] = await Promise.all(
    [treeUrl, treeLitUrl, digUrl, skyUrl, spritesUrl].map(loadImage),
  );
  return { tree, treeLit, dig, sky, sprites };
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Не загрузилась картинка ${url}`));
    image.src = url;
  });
}

import ball from './assets/ball.png';
import copy from './assets/copy.png';
import gift from './assets/gift.png';
import letter from './assets/letter.png';
import mitten from './assets/mitten.png';
import pencil from './assets/pencil.png';
import plane from './assets/plane.png';
import styles from './Icon.module.scss';

const ICONS = {
  ball: { src: ball, width: 34, height: 46 },
  copy: { src: copy, width: 30, height: 30 },
  gift: { src: gift, width: 30, height: 40 },
  letter: { src: letter, width: 30, height: 30 },
  mitten: { src: mitten, width: 30, height: 30 },
  pencil: { src: pencil, width: 30, height: 30 },
  plane: { src: plane, width: 30, height: 30 },
};

export type IconName = keyof typeof ICONS;

interface Props {
  name: IconName;
}

export function Icon({ name }: Props) {
  return <img {...ICONS[name]} className={styles.icon} alt="" />;
}

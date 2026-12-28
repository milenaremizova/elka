import gingerbread from './assets/gingerbread.png';
import heart from './assets/heart.png';
import mandarin from './assets/mandarin.png';
import night from './assets/night.png';
import ornament from './assets/ornament.png';
import snowflake from './assets/snowflake.png';
import star from './assets/star.png';
import taksa from './assets/taksa.png';
import styles from './ToyImage.module.scss';

// порядок как в TOYS
const IMAGES = [ornament, star, heart, taksa, snowflake, mandarin, night, gingerbread];

interface Props {
  kind: number;
  size?: 'sm' | 'lg';
  className?: string;
}

export function ToyImage({ kind, size = 'sm', className }: Props) {
  const classes = [styles.toy, styles[size], className].filter(Boolean).join(' ');
  return <img className={classes} src={IMAGES[kind]} alt="" />;
}

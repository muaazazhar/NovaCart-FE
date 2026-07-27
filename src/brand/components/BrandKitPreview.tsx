import type { ProductId } from '../identity';
import { BrandLogo } from '../logos/BrandLogo';
import { NovalithMark } from '../logos/NovalithMark';
import { NovaCartMark } from '../logos/NovaCartMark';
import { NovaFlowMark } from '../logos/NovaFlowMark';
import { NovaHireMark } from '../logos/NovaHireMark';
import { palette } from '../tokens/colors';
import styles from './BrandKitPreview.module.scss';

const PRODUCTS: ProductId[] = ['novalith', 'novacart', 'novaflow', 'novahire'];

const SWATCHES: Array<{ name: string; value: string }> = [
  { name: 'Primary', value: palette.primary },
  { name: 'Secondary', value: palette.secondary },
  { name: 'Accent', value: palette.accent },
  { name: 'Success', value: palette.success },
  { name: 'Warning', value: palette.warning },
  { name: 'Danger', value: palette.danger },
  { name: 'Background', value: palette.background },
  { name: 'Surface', value: palette.surface },
  { name: 'Border', value: palette.border },
  { name: 'Text', value: palette.textPrimary },
  { name: 'Muted', value: palette.textSecondary },
];

/**
 * Internal brand kit preview — useful for design QA.
 * Mount anywhere: <BrandKitPreview />
 */
export function BrandKitPreview() {
  return (
    <section className={styles.kit} aria-label="Novalith Labs brand kit">
      <header className={styles.header}>
        <BrandLogo product="novalith" withWordmark size={36} />
        <p className={styles.subtitle}>
          Shared identity for NovaCart, NovaFlow, and NovaHire
        </p>
      </header>

      <div className={styles.grid}>
        {PRODUCTS.map((product) => (
          <article key={product} className={styles.card}>
            <BrandLogo product={product} withWordmark size={32} />
            <div className={styles.marks}>
              {product === 'novalith' ? <NovalithMark size={40} /> : null}
              {product === 'novacart' ? <NovaCartMark size={40} /> : null}
              {product === 'novaflow' ? <NovaFlowMark size={40} /> : null}
              {product === 'novahire' ? <NovaHireMark size={40} /> : null}
              <BrandLogo product={product} size={40} color={palette.primary} />
            </div>
          </article>
        ))}
      </div>

      <div className={styles.swatches}>
        {SWATCHES.map((swatch) => (
          <div key={swatch.name} className={styles.swatch}>
            <span
              className={styles.chip}
              style={{ background: swatch.value }}
              aria-hidden
            />
            <span className={styles.swatchName}>{swatch.name}</span>
            <code className={styles.swatchValue}>{swatch.value}</code>
          </div>
        ))}
      </div>
    </section>
  );
}

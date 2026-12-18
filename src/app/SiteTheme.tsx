import { useSite } from '../features/site/hooks/useSite';
import { useLayoutEffect } from 'react';
import { defaults, palette } from './theme';

export function SiteTheme() {
  const site = useSite();
  const colors = site.data?.appearance;
  useLayoutEffect(() => {
    const style = document.documentElement.style;
    const tokens = palette(colors ?? defaults);
    for (const [key, value] of Object.entries(tokens)) style.setProperty(key, value);
    return () => {
      for (const key of Object.keys(tokens)) style.removeProperty(key);
    };
  }, [colors]);
  const logo = site.data?.front?.images?.logo;
  useLayoutEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const oldColor = meta?.content;
    if (meta) meta.content = palette(colors ?? defaults)['--color-night'];
    return () => {
      if (meta && oldColor) meta.content = oldColor;
    };
  }, [colors]);
  const icon = logo ? <link rel="icon" type="image/webp" href={'/api/v1/media/' + logo + '/image'} /> : null;
  return icon;
}

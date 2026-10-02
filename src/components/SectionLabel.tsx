import { Txt } from './Txt';

export function SectionLabel({ children }: { children: string }) {
  return <Txt variant="labelCaps" accessibilityRole="header" style={{ marginBottom: 4 }}>{children}</Txt>;
}

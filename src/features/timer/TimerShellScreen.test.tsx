import { render } from '@testing-library/react-native';

import App from '../../../App';
import { timerAutomationIds } from './automationIds';

describe('TimerShellScreen', () => {
  it('renders the shell screen with stable automation IDs', () => {
    const { getByTestId, getByText } = render(<App />);

    expect(getByTestId(timerAutomationIds.screen)).toBeTruthy();
    expect(getByTestId(timerAutomationIds.title).props.children).toBe('Meditation Timer');
    expect(getByTestId(timerAutomationIds.subtitle).props.children).toBe('Android-first Expo shell');
    expect(getByTestId(timerAutomationIds.statusCard)).toBeTruthy();
    expect(getByTestId(timerAutomationIds.bellAssetSummary)).toBeTruthy();
    expect(
      getByText('Single-screen shell with stable automation hooks and bundled bell assets.'),
    ).toBeTruthy();
  });
});
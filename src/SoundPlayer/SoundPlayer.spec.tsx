import { screen } from '@testing-library/react';
import { render } from 'vitest-browser-react';

import { useStore } from '../Store';

import Component from './SoundPlayer';

const sound = 'Meow sound';

const mockPlay = vi
  .spyOn(window.HTMLAudioElement.prototype, 'play')
  .mockImplementation(async () => {
    // Linter fix
  });

describe('SoundPlayer', () => {
  beforeEach(() => {
    useStore.setState(useStore.getInitialState(), true);
    mockPlay.mockClear();
  });

  it('should render', async () => {
    await render(<Component sound={sound} />);

    expect(screen.queryByLabelText(sound)).toBeInTheDocument();
  });

  it('should match snapshots', async () => {
    const { container } = await render(<Component sound={sound} />);

    expect(container.firstChild).toMatchSnapshot();
  });

  it('has child components', async () => {
    await render(<Component sound={sound} />);

    expect(screen.queryByLabelText(sound)).toBeInTheDocument();
    expect(screen.queryByTestId('audio-file')).toBeInTheDocument();
    expect(screen.queryByTestId('subtitles-file')).toBeInTheDocument();
  });

  it('should play sound on collision when sound is enabled', async () => {
    useStore.setState({
      flags: { isPaused: false, isPlayingSound: false, isSoundDisabled: false },
    });

    await render(<Component sound={sound} />);
    useStore.getState().dispatch({ type: 'COLLISION_TRIGGERED', payload: 'red' });

    expect(mockPlay).toHaveBeenCalled();
  });

  it('should not play sound on collision when sound is disabled', async () => {
    await render(<Component sound={sound} />);

    useStore.getState().dispatch({ type: 'COLLISION_TRIGGERED', payload: 'red' });
    expect(mockPlay).not.toHaveBeenCalled();
  });

  it('should listen to play and stop event of audi tag and update store accordingly', async () => {
    await render(<Component sound={sound} />);

    const audioElement = screen.getByLabelText(sound);

    audioElement.dispatchEvent(new Event('play'));
    expect(useStore.getState().flags.isPlayingSound).toBe(true);

    audioElement.dispatchEvent(new Event('ended'));
    expect(useStore.getState().flags.isPlayingSound).toBe(false);
  });
});

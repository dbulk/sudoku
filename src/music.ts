import type { Volume } from '@dbulk/game-shell';
import { Playlist } from './playlist.ts';

// By Purrple Cat. See CREDITS.md, which lists each one.
const TRACKS = [
  new URL('./assets/music/beach-resort.mp3', import.meta.url).href,
  new URL('./assets/music/disassociate.mp3', import.meta.url).href,
  new URL('./assets/music/foggy-window.mp3', import.meta.url).href,
  new URL('./assets/music/getting-a-haircut.mp3', import.meta.url).href,
  new URL('./assets/music/just-relax.mp3', import.meta.url).href,
  new URL('./assets/music/quiet-night.mp3', import.meta.url).href,
  new URL('./assets/music/road-trip.mp3', import.meta.url).href,
  new URL('./assets/music/the-golden-ratio.mp3', import.meta.url).href
];

/**
 * Plays the tracks in a random order. Each is only downloaded once it's about to play, so with the music off none are.
 *
 * They go through Web Audio, as iOS ignores the volume of an audio element, but are still
 * streamed by an element, as a decoded track takes tens of megabytes of memory.
 */
export class Music {
  private readonly volume: Volume;
  private readonly playlist = new Playlist(TRACKS, Math.random);
  private output: { context: AudioContext, gain: GainNode, element: HTMLAudioElement } | undefined;
  private playing = false;
  /** Tracks in a row that wouldn't load */
  private failures = 0;

  constructor (volume: Volume) {
    this.volume = volume;
  }

  /** Called from a click, as browsers only allow sound after one */
  unlock (): void {
    try {
      this.output ??= this.createOutput();
    } catch { /* No Web Audio here, so the game is silent */ }
    this.update();
  }

  setPlaying (playing: boolean): void {
    this.playing = playing;
    this.update();
  }

  /** Follows a change of volume */
  update (): void {
    if (this.output === undefined) {
      return;
    }
    const { context, gain, element } = this.output;
    const volume = this.volume.of('music');
    gain.gain.value = volume;
    if (!this.playing || volume === 0) {
      element.pause();
      return;
    }
    if (context.state !== 'running') {
      context.resume().catch(() => { }); // iOS also stops it for a call or another app
    }
    if (!element.hasAttribute('src')) {
      element.src = this.playlist.next();
    }
    element.play().catch(() => { });
  }

  /** Lets go of the browser's audio, for when the game leaves the page. The next unlock() starts it again. */
  close (): void {
    this.setPlaying(false);
    this.output?.context.close().catch(() => { });
    this.output = undefined;
  }

  private createOutput (): { context: AudioContext, gain: GainNode, element: HTMLAudioElement } {
    const context = new AudioContext();
    const gain = new GainNode(context);
    gain.connect(context.destination);
    const element = new Audio();
    element.crossOrigin = 'anonymous'; // Web Audio silences files from another site without it
    new MediaElementAudioSourceNode(context, { mediaElement: element }).connect(gain);
    const next = (): void => {
      element.src = this.playlist.next();
      this.update();
    };
    element.addEventListener('playing', () => { this.failures = 0; });
    element.addEventListener('ended', next);
    element.addEventListener('error', () => {
      this.failures++;
      if (this.failures < TRACKS.length) { // or they're all missing, or the player is offline
        next();
      }
    });
    return { context, gain, element };
  }
}

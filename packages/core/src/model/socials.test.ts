import { describe, expect, it } from 'vitest';
import { EMPTY_SOCIALS, parseSocialHandle, socialDraft, socialsSchema, socialUrl } from './index';

describe('parseSocialHandle', () => {
  it('takes a bare handle or one with @', () => {
    expect(parseSocialHandle('x', 'samplefx')).toBe('samplefx');
    expect(parseSocialHandle('x', ' @samplefx ')).toBe('samplefx');
    expect(parseSocialHandle('instagram', 'sample.fx')).toBe('sample.fx');
  });

  it('reads the handle out of a pasted profile link', () => {
    expect(parseSocialHandle('x', 'https://x.com/samplefx')).toBe('samplefx');
    expect(parseSocialHandle('x', 'twitter.com/samplefx?s=21')).toBe('samplefx');
    expect(parseSocialHandle('instagram', 'https://www.instagram.com/sample.fx/')).toBe('sample.fx');
    expect(parseSocialHandle('youtube', 'https://m.youtube.com/@SampleFX/videos')).toBe('SampleFX');
    expect(parseSocialHandle('tradingview', 'https://www.tradingview.com/u/samplefx/')).toBe('samplefx');
    expect(parseSocialHandle('tradingview', 'uk.tradingview.com/u/samplefx/#published-scripts')).toBe('samplefx');
  });

  it('takes a Discord server invite or a profile link, never a bare username', () => {
    expect(parseSocialHandle('discord', 'https://discord.gg/onlyroi')).toBe('onlyroi');
    expect(parseSocialHandle('discord', 'discord.com/invite/aB3-xY')).toBe('aB3-xY');
    expect(parseSocialHandle('discord', 'https://discord.com/users/123456789012345678')).toBe('123456789012345678');
    expect(parseSocialHandle('discord', 'samplefx')).toBeUndefined();
    expect(parseSocialHandle('discord', 'https://discord.com/channels/1/2')).toBeUndefined();
  });

  it('is null when the field is cleared', () => {
    expect(parseSocialHandle('youtube', '   ')).toBeNull();
  });

  it('refuses another site, a channel id or a handle the network would not allow', () => {
    expect(parseSocialHandle('x', 'https://evil.example/samplefx')).toBeUndefined();
    expect(parseSocialHandle('instagram', 'https://x.com/samplefx')).toBeUndefined();
    expect(parseSocialHandle('youtube', 'https://youtube.com/channel/UC123')).toBeUndefined();
    expect(parseSocialHandle('x', 'far_too_long_for_x_handles')).toBeUndefined();
    expect(parseSocialHandle('x', 'javascript:alert(1)')).toBeUndefined();
    expect(parseSocialHandle('tradingview', 'https://www.tradingview.com/chart/abc/')).toBeUndefined();
    expect(parseSocialHandle('tradingview', 'https://tradingview.com.evil.example/u/samplefx/')).toBeUndefined();
  });
});

describe('socials', () => {
  it('builds each address itself from the handle', () => {
    expect(socialUrl('x', 'samplefx')).toBe('https://x.com/samplefx');
    expect(socialUrl('instagram', 'sample.fx')).toBe('https://www.instagram.com/sample.fx/');
    expect(socialUrl('youtube', 'SampleFX')).toBe('https://www.youtube.com/@SampleFX');
    expect(socialUrl('tradingview', 'samplefx')).toBe('https://www.tradingview.com/u/samplefx/');
    expect(socialUrl('discord', 'onlyroi')).toBe('https://discord.gg/onlyroi');
    expect(socialUrl('discord', '123456789012345678')).toBe('https://discord.com/users/123456789012345678');
  });

  it('stores handles only, and fills a network left out with null', () => {
    expect(socialsSchema.parse({ x: 'samplefx' })).toEqual({ ...EMPTY_SOCIALS, x: 'samplefx' });
    expect(socialsSchema.safeParse({ x: 'https://x.com/samplefx' }).success).toBe(false);
  });
});

describe('socialDraft', () => {
  it('reads back as the same handle it was made from', () => {
    for (const [network, handle] of [
      ['x', 'samplefx'],
      ['tradingview', 'samplefx'],
      ['discord', 'onlyroi'],
      ['discord', '123456789012345678'],
    ] as const) {
      expect(parseSocialHandle(network, socialDraft(network, handle))).toBe(handle);
    }
    expect(socialDraft('discord', 'onlyroi')).toBe('discord.gg/onlyroi');
  });
});

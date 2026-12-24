import { JSDOM } from 'jsdom';
import dotenv from 'dotenv';
import { ManagedError } from './utils.js';

// Populate configuration
dotenv.config({ quiet: true });

const getUrl = (year, day, path) => ['', year, 'day', day, path].filter(value => value != null).join('/');

const headers = {
  Cookie: `session=${process.env.SESSION_COOKIE}`,
  // Include link to the projejct repo as user agent
  // https://www.reddit.com/r/adventofcode/comments/z9dhtd/please_include_your_contact_info_in_the_useragent/
  'User-Agent': 'https://github.com/bponomarenko/adventofcode',
};

const request = async (path, options = {}) => {
  const response = await fetch(new URL(path, 'https://adventofcode.com/'), {
    ...options,
    headers,
  });
  const data = await response.text();

  if (!response.ok) {
    const error = new Error(`Request failed with status code ${response.status}`);
    error.response = { status: response.status, data };
    throw error;
  }

  return { data };
};

export const getInput = (year, day) => request(getUrl(year, day, 'input'));

export const submitAnswer = async (year, day, level, answer) => {
  const { data } = await request(getUrl(year, day, 'answer'), {
    method: 'POST',
    body: new URLSearchParams({ level, answer }),
  });

  // Parse returned html to get response back
  const dom = new JSDOM(data);
  // Get text content from the first text node, so we won't include <a> text
  const responseText = dom.window.document.querySelector('main article p')?.childNodes?.[0]?.textContent;

  if (responseText.includes("That's the right answer")) {
    // Successfully solved!
    return { success: true };
  }

  if (responseText.startsWith("You don't seem to be solving the right level")) {
    // Was solved already
    return { alreadySolved: true };
  }

  if (day === 25 && level === 2) {
    // This was the last puzzle
    const asideText = dom.window.document.querySelector('main article p.aside')?.childNodes?.[0]?.textContent;
    if (asideText?.startsWith('Congratulations!')) {
      return { success: true };
    }
  }
  // Any other response is an errors
  throw new ManagedError(responseText || data);
};

export const getPuzzleHtml = async (year, day) => {
  const { data } = await request(getUrl(year, day));
  return data;
};

export const getLeaderboardHtml = async year => {
  const { data } = await request(`/${year}/leaderboard/private/view/${process.env.LEADERBOARD_ID}`);
  return data;
};

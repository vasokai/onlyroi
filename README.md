<p align="center">
  <a href="https://onlyroi.app">
    <img src="docs/readme/banner.png" alt="Only ROI. Know your real prop firm return." width="100%" />
  </a>
</p>

<p align="center">
  A free browser extension that shows what prop firms have really paid you:<br />
  challenge fees out, payouts in, and what is left.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/price-free-07e88a?style=flat-square&labelColor=0b0f0d" alt="Free" />
  <img src="https://img.shields.io/badge/account-none-07e88a?style=flat-square&labelColor=0b0f0d" alt="No account" />
  <img src="https://img.shields.io/badge/your%20data-stays%20in%20your%20browser-07e88a?style=flat-square&labelColor=0b0f0d" alt="Your data stays in your browser" />
  <img src="https://img.shields.io/badge/version-0.2.1-07e88a?style=flat-square&labelColor=0b0f0d" alt="Version 0.2.1" />
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/only-roi/penlnbokhcfmffcaoeinmfcbmnafhfbk"><img src="https://img.shields.io/badge/Add%20to%20Chrome-Chrome%20Web%20Store-07e88a?style=for-the-badge&logo=googlechrome&logoColor=white&labelColor=0b0f0d" alt="Add Only ROI to Chrome from the Chrome Web Store" /></a>
  <a href="https://discord.gg/N4wVHPfJ9g"><img src="https://img.shields.io/badge/Discord-Join%20the%20community-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="Join the Only ROI community on Discord" /></a>
  <a href="https://x.com/vasil_ai"><img src="https://img.shields.io/badge/Follow-%40vasil__ai-000000?style=for-the-badge&logo=x&logoColor=white" alt="Follow @vasil_ai on X" /></a>
  <a href="https://onlyroi.app"><img src="https://img.shields.io/badge/Website-onlyroi.app-07e88a?style=for-the-badge&labelColor=0b0f0d" alt="The Only ROI website, onlyroi.app" /></a>
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#supported-browsers">Browsers</a> ·
  <a href="#supported-firms">Firms</a> ·
  <a href="#the-official-version">Official version</a> ·
  <a href="#ask-your-ai-about-your-own-results">Ask your AI</a> ·
  <a href="#your-data">Your data</a> ·
  <a href="#community">Community</a>
</p>

<p align="center">
  <img src="docs/readme/overview.jpg" alt="The dashboard: net profit, payouts, fees, pass rates and results by month" width="100%" />
</p>

## What it does

Only ROI reads your results from each firm's own dashboard while you are signed in, and keeps them in your browser. There is no account, and no Only ROI server holding your data.

- **Reads your history for you.** Open a firm's dashboard, press Sync, and your challenges, fees, payouts and trades are read from the page.
- **Adds it up across firms.** Net profit, ROI, pass rates for each phase, results by month, and a table for every challenge, payout and trade.
- **Keeps it on your computer.** Everything is stored in the browser's own storage. Nothing is uploaded.
- **Exports one file.** Every challenge, fee, payout and trade from every firm as one spreadsheet, to open in Excel or keep as a backup. The same file restores it in another browser.
- **Lets you ask your AI.** Attach that file to the AI you already use and ask in plain words: your real ROI, your pass rate by phase, which weekday costs you most, or a simulation of every trade as one personal account.

<table>
  <tr>
    <td width="50%">
      <img src="docs/readme/challenges.jpg" alt="Every challenge with its fee and result" />
      <p align="center"><b>Challenges</b><br />Each one with its fee, how far it got and what it made.</p>
    </td>
    <td width="50%">
      <img src="docs/readme/payouts.jpg" alt="Every payout by firm and account" />
      <p align="center"><b>Payouts</b><br />Every payout, by firm and account.</p>
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <img src="docs/readme/trades.jpg" alt="Trade history with win rate and a breakdown by symbol" />
      <p align="center"><b>Trades</b><br />Win rate, profit factor and a breakdown by symbol, weekday and hour, across all your prop firms.</p>
    </td>
  </tr>
</table>

<sub>The figures in these pictures belong to a made-up sample trader.</sub>

## Ask your AI about your own results

<p align="center">
  <img src="docs/readme/ask-ai.jpg" alt="A chat with an AI: the exported file is attached, the trader asks for an equity curve and a simulation of every trade as one personal account, and the AI answers with the result and a chart" width="100%" />
</p>

Export your whole history from **Settings → Your data** and attach the file to Claude, ChatGPT, Cursor, Grok or whichever assistant you use. The file holds your overview, each month, each challenge, each firm, every payout and every trade, so you can ask for things the dashboard does not show:

- "What is my real ROI across every firm?"
- "Draw an equity curve and simulate every trade as one personal account starting with $10,000."
- "What would my phase 1 pass rate be under another firm's rules?"
- "Which symbol and which weekday lose me the most?"

Nothing is connected to Only ROI for this. The file leaves your computer only when you attach it to a chat yourself, and that assistant's own terms then apply to it.

## Supported browsers

<table>
  <tr>
    <th align="left" width="220">Browser</th>
    <th align="left">How to install</th>
    <th align="left" width="130">Updates itself</th>
    <th align="left" width="110">State</th>
  </tr>
  <tr>
    <td><img src="docs/readme/browsers/chrome.svg" width="22" align="top" alt="" />&nbsp; <b>Chrome</b></td>
    <td><a href="https://chromewebstore.google.com/detail/only-roi/penlnbokhcfmffcaoeinmfcbmnafhfbk">Chrome Web Store</a>, or a <a href="https://github.com/vasokai/onlyroi/releases/latest">release zip</a></td>
    <td>From the store</td>
    <td>Supported</td>
  </tr>
  <tr>
    <td><img src="docs/readme/browsers/brave.svg" width="22" align="top" alt="" />&nbsp; <b>Brave, Edge</b></td>
    <td>The same package as Chrome</td>
    <td>From the store</td>
    <td>Supported</td>
  </tr>
  <tr>
    <td><img src="docs/readme/browsers/firefox.svg" width="22" align="top" alt="" />&nbsp; <b>Firefox</b></td>
    <td>Firefox Add-ons</td>
    <td>Yes</td>
    <td>Coming soon</td>
  </tr>
  <tr>
    <td><img src="docs/readme/browsers/safari.svg" width="22" align="top" alt="" />&nbsp; <b>Safari</b></td>
    <td>Mac App Store</td>
    <td>Yes</td>
    <td>Coming soon</td>
  </tr>
</table>

Firefox and Safari are built from the same code and are coming soon. Their listings will be linked here and from [onlyroi.app](https://onlyroi.app).

## Supported firms

<table>
  <tr>
    <th align="left" width="280">Firm</th>
    <th align="left" width="120">Market</th>
    <th align="left">State</th>
  </tr>
  <tr><td><img src="packages/assets/src/firm-logos/tradeify.png" width="20" align="top" alt="" />&nbsp; Tradeify</td><td>CFD</td><td>Verified</td></tr>
  <tr><td><img src="packages/assets/src/firm-logos/alpha-capital.png" width="20" align="top" alt="" />&nbsp; Alpha Capital</td><td>CFD</td><td>Verified</td></tr>
  <tr><td><img src="packages/assets/src/firm-logos/blueguardian.png" width="20" align="top" alt="" />&nbsp; Blue Guardian</td><td>CFD</td><td>Verified</td></tr>
  <tr><td><img src="packages/assets/src/firm-logos/e8markets.png" width="20" align="top" alt="" />&nbsp; E8 Markets</td><td>CFD</td><td>Verified</td></tr>
  <tr><td><img src="packages/assets/src/firm-logos/ftmo.png" width="20" align="top" alt="" />&nbsp; FTMO</td><td>CFD</td><td>Verified</td></tr>
  <tr><td><img src="packages/assets/src/firm-logos/fundednext.png" width="20" align="top" alt="" />&nbsp; FundedNext</td><td>CFD</td><td>Verified</td></tr>
  <tr><td><img src="packages/assets/src/firm-logos/fundedtradermarkets.png" width="20" align="top" alt="" />&nbsp; Funded Trader Markets</td><td>CFD</td><td>Verified</td></tr>
  <tr><td><img src="packages/assets/src/firm-logos/maven.png" width="20" align="top" alt="" />&nbsp; Maven Trading</td><td>CFD</td><td>Verified</td></tr>
  <tr><td><img src="packages/assets/src/firm-logos/the5ers.png" width="20" align="top" alt="" />&nbsp; The5ers</td><td>CFD</td><td>Beta</td></tr>
  <tr><td><img src="packages/assets/src/firm-logos/breakout.png" width="20" align="top" alt="" />&nbsp; Breakout</td><td>Perps</td><td>Verified</td></tr>
  <tr><td><img src="packages/assets/src/firm-logos/myfundedperps.png" width="20" align="top" alt="" />&nbsp; MyFundedPerps</td><td>Perps</td><td>Verified</td></tr>
  <tr><td><img src="packages/assets/src/firm-logos/vest-markets.png" width="20" align="top" alt="" />&nbsp; Vest Markets</td><td>Perps</td><td>Verified</td></tr>
</table>

**Verified** means the numbers were checked against a real account. **Beta** means the importer is written from the firm's pages and has not yet been checked against one; say so if a figure looks wrong.

## Install

### From a browser store

The simplest way, and the only one that updates itself.

- **Chrome, Brave, Edge:** [Only ROI on the Chrome Web Store](https://chromewebstore.google.com/detail/only-roi/penlnbokhcfmffcaoeinmfcbmnafhfbk)
- **Firefox and Safari:** coming soon.

### <img src="docs/readme/browsers/chrome.svg" width="18" alt="" /> Chrome, Brave and Edge, from a release zip

1. Open the [latest release](https://github.com/vasokai/onlyroi/releases/latest) and, under **Assets**, download `onlyroiextension-<version>-chrome.zip`.
2. Unzip it. Keep the folder somewhere permanent: the browser loads the extension from it every time it starts.
3. Open `chrome://extensions` (`brave://extensions`, `edge://extensions`).
4. Turn on **Developer mode**, top right.
5. Click **Load unpacked** and choose the unzipped folder.
6. Pin Only ROI from the puzzle-piece menu in the toolbar, then click its icon.

An extension installed this way does not update itself. To update, download the new zip, replace the folder's contents, and press the reload arrow on the extension's card.

### <img src="docs/readme/browsers/firefox.svg" width="18" alt="" /> Firefox: coming soon

The Firefox build is in this repository and is not listed on Firefox Add-ons yet. Firefox only installs an extension permanently when Mozilla has signed it, so there is nothing to download until the listing is up.

### <img src="docs/readme/browsers/safari.svg" width="18" alt="" /> Safari: coming soon

A Safari extension ships inside a Mac app, so there is no zip to load. The Xcode project is in `apps/extension/safari`, and the App Store listing is not up yet.

## The official version

Only ROI is made and published by Vasil Ivanov. The only official copies are the [Chrome Web Store listing](https://chromewebstore.google.com/detail/only-roi/penlnbokhcfmffcaoeinmfcbmnafhfbk), the ones linked from [onlyroi.app](https://onlyroi.app), and the releases of this repository.

An extension like this runs on your prop firm's dashboard while you are signed in, so a changed copy could read your session or your results and send them somewhere. Before you install anything called Only ROI, check three things:

- **Where it came from:** the [Chrome Web Store listing](https://chromewebstore.google.com/detail/only-roi/penlnbokhcfmffcaoeinmfcbmnafhfbk), a link on onlyroi.app, or this repository's Releases page. Not a link from a message, a comment or another site.
- **What it asks for:** access to the prop firms' sites listed above and nothing else. A copy that asks to read all your sites, or any other site, is not ours.
- **Who published it:** the store listing names Vasil Ivanov as the publisher.

The recorder described under [Helping to add a firm](#helping-to-add-a-firm) is the one exception to the second point. It is a separate build, it comes only from this repository's Releases page, and it asks to read one more site at a time, when you choose the tab to record.

If you find a copy somewhere else, say so on [Discord](https://discord.gg/N4wVHPfJ9g).

## Using it

1. Click the Only ROI icon. The panel opens beside the page.
2. Press **Connect prop firm** and pick your firm. Its dashboard opens in a tab.
3. Sign in there as you always do. Only ROI never sees your password.
4. Press **Sync** in the panel. It fills with your results as they are read.

## Your data

- **Where it is:** in this browser, on this computer. Clearing the browser's site data, or removing the extension, deletes it.
- **Back it up:** Settings → Your data → Export. Do this before clearing browser data or moving to another computer.
- **What is never kept:** your firm password, payment details, wallet addresses and contact details. Each importer keeps only a fixed list of fields and drops the rest.
- **What runs on a firm's site:** a small script loads on the supported dashboards so that a sync can use your signed-in session. It keeps that in the page's memory, reads no results until you sync, and stores no session.
- **Checking it yourself:** the extension asks for access to the firms' sites only. It has no permission to contact an Only ROI server, which you can see on its details page in `chrome://extensions`.

## What is in this repository

| Path                                                    | What it is                                               |
| ------------------------------------------------------- | -------------------------------------------------------- |
| `apps/extension`                                        | The browser extension (Chrome, Firefox, Safari)          |
| `packages/importers`                                    | One folder per firm: what is read from its pages and how |
| `packages/dashboard`                                    | The dashboard pages                                      |
| `packages/core`                                         | The data model and the sums                              |
| `packages/store`                                        | Storage in the browser, and the export and restore file  |
| `packages/ui`                                           | Shared interface parts                                   |
| `packages/certificate`                                  | The shareable certificate picture                        |
| `packages/assets`, `packages/tokens`, `packages/config` | Logos, the colour theme and shared tool settings         |

## Community

- **Discord:** [join the Only ROI community](https://discord.gg/N4wVHPfJ9g) to ask a question, report a problem or ask for a firm.
- **X:** [@vasil_ai](https://x.com/vasil_ai), who builds it, posts what is new.

### Reporting a problem

Firms change their sites, and an importer can break when they do. If a sync fails or a number looks wrong, say on Discord which firm it was and what you expected to see. Never send a password, a session token or a screenshot that shows either.

### Helping to add a firm

An importer can only be written from a real account's dashboard, and nobody has an account at every firm. If you trade with a firm that is not in the list, futures firms above all, and your account has challenges, a trade history and at least one payout, you can record what its dashboard loads and send that.

1. Download `onlyroi-recorder-<version>.zip` from this repository's **Releases** page and load it the same way as the extension. It is a separate build named **Only ROI Recorder**, made only for this.
2. Open your firm's dashboard, and its trading terminal if it has one, and sign in as you always do.
3. Click the recorder's icon and press **Record this tab**. The browser asks whether the recorder may read that one site, and the tab is loaded again. Then open each page that shows your results. A checklist ticks off accounts, purchases, trade history and payouts as they are seen.
4. Press **Stop recording**. You are shown the whole file and every word left readable in it, and can hide any of those words before you save it.
5. Post the file on Discord and say which firm it is.

What the file holds: the addresses your firm's pages call, what was asked and what came back, with the shape, statuses, dates and amounts left in, and the names of the headers and stored entries the firm uses to keep you signed in.

What is never recorded: your login session, your cookies, and the value of any header. Fields that hold a password or a token are dropped. Names, emails, phone numbers and addresses are taken out wherever they are recognised, and account numbers and ids are swapped for made-up ones. No automatic rule catches everything, which is why you are shown the whole file first: if anything about you is still in it, do not send it.

Pull requests are not accepted, so this is how the list of firms grows.

## Licence

Copyright © Vasil Ivanov. All rights reserved.

The source is published so that anyone can read it and check what the extension does. It is not open source: you may not copy, modify, redistribute or republish it, in whole or in part. Pull requests are not accepted.

Flags, icons and fonts from other projects keep their own licences, listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Only ROI is not affiliated with any prop firm. Firm and browser names and logos belong to their owners and are shown only to say what the extension works with.

---
layout: post
locale: en
page_key: blog
title: I made anydocs just to open a text file
description: An Android app that started with files that would not open and grew to include Markdown previews, search and editing that preserves the original.
category: Making
date: 2026-10-21 18:39:00 +0900
last_modified_at: 2026-12-24 02:12:31 +0900
permalink: /en/blog/anydocs/
language_url: /blog/anydocs/
alternate_ko: /blog/anydocs/
alternate_en: /en/blog/anydocs/
tags:
  - android
  - product-design
  - google-play
---

Opening a single file on Android was often harder than I expected.

It was clearly a text file, yet finding an app to open it could be awkward, and sometimes having no file extension stopped me before I could even read it.

Whether it was a note, a log or a configuration file, I only needed to read the text inside.

So I made a small app for my own convenience.

I called it `anydocs`.

<p class="article-question">If a file contains text, why shouldn't I be able to open it regardless of its extension?</p>

## Opening files without extensions

anydocs is a text and Markdown reader for Android.

What matters is whether the contents are text, rather than the file's name.

It can display the source of files such as `.log`, `.json`, `.html`, `.js` and `.yaml`, as well as `.txt` files.

Files without extensions, including `README`, `LICENSE` and `Dockerfile`, can also be selected from inside the app.

**In simple terms: a file does not need to end in `.txt` for the app to read the text inside it.**

The app does not restrict opening files to a fixed list of extensions.

That does not mean it can turn non-text contents, such as photos or compressed files, into readable documents.

Despite having docs in its name, it is not a viewer for Word, Excel, PowerPoint, HWP or PDF files.

I started by keeping its scope focused on reading text comfortably.

## Pick a file and start reading

The folder-shaped open button brings up Android's file picker.

If the file manager supports it, you can also choose anydocs as the app to open a file or send one through another app's share menu.

If anydocs does not appear among the available apps, you can select the file from inside anydocs instead.

You can adjust small text and enable word wrap to fit long lines to the screen.

Turn wrapping off when you want to preserve the shape of lines in code or logs.

If an icon is unclear, press and hold it to see the function's name.

App guidance appears in Korean on phones set to Korean and defaults to English for other languages.

It does not translate the document's contents or its filename.

## Read Markdown as a document

You can read Markdown as source text or switch to a document view with distinct headings and lists.

**In simple terms: Markdown is a text document format that uses symbols to mark headings and emphasis.**

The Markdown button next to the filename displays headings, lists, quotes, tables, checklists and code blocks in a readable layout.

Press the same button again to return to the source and restore your reading position.

The conversion happens on the phone without sending the document over the internet.

Images appear as their descriptions rather than actual pictures, and the app does not execute HTML or JavaScript.

Web links open in an external browser when you tap them.

If a document is too large or complex to convert comfortably, you can still read its source text.

## Find what you need in a long document

Searching is faster than scrolling from beginning to end when a document is long.

Enter text to search the entire document, then use the arrows to move between previous and next matches.

Use the `Aa` button when you need a case-sensitive search.

Line numbers help distinguish the original lines, and the go-to-line button lets you enter a line number directly.

Even when wrapping makes one line look like several on screen, it keeps the same original line number.

Starting a search from the formatted Markdown view returns to the source to find the matching text.

Large text is read in pages, without putting the entire document on screen at once.

Searching all of a large file can still take time.

## When text looks wrong or JSON is one long line

If Korean text appears as unexpected symbols, you can try changing the encoding.

**In simple terms: encoding determines which characters stored data represents, so the right choice is necessary to read Korean text correctly.**

Automatic selection is the default, and you can choose `CP949` or `EUC-KR` manually for older Korean files when needed.

If the file has no encoding marker at the beginning, automatic selection defaults to `UTF-8`.

If JSON is packed into one long line, use the JSON formatting button.

**In simple terms: JSON stores names paired with values, and formatting adds line breaks and indentation to make that structure easier to read.**

You can switch back from the formatted view to the source.

Neither the Markdown preview nor JSON formatting changes the original file.

## Make it easier to return

Tap the star before the title to favorite a file you read often.

The recent-files list lets you reopen recent documents and favorites.

The app also remembers the reading position and encoding for each file.

While the app is visible, it reloads a file when the provider reports a change or its size or modification time changes.

Some apps do not provide that information, so I kept a refresh button for reloading manually.

If a file moves or its access permission expires, you must select it again even if it remains in the recent list.

## From reading to editing, while preserving the original

After building the reader, I added a way to edit and save short notes or parts of configuration files.

Saving an edited copy lets you choose a location and name in Android's file picker instead of overwriting the original.

The new file uses `UTF-8` and opens in the app after saving.

Editing is limited to roughly one million characters, while larger documents can use the existing reading features.

Editing is available starting with `1.5.0`, which is publicly available on Google Play.

You can also edit a Markdown file's source and save it as a new file.

If the editing menu is missing, update the app through Google Play.

## Boundaries a document reader should keep

Once the app could open source code, I also thought about whether the code inside a document might run.

Opening a `.js` or `.html` file displays its contents as text without executing the file's code.

The Markdown view also blocks JavaScript execution and loading external images or resources.

**In simple terms: the app shows the instructions written in a document rather than following them.**

To avoid overwhelming the phone with large documents, conversion and JSON formatting have size and complexity limits, and temporary-file creation stops when storage space is too low.

I kept the source readable where possible even when those limits prevent a formatted view.

## Releasing it as a free app

anydocs is free, requires no account or subscription, and supports Android 8.0 or later.

Document contents are not uploaded to a developer server or included in advertising requests.

Temporary display files and settings such as recent files, favorites and reading positions stay on the device.

The app uses one bottom banner ad, and the privacy policy explains advertising and consent separately from document processing.

You can find the app on [Google Play](https://play.google.com/store/apps/details?id=com.babypaunch.anydocs) and read about its data handling in the [privacy policy](/en/policies/anydocs/privacy/).

I did not set out to support a large collection of document formats.

I started because I wanted to open a text file easily on my own phone.

I hope anydocs can be a small help to anyone who has run into the same problem.

<hr>

### <code>October 21, 2026</code> update: Markdown editing is publicly available too

I checked Google Play Console and confirmed that `1.5.0`, version code `15`, was published to production on October 13, 2026, and is currently available in 178 countries and regions with a `100%` rollout.

Open a `.md` document, use the text-editing button to change the source of its headings, lists or body, then save it as another file.

Edited copies use `UTF-8`, with the same separation from the original and an editing limit of roughly one million characters.

<hr>

### <code>December 22, 2026</code> update: Why I kept two lines in view when skipping ahead by 15

If I start on line 1 and move ahead 15 lines, I want to pick up at line 16.

But I want the screen to start at line 14.

Sometimes I just need a glance at how the previous sentence ended, and scrolling back up to do that gets old.

I’m trying this out on my phone with a test build of `anydocs 1.9.5` that I haven’t submitted to Google Play yet.

#### When one line takes up three

I got tired of hunting down a separate file for each chapter, so I made it possible to read the text files in a ZIP in order.

When I reopen the app, it takes me back to the last chapter with the line I was reading highlighted.

At first, each swipe moved the text by a fraction of the screen height, so changing the font size changed how many lines I skipped.

I added a setting for the number of lines per swipe, but long sentences still made me fall short.

When a single line wrapped onto three lines on my phone, the app counted it as three.

Now a line in the original file counts as one line, however large I make the text.

Reading mode always keeps a line highlighted, and if I tap a different line, the next swipe counts from there.

Say I set each swipe to move ahead 15 lines and leave two lines visible above the highlight.

Starting on line 1, my first swipe puts line 14 at the top and highlights line 16.

The next swipe counts 15 lines from line 16, putting line 29 at the top and highlighting line 31.

Now I can check the previous sentence just by glancing up two lines.

You can keep anywhere from zero to five lines in view above the highlight.

#### What happens if I lift my finger now?

Swiping up or down moves through the text by line, and swiping left or right changes chapters.

It bothered me that I had to lift my finger to find out whether I’d swiped far enough.

So I added a blue line that turns thick and green once I’ve swiped 30% of the height or width of the reading area.

Lifting my finger while the line is green completes the swipe.

If I change my mind, I can slide my finger back until the line turns blue and lift it to cancel.

#### Keeping the things I use most within reach

I can now star a chapter I want to revisit and open it directly without digging through the ZIP again.

I don’t have to reopen that chapter just to remove it from my favorites, either.

In Recent Files and Favorites, I can tap the trash icon to the right of a title and confirm the removal.

The original file and my reading position stay intact.

To free up space on the toolbar, I moved word wrap, bold text, line numbers and the privacy policy into Settings.

I also wanted to change the language of the app’s menus without changing the language of my whole phone.

The app starts in English, and I can tap the flag in the upper right to switch between English and Korean.

<hr>

### <code>December 24, 2026</code> update: Why I went back to a percentage of the screen

**Version 1.9.6 is the final version of anydocs.**

Last time, I tried turning 15 lines of the original text at a time. Fifteen lines of short dialogue fit on one screen, but with larger type or long sentences wrapping onto several lines, they could easily fill more than a screen.

So I went back to measuring each turn as a percentage of the reading area’s height. The default is 90%, adjustable from 1% to 100%.

I kept the option to glance back at the previous sentence. Each turn highlights where to pick up reading near the top of the screen, with room for up to five lines above it.

Page turns now carry you smoothly through long chapters. When you reopen a chapter, you’ll see your highlighted line and the lines above it again.

<p class="article-summary"><strong>In one line:</strong> A simple Android app that makes text files easy to open, even without a file extension. It can also edit Markdown files.</p>

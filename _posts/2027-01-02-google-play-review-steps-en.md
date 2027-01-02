---
layout: post
locale: en
page_key: blog
title: "I had the ratings, so why was the submit button still disabled? (Part 2)"
description: "I sent 14 changes for Solipet while two items held up Art Of Jigsaw. Here’s how the Google Play review process unfolded for each game."
category: Making
date: 2027-01-02 13:45:02 +0900
permalink: /en/blog/google-play-review-steps/
language_url: /blog/google-play-review-steps/
alternate_ko: /blog/google-play-review-steps/
alternate_en: /en/blog/google-play-review-steps/
tags:
  - android
  - google-play
  - product-design
---

The last button I clicked for Solipet on Google Play said “Send 14 changes for review.”

There was a similar button in the next tab for Art Of Jigsaw.

That one was gray.

<p class="article-question">Both games had content ratings, so why could I submit only one?</p>

[The jigsaw puzzle’s high age rating from Part 1](/en/blog/jigsaw-age-rating/) might seem like the obvious explanation.

When I clicked “View issues,” the two remaining items were “Target audience and content” and “Data safety.”

## Rated Everyone, designed for ages 13 and up

Solipet received an all-ages rating in Korea, and I selected ages 13 and up as its target audience.

The questions sound so similar that it’s easy to wonder whether the two ages have to match.

For the content rating, I described what players see and do in the game.

For the target audience, I identified the people I had in mind when I made it.

[Google Play’s guidance](https://support.google.com/googleplay/android-developer/answer/9859655?hl=en) explains that apps targeting children also have to comply with the Families policies.

## The gray button led back to sign-in

You can open Solipet and deal the cards without an account.

In Art Of Jigsaw, you have to sign in with Google before you can choose a picture.

That’s where the reviewer starts too.

I wrote instructions in English to keep the first picture and the default 50 pieces, start a puzzle, and drag a piece from the tray onto the board.

To follow those instructions, the reviewer first needs a way past the sign-in screen.

[Google’s review access instructions](https://support.google.com/googleplay/android-developer/answer/15748846?hl=en) require account details and instructions even when an app uses Google Sign-In.

If every sign-in sends a prompt to my phone, a reviewer in another time zone could be left waiting for me.

That’s where I paused to arrange a dedicated review account that works without a separate verification prompt.

## Two open items pointed to one first step

I had filled in 11 data types for the puzzle’s Data safety form, covering Google Sign-In, museum searches, and ads.

Even at the fifth and final preview step, I couldn’t save the completed form.

I followed the prompt to specify an age group and landed on another prompt asking me to complete the sign-in details first.

**For this app, the order was sign-in details → target audience → data safety → submission.**

I saved the answers as a draft.

## What happened after I selected every country

For both games I selected all 177 countries and regions plus “Rest of world.”

The puzzle’s rating results said Korea required additional approval from the Game Rating and Administration Committee (GRAC), while Saudi Arabia refused classification.

Even after I get the submit button working, I’ll still need to check availability in those two markets.

On January 2, 2027, Solipet finished the automated checks and the console confirmed that the changes were under review.

As I write this, Solipet is under review and the jigsaw puzzle is still awaiting submission.

For my next game with sign-in, I’ll start by checking whether someone new can play the first round without my help.

<p class="article-summary"><strong>In one line</strong> My first test for review readiness is whether the reviewer can place that first piece.</p>

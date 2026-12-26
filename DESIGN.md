# Firsthand design rules

Firsthand: you send a link, someone records their screen, you get the video.
Guests use it once, so every screen must be clear in 3 seconds.
Feel: friendly, calm, direct.

## Colours
- mint      #BFE8C8  large areas that say what is happening, "New" tags
- mint-soft #E3EFE6  thumbnail backgrounds
- ink       #17301F  text and main buttons
- muted     #4C5F52  secondary text (class: `text-muted-foreground`, the shadcn name)
- line      #D5DDD7  thin dividers
- white     #FFFFFF  areas for reading and clicking
- record    #D92D20  ONLY the small dot while recording

## Type
Font: Bricolage Grotesque, weights 400, 500, 600.
- Page title: clamp(36px, 4.6vw, 60px), weight 600, line-height 1.06, letter-spacing -0.025em
- Big moment ("Anna has it now"): clamp(44px, 6.4vw, 84px), weight 600, line-height 1
- Lead text: 20px, line-height 1.45
- Body: 18px
- Small: 16px, never below 15px

## Spacing and shape
- Steps of 4px. Page padding: clamp(24px, 4vw, 56px)
- Buttons fully round, 52-60px high
- Thumbnails: 10-14px corners
- 1px dividers between rows. No shadows, no cards.

## Components
Use shadcn/ui, styled with the values above. Don't write our own version of something
shadcn has. Layouts like SplitLayout are ours.
- Button primary: ink background, white text. Only one per screen.
- Button secondary: transparent, 1.5px ink border.
- SplitLayout: mint side (what is happening) and white side (what to do).
  Two equal columns, stacked on phones with mint on top.

## Screens
1. Guest page. Mint: "Anna wants to see your screen" and her question.
   White: 3 short steps, "Start recording", who can watch the video.
2. Recording. Mint: red dot, "Recording", big timer, time left.
   White: Anna's question, what is shared, microphone, "Stop and send", "Start over".
3. Sent. Mint: "Anna has it now", "You can close this tab."
   White: video preview, "Record another", link to delete it.
4. Recordings list. Mint header: "2 new recordings", "Ask someone to show you".
   White: rows with thumbnail, question, person, date, length, New or Watched.

## Text
Short and human. Use the person's name. Say what happens next.
Good: "Press stop. We send it to her." Bad: "Submit recording".

## Never use
Gradients, emojis, shadows, icon cards, marketing text, extra colours.

## Accessibility
Real buttons and links, visible keyboard focus, text contrast at least 4.5:1,
touch targets at least 44px.

# Firsthand design rules

Firsthand: you send a link, someone records their screen, you get the video.
Guests use it once, so every screen must be clear in 3 seconds.
Feel: friendly, calm, direct.

## Colours
- mint      #BFE8C8  large areas on guest pages that say what is happening, and the
                     selected item in the side menu
- mint-soft #E3EFE6  thumbnail backgrounds, and lighter for the side menu
- ink       #17301F  text and main buttons
- muted     #4C5F52  secondary text (class: `text-muted-foreground`, the shadcn name)
- line      #D5DDD7  thin dividers
- white     #FFFFFF  areas for reading and clicking
- record    #D92D20  ONLY the small dot while recording

## Type
Figtree for all text. Bricolage Grotesque only for the logo and the big titles on guest
pages (class: `font-display`).

The owner's app is for reading lists, so its text is small and calm:
- Page title: 24px, weight 600, line-height 1.25
- Body, menu and section titles: 15px
- Small: 13px. Tags: 12px, never smaller

Guest pages have one message, so their titles are bigger:
- Title: clamp(30px, 3.4vw, 44px), weight 600, line-height 1.06
- Big moment ("Anna has it now"): clamp(40px, 5vw, 64px), weight 600, line-height 1
- Lead text: 17px, line-height 1.45

Form fields are 16px on phones, or iPhones zoom in on them.

## Spacing and shape
- Steps of 4px. Page padding: clamp(20px, 3vw, 40px)
- Buttons fully round. 40px high in the app, 52px for the main button on guest pages
- Thumbnails: 10-14px corners
- 1px dividers between rows. No shadows, no cards.

## Components
Use shadcn/ui, styled with the values above. Don't write our own version of something
shadcn has. Layouts like SplitLayout are ours.
- Button primary: ink background, white text. Only one per screen.
- Button secondary: transparent, 1px border.
- SplitLayout: mint side (what is happening) and white side (what to do).
  Two equal columns, stacked on phones with mint on top.

## Screens
1. Guest page. Mint: "Anna wants to see your screen" and her question.
   White: 3 short steps, "Start recording", who can watch the video.
2. Recording. Mint: red dot, "Recording", big timer, time left.
   White: Anna's question, what is shared, microphone, "Stop and send", "Start over".
3. Sent. Mint: "Anna has it now", "You can close this tab."
   White: video preview, "Record another", link to delete it.
4. The owner's app. Side menu: "Request a video", Home, All requests, Customers, and the
   user's name with Settings and Log out. Home: new videos first, then who we wait for.

## Text
Short and human. Use the person's name. Say what happens next.
Good: "Press stop. We send it to her." Bad: "Submit recording".

## Never use
Gradients, emojis, shadows, icon cards, marketing text, extra colours.

## Accessibility
Real buttons and links, visible keyboard focus, text contrast at least 4.5:1,
touch targets at least 44px on phones.

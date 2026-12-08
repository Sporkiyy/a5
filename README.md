# A5
## Authors
Names: [Jaden Kim]

Emails: [jadensk@uci.edu]

Note: the README template uses the word "app" to mean the "website" OR "mobile app" you build for this project.

## Project Basics
1. What framework(s) did you use?
Angular


2. How can we run your app? Let us know any packages that need to be installed, what folder to start in, and either what file to open or what command(s) to run.
From the a5 folder, run "npm install" and "npm start"


3. How long, in hours, did it take you to complete this assignment?
35


4. What online resources did you consult when completing this assignment? List specific URLs, and cite example queries given to any AI tools.
https://www.exchangerate-api.com/docs/free
https://icons8.com/icons/set/convert
https://angular.dev/guide/templates/control-flow
https://fonts.google.com/specimen/Fraunces?preview.script=Latn
https://fonts.google.com/specimen/IBM+Plex+Mono
https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/mask
https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/filter-function/drop-shadow
https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/mix-blend-mode


5. What classmates or other individuals did you consult as part of this assignment? What did you discuss?
None.


## Requirements
### Overall
6. How many assignment points do you believe you completed (replace the *'s with your numbers)?

11/10
- 1/1 Styling
- 1/1 Re-used Component
- 1/1 Multiple pages
- 2/2 Interactivity
- 3/3 Advanced feature
- 1/2 Use of design/ accessibility principle (1 base + 1 bonus)
- 2/2 Overall compelling submission (1 base + 1 bonus)

### Part 1: Styling
7. In a couple of sentences, describe what **styling** you applied to your app to differentiate it from your framework's default components. Make sure to point out your colors, font, and other CSS property.
I styled the website in a school notebook-sort of design. The color scheme is as follows: sort of tape-measurement yellow #f5c518, warm near-black ink #231f1a, cream notebook paper #f4eedf, and a red accent #b83a1b. I used the Fraunces font, a heavy italic serif font for headings and text, and IBM Plex Mono for numbers, labels and buttons. For other CSS properties, I made the background look like graph-paper, added a highlighter swipe behind headings with layered linear-gradients, cut notches into the Logbook tickets with mask, outlined them with a drop-shadow, and tilted stamp labels with rotate and mix-blend-mode multiply.


### Part 2: Basic features
In a couple of sentences each, describe your app's ...

8. re-usable components.
SiteHeader and SiteFooter appear on every page. The ConverterCard for converting units is re-used by both the Measure and Currency pages. Ticket displays one saved conversion and is repeated for every entry in the Logbook list.


9. pages.
The app has three pages linked from the header navigation with the Angular Router:
Measure (/measure) converts length, mass, temp, vol, speed, and lists the amount in every other unit of the chosen category.
Currency (/currency) converts between 160+ currencies using the live exchange rates and includes a searchable rate board.
Logbook (/logbook) shows every conversion saved by the user.

10. interactive feature(s).
Results update as the user types, and a swap button flips between the two units. On the measure page, users choose a category, and clicking any row in the "is also…" list makes it the target unit. On Currency, the rate board's search box filters currencies by code or name (e.g. "yen" or "GBP"), and clicking a row selects that currency. On the logbook page, users can filter results by category, sort newest or oldest first, delete entries with undo, or clear everything. Saved conversions and the user's last inputs survive page reloads.


### Part 3: Advanced feature
11. What advanced feature did your app implement? In **about a paragraph**, describe the feature, making sure to justify how it meaningfully impacts the user experience.
My website fetches live data from the public API, ExchangeRate-API. It requests today's exchange rates from the live server (https://open.er-api.com/v6/latest/USD). The response lists 160+ currencies relative to the US dollar. The app uses it to work out any currency pair (amount * target rate / source rate) and shows readable names like "Japanese Yen" using the browser's Intl.DisplayNames. This meaningfully affects the user experience because exchange rates change every day. A converter with hard-coded rates would soon give wrong answers, while live rates make it useful for real tasks like budgeting a trip or checking a price in another currency, and the rate board shows what one unit of money buys at a glance. As a second feature, the Logbook backs up saved conversions to the browser's localStorage, so they're still there on the next visit.


### Part 4: Design & accessibility
12. In about a paragraph, describe the design or accessibility principle that your app demonstrates, making sure to justify both **WHY that principle mattered** to prioritize for your app specifically, and HOW that principle is demonstrated in your app's functionality.
My website is designed with responsiveness in mind. This matters for a unit converter because people usually use unit conversions on the fly with their phone. I accommodated for multiple devices. On laptops, the converter and its side panel ("is also...", the rate board on Currency) sit side by side. Below 800px wide, they stack into one column. The converter card uses a CSS container query, so when it gets narrow its fields stack and the "Log it" button stretches to full width. On phones, the header navigation becomes three equal width buttons, and the unit category and filter buttons wrap onto extra lines. These are just a few of the many responsive design choices I made. I also made conversion results update as you type.